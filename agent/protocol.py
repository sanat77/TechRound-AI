"""Voice data-channel protocol shared with the web client.

IMPORTANT: These constants MUST stay in sync with
`packages/shared/src/voice-protocol.ts`. When changing anything here, update
that file too.
"""

from typing import Final, Literal

# LiveKit data-channel topic used for code/interrupt messages.
VOICE_DATA_TOPIC: Final[str] = "code-update"

# Seconds of voice silence (matches the frontend typing debounce in ms).
# Drives LiveKit VAD endpointing so voice pauses and typing pauses behave the
# same way.
RESPONSE_DELAY_SECONDS: Final[float] = 3.0
RESPONSE_DELAY_MIN_SECONDS: Final[float] = 0.8

# Message type discriminator values, matching the TypeScript union.
MessageType = Literal["interrupt", "context", "code"]

MSG_INTERRUPT: Final[MessageType] = "interrupt"
MSG_CONTEXT: Final[MessageType] = "context"
MSG_CODE: Final[MessageType] = "code"
