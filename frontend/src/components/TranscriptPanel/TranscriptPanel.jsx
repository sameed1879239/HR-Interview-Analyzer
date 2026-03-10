export default function TranscriptPanel({ text }) {
  if (!text) return null;

  return (
    <div className="card">
      <h2>📄 Interview Transcript</h2>
      <p
        style={{
          color: "#cbd5e1",
          lineHeight: 1.8,
          margin: 0,
          fontSize: "0.95rem",
          whiteSpace: "pre-wrap",
        }}
      >
        {text}
      </p>
    </div>
  );
}