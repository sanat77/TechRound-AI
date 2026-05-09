"""
TechRound voice agent entrypoint.

Flow:
  1. Connect to a LiveKit room. Room metadata carries "agent_type:problem_context".
  2. Start an AgentSession (STT + LLM + TTS + VAD) with the chosen agent.
  3. Handle three message types on the VOICE_DATA_TOPIC data channel (see
     protocol.py): "interrupt", "context", "code".
  4. Voice turn-taking is handled by LiveKit VAD endpointing; typing
     turn-taking is handled by the frontend debounce + the messages above.
"""

import asyncio
import json
import logging
from typing import Awaitable, Callable, Optional

from dotenv import load_dotenv

from livekit import agents, rtc
from livekit.agents import AgentSession, AgentServer, TurnHandlingOptions
from livekit.agents.voice import SpeechHandle
from livekit.plugins import openai, silero

from agents import AGENT_REGISTRY
from protocol import (
    MSG_CODE,
    MSG_CONTEXT,
    MSG_INTERRUPT,
    RESPONSE_DELAY_SECONDS,
    VOICE_DATA_TOPIC,
)
from tier_config import TIER_CONFIGS, DEFAULT_TIER

load_dotenv()

logger = logging.getLogger("techround-agent")
logger.setLevel(logging.INFO)

DEFAULT_AGENT = "leetcode"
GREETING_INSTRUCTION = (
    "Introduce yourself briefly, explain this is a coding round, "
    "then present the problem."
)

server = AgentServer()


# ─── Session factory ──────────────────────────────────────────────────────────


def create_session(tier: str = DEFAULT_TIER) -> AgentSession:
    """Build an AgentSession tuned for low-latency, human-like turn-taking."""
    config = TIER_CONFIGS.get(tier, TIER_CONFIGS[DEFAULT_TIER])

    stt = openai.STT()
    llm = openai.LLM(model=config["llm_model"])
    tts = openai.TTS(voice=config["tts_voice"], speed=config["tts_speed"])
    vad = silero.VAD.load()

    return AgentSession(
        stt=stt,
        llm=llm,
        tts=tts,
        vad=vad,
        aec_warmup_duration=0.3,
        turn_handling=TurnHandlingOptions(
            endpointing={
                "mode": "dynamic",
                "min_delay": RESPONSE_DELAY_SECONDS,
                "max_delay": RESPONSE_DELAY_SECONDS,
            },
            interruption={
                "enabled": True,
                "mode": "vad",
                "min_duration": 0.1,
                "min_words": 0,
            },
        ),
    )


# ─── Room metadata ────────────────────────────────────────────────────────────


def parse_room_metadata(metadata: str) -> tuple[str, str, str]:
    """Parse room metadata of the form 'agent_type:tier:problem_context'.

    Falls back to the default agent and FREE tier if values are unknown.
    """
    parts = (metadata or "").split(":", 2)
    agent_type = parts[0] if parts[0] in AGENT_REGISTRY else DEFAULT_AGENT
    tier = parts[1] if len(parts) > 1 and parts[1] in TIER_CONFIGS else DEFAULT_TIER
    problem_context = parts[2] if len(parts) > 2 else ""
    return agent_type, tier, problem_context


# ─── Code context manager ────────────────────────────────────────────────────


class CodeContextManager:
    """Maintains a single "current code" system message in the agent's chat
    context, replacing it on each update so context never accumulates.

    The LLM reads from ``agent.chat_ctx``, NOT ``session.history`` — these are
    separate objects — so updates must go through ``agent.update_chat_ctx()``.
    """

    def __init__(self, agent: agents.Agent) -> None:
        self._agent = agent
        self._message_id: Optional[str] = None

    async def set(self, language: str, code: str) -> None:
        ctx = self._agent.chat_ctx.copy()
        if self._message_id:
            idx = ctx.index_by_id(self._message_id)
            if idx is not None:
                ctx.items.pop(idx)
        new_message = ctx.add_message(role="system", content=_format_code(language, code))
        self._message_id = new_message.id
        await self._agent.update_chat_ctx(ctx)


