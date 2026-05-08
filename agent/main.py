import json
import asyncio
import logging
from dotenv import load_dotenv

from livekit import agents, rtc
from livekit.agents import AgentSession, AgentServer, TurnHandlingOptions
from livekit.plugins import openai, silero

from agents import AGENT_REGISTRY

load_dotenv()

logger = logging.getLogger("techround-agent")
logger.setLevel(logging.INFO)

server = AgentServer()

# Seconds of voice silence before agent responds (VAD endpointing)
VOICE_RESPONSE_DELAY = 3.0

GREETINGS = {
    "leetcode": "Introduce yourself briefly, explain this is a coding round, then present the problem.",
}


def create_session() -> AgentSession:
    return AgentSession(
        stt=openai.STT(),
        llm=openai.LLM(model="gpt-4.1-mini"),
        tts=openai.TTS(voice="echo", speed=1.1),
        vad=silero.VAD.load(),
        turn_handling=TurnHandlingOptions(
            endpointing={
                "mode": "dynamic",
                "min_delay": VOICE_RESPONSE_DELAY,
                "max_delay": VOICE_RESPONSE_DELAY,
            },
            interruption={
                "enabled": True,
                "mode": "vad",           # VAD-based = faster than adaptive (no STT wait)
                "min_duration": 0.1,     # 100ms of voice is enough to interrupt
                "min_words": 0,          # don't wait for a full word
            },
        ),
    )


@server.rtc_session()
async def entrypoint(ctx: agents.JobContext):
    await ctx.connect()

    metadata = ctx.room.metadata or ""
    parts = metadata.split(":", 1)
    agent_type = parts[0] if parts[0] in AGENT_REGISTRY else "leetcode"
    problem_context = parts[1] if len(parts) > 1 else ""

    agent_cls = AGENT_REGISTRY[agent_type]
    agent = agent_cls(problem_context=problem_context)

    session = create_session()
    await session.start(room=ctx.room, agent=agent)

    code_msg_id = [None]
    current_speech: list = [None]  # FIX #2: track in-flight SpeechHandle

    async def update_code_context(language: str, code: str):
        """Replace the single code system message in agent's chat context."""
        current = agent.chat_ctx.copy()
        if code_msg_id[0]:
            idx = current.index_by_id(code_msg_id[0])
            if idx is not None:
                current.items.pop(idx)
        msg = current.add_message(
            role="system",
            content=(
                f"[Current code — {language}]\n"
                f"```{language}\n{code}\n```\n"
                f"The above is the candidate's current code in their editor. "
                f"You CAN see this code. Reference it directly when relevant."
            ),
        )
        code_msg_id[0] = msg.id
        await agent.update_chat_ctx(current)

    async def do_interrupt():
        """FIX #3: Fully cancel current speech before proceeding."""
        if current_speech[0] is not None and not current_speech[0].done:
            current_speech[0].interrupt()
        try:
            await session.interrupt(force=True)
        except Exception as e:
            logger.debug(f"interrupt no-op: {e}")
        current_speech[0] = None

    async def do_generate_reply():
        """FIX #2: Skip if a reply is already in-flight. FIX #3: await interrupt first."""
        if current_speech[0] is not None and not current_speech[0].done:
            logger.info("Reply already in-flight, skipping duplicate trigger")
            return
        current_speech[0] = session.generate_reply()
        logger.info("Agent generating reply")

    @ctx.room.on("data_received")
    def on_data_received(packet: rtc.DataPacket):
        if packet.topic != "code-update":
            return
        try:
            payload = json.loads(packet.data.decode())
            msg_type = payload.get("type")

            if msg_type == "interrupt":
                asyncio.create_task(do_interrupt())
                logger.info("Agent interrupted by typing")

            elif msg_type == "context":
                language = payload.get("language", "")
                code = payload.get("code", "")
                if code.strip():
                    asyncio.create_task(update_code_context(language, code))
                    logger.info(f"Code context synced ({language}, {len(code)} chars)")

            elif msg_type == "code":
                language = payload.get("language", "")
                code = payload.get("code", "")

                async def update_and_reply():
                    if code.strip():
                        await update_code_context(language, code)
                        logger.info(f"Code context updated ({language}, {len(code)} chars)")
                    await do_generate_reply()

                asyncio.create_task(update_and_reply())

        except Exception as e:
            logger.warning(f"Failed to handle data message: {e}")

    # Initial greeting
    current_speech[0] = session.generate_reply(
        instructions=GREETINGS["leetcode"]
    )


if __name__ == "__main__":
    agents.cli.run_app(server)
