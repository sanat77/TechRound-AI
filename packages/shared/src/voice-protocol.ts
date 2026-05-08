/**
 * Voice data-channel protocol shared between the web client and the Python agent.
 *
 * IMPORTANT: These constants MUST stay in sync with `agent/protocol.py`.
 * When changing anything here, update that file too.
 */

/** LiveKit data-channel topic used for code/interrupt messages. */
export const VOICE_DATA_TOPIC = "code-update";

/**
 * Milliseconds of typing inactivity before the agent is asked to respond.
 * Must match `RESPONSE_DELAY_SECONDS` in the agent so voice silence and
 * typing pauses feel identical.
 */
export const VOICE_RESPONSE_DELAY_MS = 3000;

// ─── Messages ────────────────────────────────────────────────────────────────

export type VoiceMessageType = "interrupt" | "context" | "code";

/** User started typing while the agent was speaking. Stops TTS immediately. */
export interface InterruptMessage {
  type: "interrupt";
}

/**
 * Code payload common to "context" and "code" messages.
 */
export interface CodePayload {
  language: string;
  code: string;
}

/**
 * User started speaking. Agent should sync the latest code into its context
 * but NOT generate a reply — the VAD endpointing will handle that when the
 * user stops speaking.
 */
export interface ContextMessage extends CodePayload {
  type: "context";
}

/**
 * User stopped typing. Agent should sync the latest code AND generate a reply.
 */
export interface CodeMessage extends CodePayload {
  type: "code";
}

export type VoiceMessage = InterruptMessage | ContextMessage | CodeMessage;