def _format_code(language: str, code: str) -> str:
    return (
        f"[Current code — {language}]\n"
        f"```{language}\n{code}\n```\n"
        "The above is the candidate's current code in their editor. "
        "You CAN see this code. Reference it directly when relevant."
    )


# ─── Speech controller ───────────────────────────────────────────────────────


class SpeechController:
    """Owns the in-flight SpeechHandle to coordinate interrupt and generate_reply.

    Prevents two common races:
      - Duplicate replies when both the typing debounce and voice endpointing
        fire near-simultaneously.
      - Overlapping speech when a new reply is requested before the previous
        one has finished cancelling.
    """

    def __init__(self, session: AgentSession) -> None:
        self._session = session
        self._current: Optional[SpeechHandle] = None

    def _in_flight(self) -> bool:
        return self._current is not None and not self._current.done

    async def interrupt(self) -> None:
        if self._in_flight():
            assert self._current is not None
            self._current.interrupt()
        try:
            await self._session.interrupt(force=True)
        except Exception as e:
            logger.debug("interrupt no-op: %s", e)
        self._current = None

    def generate_reply(self, *, instructions: Optional[str] = None) -> None:
        if self._in_flight():
            logger.info("Reply already in-flight, skipping duplicate trigger")
            return
        self._current = (
            self._session.generate_reply(instructions=instructions)
            if instructions is not None
            else self._session.generate_reply()
        )


# ─── Data channel message dispatch ───────────────────────────────────────────

MessageHandler = Callable[[dict], Awaitable[None]]


def build_handlers(
    context: CodeContextManager, speech: SpeechController
) -> dict[str, MessageHandler]:
    """Return a dispatch table: message type → async handler.

    Adding a new message type is a matter of registering a new entry here,
    keeping ``main`` closed to modification.
    """

    async def on_interrupt(_: dict) -> None:
        logger.info("Typing interrupt received")
        await speech.interrupt()

    async def on_context(payload: dict) -> None:
        language, code = payload.get("language", ""), payload.get("code", "")
        if code.strip():
            logger.info("Code context synced (%s, %d chars)", language, len(code))
            await context.set(language, code)

    async def on_code(payload: dict) -> None:
        language, code = payload.get("language", ""), payload.get("code", "")
        if code.strip():
            logger.info("Code context updated (%s, %d chars)", language, len(code))
            await context.set(language, code)
        speech.generate_reply()

    return {MSG_INTERRUPT: on_interrupt, MSG_CONTEXT: on_context, MSG_CODE: on_code}


def install_data_channel_handler(
    ctx: agents.JobContext, handlers: dict[str, MessageHandler]
) -> None:
    """Register a listener that parses each data packet and dispatches to the
    handler registered for its ``type`` field.
    """

    def on_packet(packet: rtc.DataPacket) -> None:
        if packet.topic != VOICE_DATA_TOPIC:
            return
        try:
            payload = json.loads(packet.data.decode())
        except (UnicodeDecodeError, json.JSONDecodeError) as e:
            logger.warning("Ignoring malformed data packet: %s", e)
            return

        msg_type = payload.get("type")
        handler = handlers.get(msg_type)
        if handler is None:
            logger.warning("Unknown data message type: %r", msg_type)
            return
        asyncio.create_task(handler(payload))

    ctx.room.on("data_received", on_packet)


# ─── Entrypoint ───────────────────────────────────────────────────────────────


@server.rtc_session()
async def entrypoint(ctx: agents.JobContext) -> None:
    await ctx.connect()

    agent_type, tier, problem_context = parse_room_metadata(ctx.room.metadata or "")
    logger.info("Starting agent type=%s tier=%s", agent_type, tier)

    agent = AGENT_REGISTRY[agent_type](problem_context=problem_context)
    session = create_session(tier)
    await session.start(room=ctx.room, agent=agent)

    context = CodeContextManager(agent)
    speech = SpeechController(session)
    install_data_channel_handler(ctx, build_handlers(context, speech))

    speech.generate_reply(instructions=GREETING_INSTRUCTION)


if __name__ == "__main__":
    agents.cli.run_app(server)
