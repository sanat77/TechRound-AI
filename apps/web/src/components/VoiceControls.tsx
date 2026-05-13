import type { CSSProperties } from "react";
import {
  useVoiceAssistant,
  BarVisualizer,
  useDisconnectButton,
  useLocalParticipant,
  useIsSpeaking,
} from "@livekit/components-react";

type AgentState = ReturnType<typeof useVoiceAssistant>["state"];

const leaveButtonStyle: CSSProperties = { background: "#dc2626", color: "#fff", border: "none", padding: "8px 16px", borderRadius: 6, cursor: "pointer", fontSize: 13, fontWeight: 500 };

function LeaveButton() {
  const { buttonProps } = useDisconnectButton({});
  return (
    <button {...buttonProps} style={leaveButtonStyle}>
      Leave Conversation
    </button>
  );
}

function statusLabel(agentState: AgentState, userIsSpeaking: boolean): string {
  switch (agentState) {
    case "listening":
      return userIsSpeaking ? "You're speaking…" : "Listening…";
    case "thinking":
      return "Thinking…";
    case "speaking":
      return "Interviewer is speaking…";
    case "connecting":
    default:
      return "Connecting…";
  }
}

export function VoiceControls({ graceSecondsLeft, onCancel }: { graceSecondsLeft: number; onCancel: () => void }) {
  const { state: agentState, audioTrack } = useVoiceAssistant();
  const { localParticipant } = useLocalParticipant();
  const userIsSpeaking = useIsSpeaking(localParticipant);

  return (
    <div style={{ borderTop: "1px solid #2a2a35", padding: 16, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <p style={{ color: "#666", margin: 0, fontSize: 13 }}>{statusLabel(agentState, userIsSpeaking)}</p>
      <div style={{ width: 160, height: 40 }}>
        {audioTrack && <BarVisualizer state={agentState} barCount={5} trackRef={audioTrack} />}
      </div>
      {graceSecondsLeft > 0 ? (
        <button onClick={onCancel} style={leaveButtonStyle}>
          End conversation (no charge) — {Math.ceil(graceSecondsLeft)}s
        </button>
      ) : (
        <LeaveButton />
      )}
    </div>
  );
}
