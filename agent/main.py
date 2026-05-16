"""
Intervue voice agent entrypoint.

Flow:
  1. Connect to a LiveKit room. Room metadata carries
     "agent_type:tier:userId:sessionId:timeLimit:problem_context".
  2. Load conversation history from the API if resuming a session.
  3. Start an AgentSession (STT + LLM + TTS + VAD) with the chosen agent.
  4. Handle three message types on the VOICE_DATA_TOPIC data channel (see
     protocol.py): "interrupt", "context", "code".
  5. Persist conversation history to the API after each complete agent turn.
  6. Inject wrap-up instruction ~3 minutes before time expires.
"""

import asyncio
import json
import logging
from typing import Awaitable, Callable, Optional

from dotenv import load_dotenv
load_dotenv()

from livekit import agents, rtc
from livekit.agents import AgentSession, AgentServer, TurnHandlingOptions
from livekit.agents.voice import SpeechHandle
from livekit.plugins import openai, silero

from agents import AGENT_REGISTRY
from agents.leetcode import WRAP_UP_INSTRUCTION
from api_client import get_history, post_history
from protocol import (
    MSG_CODE,
    MSG_CONTEXT,
    MSG_INTERRUPT,
    RESPONSE_DELAY_MIN_SECONDS,
    RESPONSE_DELAY_SECONDS,
    VOICE_DATA_TOPIC,
)
from tier_config import TIER_CONFIGS, DEFAULT_TIER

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
                "min_delay": RESPONSE_DELAY_MIN_SECONDS,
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


def parse_room_metadata(metadata: str) -> tuple[str, str, str, str, str, int]:
    """Parse room metadata: 'agent_type:tier:userId:sessionId:timeLimit:problem_context'."""
    parts = (metadata or "").split(":", 5)
    agent_type = parts[0] if parts[0] in AGENT_REGISTRY else DEFAULT_AGENT
    tier = parts[1] if len(parts) > 1 and parts[1] in TIER_CONFIGS else DEFAULT_TIER
    user_id = parts[2] if len(parts) > 2 else ""
    session_id = parts[3] if len(parts) > 3 else ""
    time_limit = int(parts[4]) if len(parts) > 4 and parts[4].isdigit() else 15
    problem_context = parts[5] if len(parts) > 5 else ""
    return agent_type, tier, user_id, session_id, time_limit, problem_context


# ─── Code context manager ────────────────────────────────────────────────────


class CodeContextManager:
    """Appends each code update as a system message so the agent has full edit
    history without interfering with turn-taking.

    Deduplicates: only appends when code actually changes.
    """

    def __init__(self, agent: agents.Agent) -> None:
        self._agent = agent
        self._last_code: str = ""
        self.CODE_CONTEXT_PREFIX = "[Current code — "

    def _format_code(self, language: str, code: str) -> str:
        return f"{self.CODE_CONTEXT_PREFIX}{language}]\n```{language}\n{code}\n```"

    async def set(self, language: str, code: str) -> None:
        if code == self._last_code:
            return
        self._last_code = code
        ctx = self._agent.chat_ctx.copy()
        ctx.add_message(role="system", content=self._format_code(language, code))
        await self._agent.update_chat_ctx(ctx)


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
            logger.debug("SpeechController: interrupting current handle (done=%s)", self._current.done)
            self._current.interrupt()
        try:
            await self._session.interrupt(force=True)
        except Exception as e:
            logger.debug("interrupt no-op: %s", e)
        self._current = None

    def generate_reply(self, *, instructions: Optional[str] = None) -> None:
        if self._in_flight():
            logger.info("Reply already in-flight (done=%s), skipping duplicate trigger", self._current.done if self._current else None)
            return
        logger.info("SpeechController: generating reply (instructions=%s)", "yes" if instructions else "no")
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


# ─── History persistence ──────────────────────────────────────────────────────


async def load_history(session_id: str, user_id: str) -> list[dict]:
    """Fetch conversation history from the API."""
    if not session_id:
        return []
    try:
        return await get_history(session_id, user_id)
    except Exception as e:
        logger.warning("Could not load history: %s", e)
        return []


async def restore_history(agent: agents.Agent, session_id: str, user_id: str) -> bool:
    """Load history and inject into agent context. Returns True if session was resumed."""
    history = await load_history(session_id, user_id)
    if not history:
        return False

    logger.info("Resuming session with %d messages", len(history))
    chat_ctx = agent.chat_ctx.copy()
    for msg in history:
        chat_ctx.add_message(role=msg["role"], content=msg["content"])
    await agent.update_chat_ctx(chat_ctx)
    return True


def install_history_persistence(
    session: AgentSession, agent: agents.Agent, session_id: str, user_id: str, context: CodeContextManager
) -> None:
    """Persist chat context when agent finishes speaking (complete turns only)."""
    if not session_id:
        return

    def _should_save(item) -> bool:
        if not hasattr(item, "role") or not hasattr(item, "text_content") or not item.text_content:
            return False
        if item.role in ("user", "assistant"):
            return True
        if item.role == "system" and item.text_content.startswith(context.CODE_CONTEXT_PREFIX):
            return True
        return False

    def _on_state_changed(event):
        if event.old_state == "speaking" and event.new_state != "speaking":
            messages = [
                {"role": item.role, "content": item.text_content}
                for item in agent.chat_ctx.items
                if _should_save(item)
            ]
            asyncio.create_task(post_history(session_id, user_id, messages))

    session.on("agent_state_changed", _on_state_changed)


# ─── Entrypoint ───────────────────────────────────────────────────────────────


@server.rtc_session()
async def entrypoint(ctx: agents.JobContext) -> None:
    await ctx.connect()

    agent_type, tier, user_id, session_id, time_limit, problem_context = parse_room_metadata(ctx.room.metadata or "")
    logger.info("Starting agent type=%s tier=%s session=%s time_limit=%d", agent_type, tier, session_id, time_limit)

    agent = AGENT_REGISTRY[agent_type](problem_context=problem_context, time_limit=time_limit)
    session = create_session(tier)

    resumed = await restore_history(agent, session_id, user_id)
    greeting = (
        "Welcome the candidate back briefly and continue where you left off."
        if resumed else GREETING_INSTRUCTION
    )

    await session.start(room=ctx.room, agent=agent)

    context = CodeContextManager(agent)
    speech = SpeechController(session)
    install_data_channel_handler(ctx, build_handlers(context, speech))
    install_history_persistence(session, agent, session_id, user_id, context)

    def _on_agent_state(event):
        logger.info("Agent state: %s → %s", event.old_state, event.new_state)

    session.on("agent_state_changed", _on_agent_state)

    speech.generate_reply(instructions=greeting)

    # Schedule wrap-up nudge ~3 minutes before time expires (background task
    # so it doesn't block the entrypoint and gets cancelled on disconnect).
    async def _schedule_wrap_up() -> None:
        try:
            wrap_up_delay = max(0, (time_limit * 60) - 180)
            await asyncio.sleep(wrap_up_delay)
            logger.info("Injecting wrap-up instruction")
            speech.generate_reply(instructions=WRAP_UP_INSTRUCTION)
        except asyncio.CancelledError:
            pass

    wrap_up_task = asyncio.create_task(_schedule_wrap_up())

    async def _cancel_wrap_up() -> None:
        wrap_up_task.cancel()

    ctx.add_shutdown_callback(_cancel_wrap_up)


if __name__ == "__main__":
    print("Starting Intervue agent server...")
    agents.cli.run_app(server)
