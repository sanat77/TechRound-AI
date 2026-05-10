/**
 * Interview room: split-pane Monaco editor + voice panel connected to a
 * LiveKit voice agent.
 *
 * Turn-taking model (mirrored by `agent/main.py`):
 *   - Agent is speaking and the user types:
 *       first keystroke sends "interrupt" (once per agent turn).
 *   - User stops typing for VOICE_RESPONSE_DELAY_MS:
 *       sends "code" → agent updates context and replies.
 *   - User starts speaking into the mic:
 *       sends "context" → agent updates context only; VAD endpointing will
 *       trigger the reply when the user stops speaking.
 */

import type { CSSProperties } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import {
  VOICE_DATA_TOPIC,
  VOICE_RESPONSE_DELAY_MS,
  type VoiceMessage,
} from "@techround/shared";
import { api } from "../lib/api.js";

// ─── Constants ───────────────────────────────────────────────────────────────

const DEFAULT_LANGUAGE = "javascript";
const DEFAULT_CODE = "// Start coding here\n";

const LANGUAGES = [
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "python", label: "Python" },
  { value: "java", label: "Java" },
  { value: "cpp", label: "C++" },
  { value: "go", label: "Go" },
] as const;

type AgentState = ReturnType<typeof useVoiceAssistant>["state"];
type AudioTrack = ReturnType<typeof useVoiceAssistant>["audioTrack"];

// ─── Styles (grouped to avoid inline duplication) ────────────────────────────

const styles = {
  room: { display: "flex", height: "100vh" } as CSSProperties,
  editorPane: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    borderRight: "1px solid #333",
  } as CSSProperties,
  editorToolbar: {
    padding: "8px 12px",
    background: "#1e1e1e",
    display: "flex",
    alignItems: "center",
    gap: 12,
  } as CSSProperties,
  languageSelect: {
    background: "#333",
    color: "#fff",
    border: "none",
    padding: "4px 8px",
    borderRadius: 4,
  } as CSSProperties,
  voicePane: {
    width: 320,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 24,
    padding: 24,
  } as CSSProperties,
  voiceStatus: { color: "#666", margin: 0, fontSize: 14 } as CSSProperties,
  visualizer: { width: 200, height: 60 } as CSSProperties,
  centerText: { padding: 32, textAlign: "center" } as CSSProperties,
  errorText: { color: "red" } as CSSProperties,
  waitingText: { textAlign: "center", marginTop: 60 } as CSSProperties,
};

// ─── Types ───────────────────────────────────────────────────────────────────

