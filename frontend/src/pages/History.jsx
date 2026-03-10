import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getSessions, deleteSession, getSession } from "../services/api.js";
import ScoreBar from "../components/ScoreBar/ScoreBar.jsx";
import PostureGraph from "../components/PostureGraph/PostureGraph.jsx";

const COLOR = (s) => s >= 80 ? "#22c55e" : s >= 60 ? "#f59e0b" : "#ef4444";
const LABEL = (s) => s >= 80 ? "Excellent" : s >= 60 ? "Good" : s >= 40 ? "Fair" : "Needs Work";

function ScoreCircle({ score }) {
    const s = Math.round(score ?? 0);
    const c = COLOR(s);
    return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ width: "52px", height: "52px", borderRadius: "50%", border: `3px solid ${c}`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "1rem", color: c, background: `${c}0f` }}>
                {s}
            </div>
        </div>
    );
}

function fmt(iso) {
    if (!iso) return "—";
    const d = new Date(iso);
    return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function fmtDuration(s) {
    if (!s) return "—";
    const m = Math.floor(s / 60), sec = s % 60;
    return m > 0 ? `${m}m ${sec}s` : `${sec}s`;
}

/* ─── Full Score Modal ──────────────────────────────────────────────── */
const SCORE_KEYS = [
    { label: "Fluency", key: "fluency_score", reasonKey: "fluency_reason" },
    { label: "Pronunciation", key: "pronunciation_score", reasonKey: "pronunciation_reason" },
    { label: "Pace", key: "pace_score", reasonKey: "pace_reason" },
    { label: "Grammar", key: "grammar_score", reasonKey: "grammar_reason" },
    { label: "Energy", key: "energy_score", reasonKey: "energy_reason" },
    { label: "Relevance", key: "relevance_score", reasonKey: "relevance_reason" },
    { label: "Posture", key: "posture_score", reasonKey: "posture_reason" },
];

function SessionModal({ session, onClose }) {
    const overall = session.overall_score ?? 0;
    const color = COLOR(overall);

    const mistakes = Array.isArray(session.feedback_mistakes)
        ? session.feedback_mistakes
        : [];
    const improvements = Array.isArray(session.feedback_improvements)
        ? session.feedback_improvements
        : [];

    return (
        <div
            onClick={onClose}
            style={{
                position: "fixed", inset: 0, zIndex: 1000,
                background: "rgba(0,0,0,0.75)", backdropFilter: "blur(4px)",
                display: "flex", alignItems: "flex-start", justifyContent: "center",
                overflowY: "auto", padding: "40px 16px",
            }}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                style={{
                    width: "100%", maxWidth: "860px",
                    background: "var(--bg2)", borderRadius: "20px",
                    border: "1px solid var(--border)", padding: "32px",
                    display: "flex", flexDirection: "column", gap: "20px",
                    boxShadow: `0 0 80px ${color}22`,
                }}
            >
                {/* Header */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                        <h2 style={{ margin: 0, fontSize: "1.3rem", fontWeight: 800 }}>{session.topic}</h2>
                        <p style={{ margin: "4px 0 0", color: "var(--text-muted)", fontSize: "0.82rem" }}>
                            {fmt(session.created_at)} · {fmtDuration(session.duration_seconds)}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        style={{
                            background: "rgba(255,255,255,0.06)", border: "1px solid var(--border)",
                            color: "var(--text-soft)", borderRadius: "50%",
                            width: "36px", height: "36px", fontSize: "1.1rem",
                            cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                            flexShrink: 0,
                        }}
                    >✕</button>
                </div>

                {/* Overall Score Hero */}
                <div
                    className="card"
                    style={{
                        textAlign: "center", padding: "36px 24px",
                        background: `radial-gradient(ellipse at 50% 0%, ${color}15 0%, var(--bg2) 70%)`,
                        position: "relative",
                    }}
                >
                    <p style={{ color: "var(--text-muted)", margin: "0 0 8px", textTransform: "uppercase", letterSpacing: "0.12em", fontSize: "0.75rem" }}>Overall Score</p>
                    <div style={{ fontSize: "5rem", fontWeight: 900, color, lineHeight: 1, letterSpacing: "-3px" }}>
                        {Math.round(overall)}
                    </div>
                    <div style={{ color: "var(--text-muted)", marginTop: "4px", marginBottom: "14px" }}>/ 100</div>
                    <span
                        className={`badge ${overall >= 80 ? "badge-green" : overall >= 60 ? "badge-amber" : "badge-red"}`}
                        style={{ fontSize: "0.88rem", padding: "6px 18px" }}
                    >
                        {LABEL(overall)}
                    </span>
                </div>

                {/* Score Breakdown + Right Column */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                    {/* Score Bars */}
                    <div className="card">
                        <h3 style={{ marginTop: 0, marginBottom: "18px" }}>📊 Score Breakdown</h3>
                        {SCORE_KEYS.map(({ label, key, reasonKey }) => (
                            <ScoreBar
                                key={key}
                                label={label}
                                score={session[key] ?? 0}
                                reason={session[reasonKey] ?? ""}
                            />
                        ))}
                    </div>

                    {/* Posture + Transcript */}
                    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                        <div className="card">
                            <h3 style={{ marginTop: 0, marginBottom: "14px" }}>🧍 Posture Timeline</h3>
                            <PostureGraph timeline={session.posture_timeline ?? []} />
                        </div>

                        {session.transcript && (
                            <div className="card">
                                <h3 style={{ marginTop: 0, marginBottom: "10px" }}>📝 Transcript</h3>
                                <p style={{
                                    color: "var(--text-soft)", lineHeight: 1.8, margin: 0,
                                    fontSize: "0.85rem", maxHeight: "180px", overflowY: "auto",
                                    whiteSpace: "pre-wrap",
                                }}>
                                    {session.transcript}
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Feedback */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                    <div className="card">
                        <h3 style={{ marginTop: 0, marginBottom: "12px" }}>⚠️ Areas to Improve</h3>
                        {mistakes.length === 0 ? (
                            <p style={{ color: "var(--text-muted)", margin: 0 }}>No major issues — great job!</p>
                        ) : (
                            <ul style={{ margin: 0, padding: "0 0 0 20px" }}>
                                {mistakes.map((m, i) => (
                                    <li key={i} style={{ color: "#fca5a5", marginBottom: "8px", lineHeight: 1.6, fontSize: "0.86rem" }}>{m}</li>
                                ))}
                            </ul>
                        )}
                    </div>
                    <div className="card">
                        <h3 style={{ marginTop: 0, marginBottom: "12px" }}>✅ Improvement Tips</h3>
                        {improvements.length === 0 ? (
                            <p style={{ color: "var(--text-muted)", margin: 0 }}>Keep up the excellent work!</p>
                        ) : (
                            <ul style={{ margin: 0, padding: "0 0 0 20px" }}>
                                {improvements.map((tip, i) => (
                                    <li key={i} style={{ color: "#86efac", marginBottom: "8px", lineHeight: 1.6, fontSize: "0.86rem" }}>{tip}</li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>

                {/* Close button at bottom */}
                <div style={{ textAlign: "center" }}>
                    <button className="btn btn-outline" onClick={onClose} style={{ padding: "10px 32px" }}>
                        ✕ Close
                    </button>
                </div>
            </div>
        </div>
    );
}

/* ─── Main Page ─────────────────────────────────────────────────────── */
export default function History() {
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState(null);
    const [error, setError] = useState("");
    const [viewingSession, setViewingSession] = useState(null);
    const [viewLoading, setViewLoading] = useState(null); // session id being loaded
    const nav = useNavigate();

    useEffect(() => {
        getSessions()
            .then(setSessions)
            .catch(() => setError("Could not load history. Make sure you're logged in and backend is running."))
            .finally(() => setLoading(false));
    }, []);

    const handleView = async (id) => {
        setViewLoading(id);
        try {
            const detail = await getSession(id);
            setViewingSession(detail);
        } catch {
            alert("Failed to load session details.");
        } finally {
            setViewLoading(null);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm("Delete this session?")) return;
        setDeleting(id);
        try {
            await deleteSession(id);
            setSessions((prev) => prev.filter((s) => s.id !== id));
        } catch {
            alert("Failed to delete session.");
        } finally {
            setDeleting(null);
        }
    };

    if (loading) return <div className="center-loader"><div className="spinner" /></div>;

    return (
        <div className="page">
            {/* Modal */}
            {viewingSession && (
                <SessionModal session={viewingSession} onClose={() => setViewingSession(null)} />
            )}

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px" }}>
                <div>
                    <h1 className="grad-text" style={{ fontSize: "1.8rem" }}>Interview History</h1>
                    <p style={{ color: "var(--text-muted)", margin: 0 }}>
                        {sessions.length} session{sessions.length !== 1 ? "s" : ""} recorded
                    </p>
                </div>
                <button className="btn btn-primary" onClick={() => nav("/interview")}>🎤 New Interview</button>
            </div>

            {error && (
                <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: "12px", padding: "16px", color: "#fca5a5", marginBottom: "20px" }}>
                    ⚠ {error}
                </div>
            )}

            {sessions.length === 0 && !error ? (
                <div className="card" style={{ textAlign: "center", padding: "60px 40px" }}>
                    <div style={{ fontSize: "3rem", marginBottom: "16px" }}>📭</div>
                    <h2 style={{ marginBottom: "8px" }}>No sessions yet</h2>
                    <p style={{ color: "var(--text-muted)", marginBottom: "24px" }}>Complete your first interview to see results here.</p>
                    <button className="btn btn-primary" onClick={() => nav("/interview")}>🚀 Start Interview</button>
                </div>
            ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                    {sessions.map((s) => (
                        <div key={s.id} className="card" style={{ display: "flex", gap: "20px", alignItems: "center", padding: "20px 24px" }}>
                            {/* Score */}
                            <ScoreCircle score={s.overall_score} />

                            {/* Info */}
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ fontWeight: 700, fontSize: "1rem", marginBottom: "4px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                    {s.topic}
                                </div>
                                <div style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>
                                    {fmt(s.created_at)} · {fmtDuration(s.duration_seconds)}
                                </div>
                            </div>

                            {/* Mini scores */}
                            <div style={{ display: "flex", gap: "16px", flexShrink: 0 }}>
                                {[
                                    ["Fluency", s.fluency_score],
                                    ["Grammar", s.grammar_score],
                                    ["Posture", s.posture_score],
                                ].map(([label, score]) => (
                                    <div key={label} style={{ textAlign: "center" }}>
                                        <div style={{ fontSize: "0.95rem", fontWeight: 800, color: COLOR(Math.round(score ?? 0)) }}>{Math.round(score ?? 0)}</div>
                                        <div style={{ fontSize: "0.68rem", color: "var(--text-muted)" }}>{label}</div>
                                    </div>
                                ))}
                            </div>

                            {/* Actions */}
                            <div style={{ display: "flex", gap: "8px", flexShrink: 0 }}>
                                <button
                                    className="btn btn-outline"
                                    style={{ padding: "8px 14px", fontSize: "0.82rem", minWidth: "80px" }}
                                    disabled={viewLoading === s.id}
                                    onClick={() => handleView(s.id)}
                                >
                                    {viewLoading === s.id ? "⏳ Loading…" : "👁 View"}
                                </button>
                                <button
                                    className="btn btn-danger"
                                    style={{ padding: "8px 14px", fontSize: "0.82rem" }}
                                    disabled={deleting === s.id}
                                    onClick={() => handleDelete(s.id)}
                                >
                                    🗑
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
