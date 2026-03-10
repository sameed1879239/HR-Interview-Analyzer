import ScoreCard from "../ScoreCard/ScoreCard";
import FeedbackCard from "../FeedbackCard/FeedbackCard";
import TranscriptPanel from "../TranscriptPanel/TranscriptPanel";
import { useNavigate } from "react-router-dom";

const SCORE_COLOR = (score) => {
    if (score >= 80) return "#22c55e";
    if (score >= 60) return "#f59e0b";
    return "#ef4444";
};

function OverallHero({ score }) {
    const color = SCORE_COLOR(score);
    const label = score >= 80 ? "Excellent" : score >= 60 ? "Good" : score >= 40 ? "Fair" : "Needs Work";

    return (
        <div
            style={{
                textAlign: "center",
                padding: "48px 24px",
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: "24px",
                marginBottom: "32px",
                position: "relative",
                overflow: "hidden",
            }}
        >
            {/* Glow effect behind score */}
            <div
                style={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    width: "300px",
                    height: "300px",
                    background: `radial-gradient(circle, ${color}18 0%, transparent 70%)`,
                    pointerEvents: "none",
                }}
            />
            <p style={{ color: "#64748b", fontSize: "0.9rem", margin: "0 0 12px", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                Overall Interview Score
            </p>
            <div style={{ fontSize: "5rem", fontWeight: 800, color, lineHeight: 1, letterSpacing: "-2px" }}>
                {Math.round(score)}
            </div>
            <div style={{ fontSize: "1.1rem", color: "#94a3b8", marginTop: "8px" }}>/ 100</div>
            <div
                style={{
                    display: "inline-block",
                    marginTop: "16px",
                    padding: "6px 20px",
                    borderRadius: "30px",
                    fontSize: "0.9rem",
                    fontWeight: 700,
                    backgroundColor: `${color}1a`,
                    color,
                    border: `1px solid ${color}4d`,
                }}
            >
                {label}
            </div>
        </div>
    );
}

function Dashboard({ data }) {
    const nav = useNavigate();

    if (!data) {
        return (
            <div
                style={{
                    minHeight: "calc(100vh - 72px)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "20px",
                }}
            >
                <div style={{ fontSize: "3rem" }}>📭</div>
                <h1 style={{ textAlign: "center" }}>No Results Found</h1>
                <p style={{ color: "#64748b" }}>Please complete an interview first.</p>
                <button onClick={() => nav("/")}>Go to Home</button>
            </div>
        );
    }

    const scores = [
        { title: "Fluency", key: "fluency_score" },
        { title: "Grammar", key: "grammar_score" },
        { title: "Pronunciation", key: "pronunciation_score" },
        { title: "Filler Words", key: "filler_score" },
        { title: "Pauses", key: "pause_score" },
        { title: "Energy", key: "energy_score" },
        { title: "Posture", key: "posture_score" },
    ];

    return (
        <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "40px 24px" }}>

            {/* Header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "32px" }}>
                <div>
                    <h1>Analysis Complete</h1>
                    <p style={{ color: "#64748b", margin: 0 }}>Here's your detailed performance breakdown</p>
                </div>
                <button
                    onClick={() => nav("/")}
                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#94a3b8" }}
                >
                    🔄 New Interview
                </button>
            </div>

            {/* Overall Score Hero */}
            <OverallHero score={data.overall_score ?? 0} />

            {/* Score Cards Grid */}
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(175px, 1fr))",
                    gap: "16px",
                    marginBottom: "28px",
                }}
            >
                {scores.map(({ title, key }) => (
                    <ScoreCard key={key} title={title} score={data[key] ?? 0} />
                ))}
            </div>

            {/* Transcript */}
            <div style={{ marginBottom: "20px" }}>
                <TranscriptPanel text={data.transcript} />
            </div>

            {/* Grammar Issues */}
            {Array.isArray(data.grammar_issues) && data.grammar_issues.length > 0 && (
                <div className="card" style={{ marginBottom: "20px" }}>
                    <h2>📝 Grammar Issues Detected</h2>
                    <ul style={{ margin: 0, padding: "0 0 0 20px" }}>
                        {data.grammar_issues.map((issue, i) => (
                            <li key={i} style={{ color: "#fbbf24", marginBottom: "6px", fontSize: "0.9rem" }}>
                                {issue}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Feedback Section */}
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "1fr",
                }}
            >
                <FeedbackCard feedback={data.feedback} />
            </div>
        </div>
    );
}

export default Dashboard;