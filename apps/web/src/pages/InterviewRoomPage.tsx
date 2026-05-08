import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import {
  LiveKitRoom,
  RoomAudioRenderer,
  useVoiceAssistant,
  BarVisualizer,
  DisconnectButton,
  useDataChannel,
  useLocalParticipant,
  useIsSpeaking,
} from "@livekit/components-react";
import "@livekit/components-styles";
import Editor from "@monaco-editor/react";
import { api } from "../lib/api.js";

interface VoiceToken {
  token: string;
  url: string;
  roomName: string;
}

export default function InterviewRoomPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [connectionDetails, setConnectionDetails] = useState<VoiceToken | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const agent = searchParams.get("agent") || undefined;
    api.voice.token(id, agent).then(setConnectionDetails).catch((err) => {
      setError(err instanceof Error ? err.message : "Failed to get voice token");
    });
  }, [id, searchParams]);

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

const CODE_TOPIC = "code-update";
const RESPONSE_DELAY = 3000; // ms after typing stops before asking agent to respond

function ActiveRoom({ sessionId }: { sessionId: string }) {
  const navigate = useNavigate();
  const { state, audioTrack } = useVoiceAssistant();
  const { localParticipant } = useLocalParticipant();
  const userIsSpeaking = useIsSpeaking(localParticipant);

  const [code, setCode] = useState<string>("// Start coding here\n");
  const [language, setLanguage] = useState("javascript");

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasInterruptedRef = useRef(false);
  const wasSpeakingRef = useRef(false);
  const codeRef = useRef(code);
  const languageRef = useRef(language);
  codeRef.current = code;
  languageRef.current = language;

  const { send } = useDataChannel(CODE_TOPIC);
  const encoder = new TextEncoder();
  const stateRef = useRef(state);
  stateRef.current = state;

  // FIX #4: Reset interrupt flag whenever agent is NOT speaking
  // (covers: after user interrupts, after agent finishes, between turns)
  useEffect(() => {
    if (state !== "speaking") {
      hasInterruptedRef.current = false;
    }
  }, [state]);

  // FIX #1: Use reliable mic-based speaking detection (not agent state)
  // Fires only when user's actual microphone detects voice activity
  useEffect(() => {
    if (userIsSpeaking && !wasSpeakingRef.current) {
      wasSpeakingRef.current = true;
      // Cancel pending typing timer — user is now speaking, not typing
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
        debounceRef.current = null;
      }
      // Sync latest code so agent has it when voice turn ends
      send(
        encoder.encode(JSON.stringify({ type: "context", language: languageRef.current, code: codeRef.current })),
        { reliable: true }
      );
    }
    if (!userIsSpeaking) {
      wasSpeakingRef.current = false;
    }
  }, [userIsSpeaking, send]);

  function handleEditorChange(value: string | undefined) {
    const v = value ?? "";
    setCode(v);

    // Send ONE interrupt on first keystroke while agent is speaking
    if (stateRef.current === "speaking" && !hasInterruptedRef.current) {
      hasInterruptedRef.current = true;
      send(encoder.encode(JSON.stringify({ type: "interrupt" })), { reliable: true });
    }

    // Reset 3s debounce — only fires when user truly stops typing
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      send(encoder.encode(JSON.stringify({ type: "code", language: languageRef.current, code: v })), { reliable: true });
    }, RESPONSE_DELAY);
  }

  return (
    <main style={{ display: "flex", height: "100vh" }}>
      {/* Left: Editor */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", borderRight: "1px solid #333" }}>
        <div style={{ padding: "8px 12px", background: "#1e1e1e", display: "flex", alignItems: "center", gap: 12 }}>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            style={{ background: "#333", color: "#fff", border: "none", padding: "4px 8px", borderRadius: 4 }}
          >
            <option value="javascript">JavaScript</option>
            <option value="typescript">TypeScript</option>
            <option value="python">Python</option>
            <option value="java">Java</option>
            <option value="cpp">C++</option>
            <option value="go">Go</option>
          </select>
        </div>
        <div style={{ flex: 1 }}>
          <Editor
            height="100%"
            language={language}
            value={code}
            onChange={handleEditorChange}
            theme="vs-dark"
            options={{ fontSize: 14, minimap: { enabled: false }, wordWrap: "on" }}
          />
        </div>
      </div>

      {/* Right: Voice panel */}
      <div style={{ width: 320, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24, padding: 24 }}>
        <h3 style={{ margin: 0 }}>Interview Room</h3>
        <p style={{ color: "#666", margin: 0, fontSize: 14 }}>
          {state === "listening" && (userIsSpeaking ? "You're speaking…" : "Listening…")}
          {state === "thinking" && "Thinking…"}
          {state === "speaking" && "Speaking…"}
          {(state === "idle" || state === "connecting") && "Connecting…"}
        </p>
        <div style={{ width: 200, height: 60 }}>
          {audioTrack && <BarVisualizer state={state} barCount={5} trackRef={audioTrack} />}
        </div>
        <DisconnectButton onClick={() => navigate(`/sessions/${sessionId}`)}>
          End conversation
        </DisconnectButton>
      </div>
    </main>
  );
}
