export function Timer({ remainingSeconds }: { remainingSeconds: number }) {
  const mins = Math.floor(remainingSeconds / 60);
  const secs = Math.floor(remainingSeconds % 60);
  const urgent = remainingSeconds < 60;
  return (
    <span style={{
      fontSize: 14,
      fontWeight: 600,
      fontVariantNumeric: "tabular-nums",
      color: urgent ? "#fff" : "#e2e8f0",
      background: urgent ? "#dc2626" : "#2a2a35",
      padding: "3px 10px",
      borderRadius: 4,
    }}>
      {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
    </span>
  );
}