interface VoiceToken {
  token: string;
  url: string;
  roomName: string;
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function InterviewRoomPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [connection, setConnection] = useState<VoiceToken | null>(null);
  const [sessionMeta, setSessionMeta] = useState<{
    timeLimit: number;
    initialElapsed: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [code, setCode] = useState<string>(DEFAULT_CODE);
  const [language, setLanguage] = useState<string>(DEFAULT_LANGUAGE);

  useEffect(() => {
    if (!id) return;
    const agent = searchParams.get("agent") || undefined;
    Promise.all([api.voice.token(id, agent), api.sessions.get(id)])
      .then(([token, session]) => {
        setConnection(token);
        setSessionMeta({
          timeLimit: session.timeLimit,
          initialElapsed: session.elapsedSeconds ?? 0,
        });
        if (session.code) setCode(session.code);
        if (session.languageId) setLanguage(session.languageId);
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Failed to get voice token"),
      );
  }, [id, searchParams]);

  const codeRef = useRef(code);
  const languageRef = useRef(language);
  codeRef.current = code;
  languageRef.current = language;

  const joinedAtRef = useRef(0);
  // Set joinedAt only once when session data is ready (ActiveRoom is about to render)
  if (sessionMeta && joinedAtRef.current === 0) {
    joinedAtRef.current = Date.now();
  }

  const handleDisconnected = useCallback(() => {
    const elapsedThisVisit = joinedAtRef.current ? (Date.now() - joinedAtRef.current) / 1000 : 0;
    const totalElapsed = (sessionMeta?.initialElapsed ?? 0) + elapsedThisVisit;
    api.sessions.saveState(id!, {
      code: codeRef.current,
      languageId: languageRef.current,
      elapsedSeconds: Math.round(totalElapsed),
    }).finally(() => navigate(`/sessions/${id}`));
  }, [id, sessionMeta, navigate]);

  if (error) {
    return (
      <main style={styles.centerText}>
        <p style={styles.errorText}>{error}</p>
        <button onClick={() => navigate(`/sessions/${id}`)}>← Back to session</button>
      </main>
    );
  }
  if (!connection || !sessionMeta) {
    return <p style={styles.waitingText}>Connecting to voice room…</p>;
  }

  return (
    <LiveKitRoom
      serverUrl={connection.url}
      token={connection.token}
      connect
      audio
      style={{ height: "100vh" }}
      onDisconnected={handleDisconnected}
    >
      <RoomAudioRenderer />
      <ActiveRoom
        sessionId={id!}
        timeLimit={sessionMeta.timeLimit}
        initialElapsed={sessionMeta.initialElapsed}
        code={code}
        language={language}
        onCodeChange={setCode}
        onLanguageChange={setLanguage}
      />
    </LiveKitRoom>
  );
}

// ─── Active room (inside LiveKitRoom) ────────────────────────────────────────

interface ActiveRoomProps {
  sessionId: string;
  timeLimit: number;
  initialElapsed: number;
  code: string;
  language: string;
  onCodeChange: (code: string) => void;
  onLanguageChange: (language: string) => void;
}

function ActiveRoom({ sessionId, timeLimit, initialElapsed, code, language, onCodeChange, onLanguageChange }: ActiveRoomProps) {
  const navigate = useNavigate();
  const { state: agentState, audioTrack } = useVoiceAssistant();
  const { localParticipant } = useLocalParticipant();
  const userIsSpeaking = useIsSpeaking(localParticipant);

  const joinedAt = useRef(Date.now());
  const [remainingSeconds, setRemainingSeconds] = useState(
    () => Math.max(0, timeLimit * 60 - initialElapsed),
  );

  const sendMessage = useSendVoiceMessage();

  // Countdown timer — ticks only while connected
  useEffect(() => {
    const interval = setInterval(() => {
      const elapsedThisVisit = (Date.now() - joinedAt.current) / 1000;
      const remaining = Math.max(0, timeLimit * 60 - initialElapsed - elapsedThisVisit);
      setRemainingSeconds(remaining);
      if (remaining <= 0) {
        clearInterval(interval);
        api.sessions.end(sessionId).finally(() => navigate(`/sessions/${sessionId}`));
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [timeLimit, initialElapsed, sessionId, navigate]);

  const latest = useRef({ code, language, agentState });
  latest.current = { code, language, agentState };

  // Debounce timer for the "code" message fired after typing stops.
  const typingDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearTypingDebounce = () => {
    if (typingDebounceRef.current) {
      clearTimeout(typingDebounceRef.current);
      typingDebounceRef.current = null;
    }
  };

  // Fire "interrupt" at most once per agent turn.
  const hasInterruptedRef = useRef(false);
  useEffect(() => {
    if (agentState !== "speaking") hasInterruptedRef.current = false;
  }, [agentState]);

  // When the user stops speaking, sync the latest code before VAD reply.
  const wasSpeakingRef = useRef(false);
  useEffect(() => {
    if (userIsSpeaking) {
      wasSpeakingRef.current = true;
      clearTypingDebounce();
    } else if (wasSpeakingRef.current) {
      wasSpeakingRef.current = false;
      sendMessage({
        type: "context",
        language: latest.current.language,
        code: latest.current.code,
      });
    }
  }, [userIsSpeaking, sendMessage]);

  const handleEditorChange = useCallback(
    (value: string | undefined) => {
      const newCode = value ?? "";
      onCodeChange(newCode);

      if (latest.current.agentState === "speaking" && !hasInterruptedRef.current) {
        hasInterruptedRef.current = true;
        sendMessage({ type: "interrupt" });
      }

      clearTypingDebounce();
      typingDebounceRef.current = setTimeout(() => {
        sendMessage({ type: "code", language: latest.current.language, code: newCode });
      }, VOICE_RESPONSE_DELAY_MS);
    },
    [sendMessage, onCodeChange],
  );

  return (
    <main style={styles.room}>
      <EditorPane
        language={language}
        code={code}
        onLanguageChange={onLanguageChange}
        onCodeChange={handleEditorChange}
      />
      <VoicePane
        agentState={agentState}
        userIsSpeaking={userIsSpeaking}
        audioTrack={audioTrack}
        remainingSeconds={remainingSeconds}
      />
    </main>
  );
}

// ─── Hooks ───────────────────────────────────────────────────────────────────

/** Returns a stable function that JSON-encodes and sends a VoiceMessage. */
function useSendVoiceMessage() {
  const { send } = useDataChannel(VOICE_DATA_TOPIC);
  const encoder = useMemo(() => new TextEncoder(), []);
  return useCallback(
    (msg: VoiceMessage) => {
      send(encoder.encode(JSON.stringify(msg)), { reliable: true });
    },
    [send, encoder],
  );
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function EditorPane({
  language,
  code,
  onLanguageChange,
  onCodeChange,
}: {
  language: string;
  code: string;
  onLanguageChange: (lang: string) => void;
  onCodeChange: (value: string | undefined) => void;
}) {
  return (
    <div style={styles.editorPane}>
      <div style={styles.editorToolbar}>
        <select
          value={language}
          onChange={(e) => onLanguageChange(e.target.value)}
          style={styles.languageSelect}
        >
          {LANGUAGES.map((l) => (
            <option key={l.value} value={l.value}>
              {l.label}
            </option>
          ))}
        </select>
      </div>
      <div style={{ flex: 1 }}>
        <Editor
          height="100%"
          language={language}
          value={code}
          onChange={onCodeChange}
          theme="vs-dark"
          options={{ fontSize: 14, minimap: { enabled: false }, wordWrap: "on" }}
        />
      </div>
    </div>
  );
}

function VoicePane({
  agentState,
  userIsSpeaking,
  audioTrack,
  remainingSeconds,
}: {
  agentState: AgentState;
  userIsSpeaking: boolean;
  audioTrack: AudioTrack;
  remainingSeconds: number;
}) {
  const mins = Math.floor(remainingSeconds / 60);
  const secs = Math.floor(remainingSeconds % 60);
  const timerColor = remainingSeconds < 60 ? "#dc2626" : "#666";

  return (
    <div style={styles.voicePane}>
      <h3 style={{ margin: 0 }}>Interview Room</h3>
      <p style={{ margin: 0, fontSize: 20, fontWeight: 600, fontVariantNumeric: "tabular-nums", color: timerColor }}>
        {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
      </p>
      <p style={styles.voiceStatus}>{statusLabel(agentState, userIsSpeaking)}</p>
      <div style={styles.visualizer}>
        {audioTrack && <BarVisualizer state={agentState} barCount={5} trackRef={audioTrack} />}
      </div>
      <DisconnectButton>End conversation</DisconnectButton>
    </div>
  );
}

function statusLabel(agentState: AgentState, userIsSpeaking: boolean): string {
  switch (agentState) {
    case "listening":
      return userIsSpeaking ? "You're speaking…" : "Listening…";
    case "thinking":
      return "Thinking…";
    case "speaking":
      return "Speaking…";
    case "connecting":
    default:
      return "Connecting…";
  }
}
