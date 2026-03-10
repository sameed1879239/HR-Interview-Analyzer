import { useNavigate } from "react-router-dom";
import ScoreBar from "../components/ScoreBar/ScoreBar.jsx";
import PostureGraph from "../components/PostureGraph/PostureGraph.jsx";

const COLOR = (s) => s >= 80 ? "#22c55e" : s >= 60 ? "#f59e0b" : "#ef4444";
const LABEL = (s) => s >= 80 ? "Excellent" : s >= 60 ? "Good" : s >= 40 ? "Fair" : "Needs Work";

export default function Result() {
    const nav = useNavigate();
    const raw = localStorage.getItem("result");
    const data = raw ? JSON.parse(raw) : null;

    if (!data) {
        return (
            <div style={{ minHeight: "calc(100vh - 64px)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "16px" }}>
                <div style={{ fontSize: "3rem" }}>📭</div>
                <h2>No results found</h2>
                <p style={{ color: "var(--text-muted)" }}>Complete an interview to see your results.</p>
                <button className="btn btn-primary" onClick={() => nav("/interview")}>Start Interview</button>
            </div>
        );
    }

    const overall = data.overall_score ?? 0;
    const color = COLOR(overall);

    const scores = [
        { label: "Fluency", key: "fluency_score", reasonKey: "fluency_reason" },
        { label: "Pronunciation", key: "pronunciation_score", reasonKey: "pronunciation_reason" },
        { label: "Pace", key: "pace_score", reasonKey: "pace_reason" },
        { label: "Grammar", key: "grammar_score", reasonKey: "grammar_reason" },
        { label: "Energy", key: "energy_score", reasonKey: "energy_reason" },
        { label: "Relevance", key: "relevance_score", reasonKey: "relevance_reason" },
        { label: "Posture", key: "posture_score", reasonKey: "posture_reason" },
    ];

    const feedback = data.feedback || {};
    const mistakes = Array.isArray(feedback.mistakes) ? feedback.mistakes : (typeof feedback === "string" ? [feedback] : []);
    const improvements = Array.isArray(feedback.improvements) ? feedback.improvements : [];

    return (
        <div className="page" style={{ maxWidth: "1000px" }}>
            {/* Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px" }}>
                <div>
                    <h1 className="grad-text" style={{ fontSize: "1.8rem" }}>Interview Results</h1>
                    <p style={{ color: "var(--text-muted)", margin: 0 }}>Here's your complete performance breakdown</p>
                </div>
                <div style={{ display: "flex", gap: "10px" }}>
                    <button className="btn btn-outline" onClick={() => nav("/history")}>📊 History</button>
                    <button className="btn btn-primary" onClick={() => nav("/interview")}>🔄 New Interview</button>
                </div>
            </div>

            {/* Overall Score Hero */}
            <div className="card" style={{ textAlign: "center", padding: "48px 24px", marginBottom: "24px", position: "relative", overflow: "hidden", background: `radial-gradient(ellipse at 50% 0%, ${color}10 0%, var(--bg2) 70%)` }}>
                <p style={{ color: "var(--text-muted)", margin: "0 0 12px", textTransform: "uppercase", letterSpacing: "0.12em", fontSize: "0.78rem" }}>Overall Score</p>
                <div style={{ fontSize: "5.5rem", fontWeight: 900, color, lineHeight: 1, letterSpacing: "-3px" }}>{Math.round(overall)}</div>
                <div style={{ color: "var(--text-muted)", marginTop: "6px", marginBottom: "16px" }}>/ 100</div>
                <span className={`badge ${overall >= 80 ? "badge-green" : overall >= 60 ? "badge-amber" : "badge-red"}`} style={{ fontSize: "0.9rem", padding: "6px 20px" }}>
                    {LABEL(overall)}
                </span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "24px" }}>
                {/* Score Bars */}
                <div className="card">
                    <h2 style={{ marginBottom: "20px" }}>📊 Score Breakdown</h2>
                    {scores.map(({ label, key, reasonKey }) => (
                        <ScoreBar key={key} label={label} score={data[key] ?? 0} reason={data[reasonKey] ?? ""} />
                    ))}
                </div>

                {/* Right column: Posture Graph + Transcript */}
                <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                    {/* Posture Graph */}
                    <div className="card">
                        <h2 style={{ marginBottom: "16px" }}>🧍 Posture Timeline</h2>
                        <PostureGraph timeline={data.posture_timeline ?? []} />
                    </div>

                    {/* Transcript */}
                    {data.transcript && (
                        <div className="card">
                            <h2 style={{ marginBottom: "12px" }}>📝 Transcript</h2>
                            <p style={{ color: "var(--text-soft)", lineHeight: 1.8, margin: 0, fontSize: "0.88rem", maxHeight: "200px", overflowY: "auto", whiteSpace: "pre-wrap" }}>
                                {data.transcript}
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Grammar Issues */}
            {data.grammar_issues?.length > 0 && (
                <div className="card" style={{ marginBottom: "20px" }}>
                    <h2 style={{ marginBottom: "12px" }}>⚠️ Grammar Issues</h2>
                    <ul style={{ margin: 0, padding: "0 0 0 20px" }}>
                        {data.grammar_issues.map((issue, i) => (
                            <li key={i} style={{ color: "#fbbf24", marginBottom: "6px", fontSize: "0.88rem" }}>{issue}</li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Feedback */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                <div className="card">
                    <h2 style={{ marginBottom: "14px" }}>⚠️ Areas to Improve</h2>
                    {mistakes.length === 0 ? (
                        <p style={{ color: "var(--text-muted)" }}>No major issues — great job!</p>
                    ) : (
                        <ul style={{ margin: 0, padding: "0 0 0 20px" }}>
                            {mistakes.map((m, i) => (
                                <li key={i} style={{ color: "#fca5a5", marginBottom: "10px", lineHeight: 1.6, fontSize: "0.88rem" }}>{m}</li>
                            ))}
                        </ul>
                    )}
                </div>
                <div className="card">
                    <h2 style={{ marginBottom: "14px" }}>✅ Improvement Tips</h2>
                    {improvements.length === 0 ? (
                        <p style={{ color: "var(--text-muted)" }}>Keep up the excellent work!</p>
                    ) : (
                        <ul style={{ margin: 0, padding: "0 0 0 20px" }}>
                            {improvements.map((tip, i) => (
                                <li key={i} style={{ color: "#86efac", marginBottom: "10px", lineHeight: 1.6, fontSize: "0.88rem" }}>{tip}</li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
}