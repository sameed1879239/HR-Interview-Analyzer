import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const FEATURES = [
    { icon: "🎯", title: "Live Posture Detection", desc: "Real-time skeleton overlay on your webcam showing good/bad posture with instant feedback." },
    { icon: "🗣️", title: "6 AI-Powered Scores", desc: "Fluency, Pronunciation, Pace, Grammar, Energy, and Relevance — all out of 100 with reasons." },
    { icon: "📊", title: "Visual Analytics", desc: "Animated score bars, posture timeline graph, and overall score dashboard." },
    { icon: "🤖", title: "Groq LLM Feedback", desc: "Personalized improvement tips from state-of-the-art LLaMA 3 via Groq API." },
    { icon: "📚", title: "Session History", desc: "Every interview is saved — review past sessions and track your progress over time." },
    { icon: "🔒", title: "Secure Authentication", desc: "JWT-based login with your own account to keep your history private." },
];

const HOW_IT_WORKS = [
    { n: "01", title: "Pick a Topic", desc: "Choose an interview topic — we provide an image and description to guide your answer." },
    { n: "02", title: "Go Live", desc: "Your webcam activates with real-time posture skeleton. When ready, hit Record and start speaking." },
    { n: "03", title: "Stop & Analyse", desc: "Click Stop to end the session. AI analyses audio, grammar, and posture in seconds." },
    { n: "04", title: "Review Results", desc: "See all 6 scores with reasons, posture graph, and personalized coaching tips." },
];

export default function Home() {
    const { user } = useAuth();

    return (
        <div>
            {/* ── HERO ─────────────────────────────────────────────────── */}
            <section style={{
                minHeight: "calc(100vh - 64px)",
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                textAlign: "center", padding: "60px 24px",
                background: "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(99,102,241,0.12) 0%, transparent 70%)",
            }}>
                <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "rgba(99,102,241,0.12)", border: "1px solid rgba(99,102,241,0.25)", borderRadius: "30px", padding: "6px 16px", marginBottom: "28px", fontSize: "0.82rem", color: "#a78bfa" }}>
                    <span>✨</span> AI-Powered Mock Interview Platform
                </div>
                <h1 style={{ fontSize: "clamp(2.4rem, 6vw, 4.2rem)", fontWeight: 900, lineHeight: 1.1, margin: "0 0 24px", maxWidth: "700px" }}>
                    <span className="grad-text">Practice Interviews</span>
                    <br />Like a Pro
                </h1>
                <p style={{ color: "var(--text-soft)", fontSize: "1.15rem", maxWidth: "560px", margin: "0 0 40px", lineHeight: 1.7 }}>
                    Real-time posture coaching, AI speech analysis, and personalised feedback — everything you need to ace your next interview.
                </p>
                <div style={{ display: "flex", gap: "14px", flexWrap: "wrap", justifyContent: "center" }}>
                    <Link to={user ? "/interview" : "/login"} className="btn btn-primary" style={{ fontSize: "1rem", padding: "14px 32px" }}>
                        🚀 Start Interview
                    </Link>
                    <Link to={user ? "/group-discussion" : "/login"} className="btn btn-primary" style={{ fontSize: "1rem", padding: "14px 32px", background: "linear-gradient(135deg, #10b981, #059669)" }}>
                        💡 Practice Group Discussion
                    </Link>
                    {user && (
                        <Link to="/history" className="btn btn-outline" style={{ fontSize: "1rem", padding: "14px 32px" }}>
                            📊 My History
                        </Link>
                    )}
                </div>

                {/* Live preview stats */}
                <div style={{ display: "flex", gap: "40px", marginTop: "60px", flexWrap: "wrap", justifyContent: "center" }}>
                    {[["6", "Scores Tracked"], ["Real-time", "Posture Detection"], ["LLaMA 3", "AI Feedback"]].map(([v, l]) => (
                        <div key={l} style={{ textAlign: "center" }}>
                            <div style={{ fontSize: "1.6rem", fontWeight: 800, color: "#a78bfa" }}>{v}</div>
                            <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: "2px" }}>{l}</div>
                        </div>
                    ))}
                </div>
            </section>

            {/* ── HOW IT WORKS ─────────────────────────────────────────── */}
            <section style={{ padding: "80px 24px", background: "var(--bg2)", borderTop: "1px solid var(--border)" }}>
                <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
                    <h2 style={{ textAlign: "center", fontSize: "2rem", fontWeight: 800, marginBottom: "8px" }}>How It Works</h2>
                    <p style={{ textAlign: "center", color: "var(--text-muted)", marginBottom: "52px" }}>Four steps from login to professional feedback</p>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "24px" }}>
                        {HOW_IT_WORKS.map((s) => (
                            <div key={s.n} className="card" style={{ padding: "28px 24px" }}>
                                <div style={{ fontSize: "2.5rem", fontWeight: 900, color: "rgba(99,102,241,0.25)", lineHeight: 1, marginBottom: "12px" }}>{s.n}</div>
                                <h3 style={{ margin: "0 0 8px", fontSize: "1rem", fontWeight: 700 }}>{s.title}</h3>
                                <p style={{ color: "var(--text-muted)", fontSize: "0.87rem", margin: 0, lineHeight: 1.6 }}>{s.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── FEATURES ─────────────────────────────────────────────── */}
            <section style={{ padding: "80px 24px" }}>
                <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
                    <h2 style={{ textAlign: "center", fontSize: "2rem", fontWeight: 800, marginBottom: "8px" }}>Everything You Need</h2>
                    <p style={{ textAlign: "center", color: "var(--text-muted)", marginBottom: "52px" }}>Built with cutting-edge AI for real interview improvement</p>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "20px" }}>
                        {FEATURES.map((f) => (
                            <div key={f.title} className="card" style={{ display: "flex", gap: "16px", alignItems: "flex-start" }}>
                                <span style={{ fontSize: "1.8rem", flexShrink: 0 }}>{f.icon}</span>
                                <div>
                                    <div style={{ fontWeight: 700, marginBottom: "4px" }}>{f.title}</div>
                                    <div style={{ color: "var(--text-muted)", fontSize: "0.87rem", lineHeight: 1.5 }}>{f.desc}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── CTA ──────────────────────────────────────────────────── */}
            <section style={{ padding: "80px 24px", background: "var(--bg2)", borderTop: "1px solid var(--border)", textAlign: "center" }}>
                <h2 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: "16px" }}>Ready to practice?</h2>
                <p style={{ color: "var(--text-muted)", marginBottom: "32px" }}>Join now — it's free to use</p>
                <Link to={user ? "/interview" : "/login"} className="btn btn-primary" style={{ fontSize: "1rem", padding: "14px 36px" }}>
                    {user ? "🎤 Start a New Interview" : "🚀 Get Started Free"}
                </Link>
            </section>
        </div>
    );
}