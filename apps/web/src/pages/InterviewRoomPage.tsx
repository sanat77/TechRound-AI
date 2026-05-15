/**
 * Interview room: split-pane Monaco editor + voice panel connected to a
 * LiveKit voice agent.
 *
 * Layout: [Code Editor (left)] | [Problem + Voice controls (right)]
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import {
  LiveKitRoom,
  RoomAudioRenderer,
  useVoiceAssistant,
  useDataChannel,
} from "@livekit/components-react";
import "@livekit/components-styles";
import Editor from "@monaco-editor/react";
import {
  VOICE_DATA_TOPIC,
  VOICE_RESPONSE_DELAY_MS,
  type VoiceMessage,
  type Problem,
} from "@techround/shared";
import { api } from "../lib/api.js";
import { Timer } from "../components/Timer.js";
import { ProblemPanel } from "../components/ProblemPanel.js";
import { VoiceControls } from "../components/VoiceControls.js";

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

// ─── Page ────────────────────────────────────────────────────────────────────

export default function InterviewRoomPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [connection, setConnection] = useState<{ token: string; url: string; roomName: string } | null>(null);
  const [sessionMeta, setSessionMeta] = useState<{ timeLimit: number; initialElapsed: number; graceExpired: boolean } | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [code, setCode] = useState<string>(DEFAULT_CODE);
  const [language, setLanguage] = useState<string>(DEFAULT_LANGUAGE);

  useEffect(() => {
    if (!id) return;
    const agent = searchParams.get("agent") || undefined;
    Promise.all([api.voice.token(id, agent), api.sessions.get(id)])
      .then(async ([token, session]) => {
        setConnection(token);
        const ageSeconds = (Date.now() - new Date(session.createdAt).getTime()) / 1000;
        setSessionMeta({ timeLimit: session.timeLimit, initialElapsed: session.elapsedSeconds ?? 0, graceExpired: ageSeconds >= 60 });
        if (session.code) setCode(session.code);
        if (session.languageId) setLanguage(session.languageId);
        if (session.problemId) {
          const p = await api.problems.get(session.problemId);
          setProblem(p);
        }
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to get voice token"));
  }, [id, searchParams]);

  const codeRef = useRef(code);
  const languageRef = useRef(language);
  codeRef.current = code;
  languageRef.current = language;

  const joinedAtRef = useRef(0);
  if (sessionMeta && joinedAtRef.current === 0) joinedAtRef.current = Date.now();

  const handleDisconnected = useCallback(() => {
    const elapsedThisVisit = joinedAtRef.current ? (Date.now() - joinedAtRef.current) / 1000 : 0;
    const totalElapsed = (sessionMeta?.initialElapsed ?? 0) + elapsedThisVisit;
    api.sessions.saveState(id!, {
      code: codeRef.current,
      languageId: languageRef.current,
      elapsedSeconds: Math.round(totalElapsed),
    }).finally(() => navigate(`/app/sessions/${id}`));
  }, [id, sessionMeta, navigate]);

  if (error) {
    return (
      <main style={{ padding: 32, textAlign: "center" }}>
        <p style={{ color: "red" }}>{error}</p>
        <button onClick={() => navigate(`/app/sessions/${id}`)}>← Back to session</button>
      </main>
    );
  }
  if (!connection || !sessionMeta) {
    return <p style={{ textAlign: "center", marginTop: 60 }}>Connecting to voice room…</p>;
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
        graceExpired={sessionMeta.graceExpired}
        problem={problem}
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
  graceExpired: boolean;
  problem: Problem | null;
  code: string;
  language: string;
  onCodeChange: (code: string) => void;
  onLanguageChange: (language: string) => void;
}

function ActiveRoom({ sessionId, timeLimit, initialElapsed, graceExpired, problem, code, language, onCodeChange, onLanguageChange }: ActiveRoomProps) {
  const navigate = useNavigate();
  const { state: agentState } = useVoiceAssistant();

  const joinedAt = useRef(Date.now());
  const [remainingSeconds, setRemainingSeconds] = useState(() => Math.max(0, timeLimit * 60 - initialElapsed));
  const [graceSecondsLeft, setGraceSecondsLeft] = useState(() => graceExpired ? 0 : Math.max(0, 60 - initialElapsed));

  const sendMessage = useSendVoiceMessage();

  useEffect(() => {
    const interval = setInterval(() => {
      const elapsedThisVisit = (Date.now() - joinedAt.current) / 1000;
      setRemainingSeconds(Math.max(0, timeLimit * 60 - initialElapsed - elapsedThisVisit));
      setGraceSecondsLeft(graceExpired ? 0 : Math.max(0, 60 - initialElapsed - elapsedThisVisit));
      if (timeLimit * 60 - initialElapsed - elapsedThisVisit <= 0) {
        clearInterval(interval);
        api.sessions.end(sessionId).finally(() => navigate(`/app/sessions/${sessionId}`));
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [timeLimit, initialElapsed, sessionId, navigate]);

  const latest = useRef({ code, language, agentState });
  latest.current = { code, language, agentState };

  const typingDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasInterruptedRef = useRef(false);

  useEffect(() => {
    if (agentState !== "speaking") hasInterruptedRef.current = false;
  }, [agentState]);

  const handleEditorChange = useCallback(
    (value: string | undefined) => {
      const newCode = value ?? "";
      onCodeChange(newCode);

      if (latest.current.agentState === "speaking" && !hasInterruptedRef.current) {
        hasInterruptedRef.current = true;
        sendMessage({ type: "interrupt" });
      }

      if (typingDebounceRef.current) clearTimeout(typingDebounceRef.current);
      typingDebounceRef.current = setTimeout(() => {
        sendMessage({ type: "code", language: latest.current.language, code: newCode });
      }, VOICE_RESPONSE_DELAY_MS);
    },
    [sendMessage, onCodeChange],
  );

  const handleCancel = useCallback(async () => {
    await api.sessions.cancel(sessionId);
    navigate("/app/dashboard");
  }, [sessionId, navigate]);

  return (
    <main style={{ display: "flex", height: "100vh" }}>
      {/* Left: Code Editor */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", borderRight: "1px solid #333" }}>
        <div style={{ padding: "8px 12px", background: "#1e1e1e", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <select
            value={language}
            onChange={(e) => onLanguageChange(e.target.value)}
            style={{ background: "#333", color: "#fff", border: "none", padding: "4px 8px", borderRadius: 4 }}
          >
            {LANGUAGES.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
          </select>
          <Timer remainingSeconds={remainingSeconds} />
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

      {/* Right: Problem + Voice */}
      <div style={{ width: 380, display: "flex", flexDirection: "column", background: "#1e1e1e" }}>
        <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
          {problem ? <ProblemPanel problem={problem} /> : <p style={{ color: "#666", fontSize: 13 }}>Loading problem…</p>}
        </div>
        <VoiceControls graceSecondsLeft={graceSecondsLeft} onCancel={handleCancel} />
      </div>
    </main>
  );
}

// ─── Hooks ───────────────────────────────────────────────────────────────────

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
