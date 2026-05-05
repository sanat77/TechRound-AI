import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  LiveKitRoom,
  RoomAudioRenderer,
  useVoiceAssistant,
  BarVisualizer,
  DisconnectButton,
} from "@livekit/components-react";
import "@livekit/components-styles";
import { api } from "../lib/api.js";

interface VoiceToken {
  token: string;
  url: string;
  roomName: string;
}

export default function InterviewRoomPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [connectionDetails, setConnectionDetails] = useState<VoiceToken | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    api.voice.token(id).then(setConnectionDetails).catch((err) => {
      setError(err instanceof Error ? err.message : "Failed to get voice token");
    });
  }, [id]);

  if (error) {
    return (
      <main style={{ padding: 32, textAlign: "center" }}>
        <p style={{ color: "red" }}>{error}</p>
        <button onClick={() => navigate(`/sessions/${id}`)}>← Back to session</button>
      </main>
    );
  }

  if (!connectionDetails) return <p style={{ textAlign: "center", marginTop: 60 }}>Connecting to voice room…</p>;

  return (
    <LiveKitRoom
      serverUrl={connectionDetails.url}
      token={connectionDetails.token}
      connect={true}
      audio={true}
      style={{ height: "100vh" }}
      onDisconnected={() => navigate(`/sessions/${id}`)}
    >
      <RoomAudioRenderer />
      <ActiveRoom sessionId={id!} />
    </LiveKitRoom>
  );
}

function ActiveRoom({ sessionId }: { sessionId: string }) {
  const navigate = useNavigate();
  const { state, audioTrack } = useVoiceAssistant();

  return (
    <main style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100vh", gap: 24 }}>
      <h2 style={{ margin: 0 }}>Interview Room</h2>
      <p style={{ color: "#666", margin: 0 }}>
        {state === "listening" && "Listening…"}
        {state === "thinking" && "Thinking…"}
        {state === "speaking" && "Speaking…"}
        {(state === "idle" || state === "connecting") && "Connecting…"}
      </p>
      <div style={{ width: 300, height: 80 }}>
        {audioTrack && <BarVisualizer state={state} barCount={5} trackRef={audioTrack} />}
      </div>
      <DisconnectButton onClick={() => navigate(`/sessions/${sessionId}`)}>
        End conversation
      </DisconnectButton>
    </main>
  );
}
