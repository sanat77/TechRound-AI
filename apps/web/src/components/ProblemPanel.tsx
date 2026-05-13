import type { Problem } from "@techround/shared";

export function ProblemPanel({ problem }: { problem: Problem }) {
  return (
    <div style={{ fontSize: 13, color: "#cbd5e1", lineHeight: 1.7 }}>
      <h3 style={{ margin: "0 0 4px", fontSize: 15, color: "#f1f5f9" }}>{problem.title}</h3>
      <span style={{ fontSize: 11, color: "#94a3b8", textTransform: "uppercase", letterSpacing: 0.5 }}>{problem.difficulty}</span>
      <p style={{ margin: "12px 0", whiteSpace: "pre-wrap" }}>{problem.statement}</p>
      {problem.constraints.length > 0 && (
        <>
          <strong style={{ fontSize: 12, color: "#e2e8f0" }}>Constraints</strong>
          <ul style={{ margin: "4px 0 12px", paddingLeft: 18 }}>
            {problem.constraints.map((c, i) => <li key={i}>{c}</li>)}
          </ul>
        </>
      )}
      {problem.examples.length > 0 && (
        <>
          <strong style={{ fontSize: 12, color: "#e2e8f0" }}>Examples</strong>
          {problem.examples.map((ex, i) => (
            <div key={i} style={{ background: "#121218", borderRadius: 4, padding: "8px 10px", margin: "6px 0", fontFamily: "monospace", fontSize: 12 }}>
              <div><span style={{ color: "#94a3b8" }}>Input:</span> {ex.input}</div>
              <div><span style={{ color: "#94a3b8" }}>Output:</span> {ex.output}</div>
              {ex.explanation && <div style={{ color: "#64748b", marginTop: 2, fontFamily: "inherit", fontSize: 11 }}>{ex.explanation}</div>}
            </div>
          ))}
        </>
      )}
    </div>
  );
}
