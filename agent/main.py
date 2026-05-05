from dotenv import load_dotenv

from livekit import agents
from livekit.agents import AgentSession, Agent, AgentServer, TurnHandlingOptions
from livekit.plugins import openai, silero

load_dotenv()


class Assistant(Agent):
    def __init__(self) -> None:
        super().__init__(
            instructions=(
                "You are a friendly, conversational AI assistant. "
                "Have a natural voice conversation with the user. "
                "Be concise — keep responses to 1-3 sentences unless asked for more detail. "
                "You're warm, curious, and a good listener."
            ),
        )


server = AgentServer()


@server.rtc_session()
async def entrypoint(ctx: agents.JobContext):
    session = AgentSession(
        stt=openai.STT(),
        llm=openai.LLM(model="gpt-4.1-mini"),
        tts=openai.TTS(voice="nova", speed=1.1),
        vad=silero.VAD.load(),
        turn_handling=TurnHandlingOptions(
            endpointing={
                "mode": "dynamic",
                "min_delay": 0.3,
                "max_delay": 1.5,
            },
        ),
    )

    await session.start(
        room=ctx.room,
        agent=Assistant(),
    )

    await session.generate_reply(
        instructions="Greet the user and offer your assistance."
    )


if __name__ == "__main__":
    agents.cli.run_app(server)
