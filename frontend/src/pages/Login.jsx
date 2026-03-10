import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { register, login, googleLogin } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { GoogleLogin } from "@react-oauth/google";

export default function Login() {
    const [tab, setTab] = useState("login");
    const [form, setForm] = useState({ name: "", email: "", password: "" });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const { login: authLogin } = useAuth();
    const nav = useNavigate();

    const handleGoogleSuccess = async (credentialResponse) => {
        setError(""); setLoading(true);
        try {
            const res = await googleLogin(credentialResponse.credential);
            authLogin(res.access_token, res.user);
            nav("/");
        } catch (err) {
            console.error("Google Auth Error:", err);
            setError(err?.response?.data?.detail || "Google login failed.");
        } finally {
            setLoading(false);
        }
    };

    const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

    const submit = async (e) => {
        e.preventDefault();
        setError(""); setLoading(true);
        try {
            let res;
            if (tab === "register") {
                if (!form.name.trim()) { setError("Name is required."); setLoading(false); return; }
                res = await register(form.name.trim(), form.email.trim().toLowerCase(), form.password);
            } else {
                res = await login(form.email.trim().toLowerCase(), form.password);
            }
            authLogin(res.access_token, res.user);
            nav("/");
        } catch (err) {
            console.error("Auth Error:", err);
            setError(err?.response?.data?.detail || "Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ minHeight: "calc(100vh - 64px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 20px" }}>
            <div style={{ width: "100%", maxWidth: "420px" }}>
                {/* Header */}
                <div style={{ textAlign: "center", marginBottom: "32px" }}>
                    <div style={{ fontSize: "2.5rem", marginBottom: "12px" }}>🎤</div>
                    <h1 className="grad-text" style={{ fontSize: "1.8rem", margin: 0 }}>Interview Coach</h1>
                    <p style={{ color: "var(--text-muted)", marginTop: "8px" }}>AI-powered mock interview platform</p>
                </div>

                <div className="card" style={{ padding: "32px" }}>
                    {/* Tab Toggle */}
                    <div style={{ display: "flex", background: "var(--bg)", borderRadius: "10px", padding: "4px", marginBottom: "24px" }}>
                        {["login", "register"].map((t) => (
                            <button
                                key={t}
                                onClick={() => { setTab(t); setError(""); }}
                                className="btn"
                                style={{
                                    flex: 1, padding: "9px", fontSize: "0.88rem",
                                    background: tab === t ? "linear-gradient(135deg,#6366f1,#8b5cf6)" : "transparent",
                                    color: tab === t ? "white" : "var(--text-muted)",
                                    borderRadius: "8px",
                                }}
                            >
                                {t === "login" ? "Sign In" : "Register"}
                            </button>
                        ))}
                    </div>

                    <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                        {tab === "register" && (
                            <div>
                                <label style={{ fontSize: "0.82rem", color: "var(--text-soft)", marginBottom: "6px", display: "block" }}>Full Name</label>
                                <input className="input" placeholder="John Doe" value={form.name} onChange={set("name")} required />
                            </div>
                        )}
                        <div>
                            <label style={{ fontSize: "0.82rem", color: "var(--text-soft)", marginBottom: "6px", display: "block" }}>Email</label>
                            <input className="input" type="email" placeholder="you@email.com" value={form.email} onChange={set("email")} required />
                        </div>
                        <div>
                            <label style={{ fontSize: "0.82rem", color: "var(--text-soft)", marginBottom: "6px", display: "block" }}>Password</label>
                            <input className="input" type="password" placeholder="••••••••" value={form.password} onChange={set("password")} required minLength={6} />
                        </div>

                        {error && (
                            <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: "8px", padding: "10px 14px", color: "#fca5a5", fontSize: "0.85rem" }}>
                                ⚠️ {error}
                            </div>
                        )}

                        <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: "4px", padding: "13px" }}>
                            {loading ? "Please wait…" : tab === "login" ? "Sign In" : "Create Account"}
                        </button>
                    </form>

                    <div style={{ marginTop: "24px", paddingTop: "20px", borderTop: "1px solid var(--border)", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
                        <GoogleLogin
                            onSuccess={handleGoogleSuccess}
                            onError={() => setError("Google compilation failed")}
                            theme="outline"
                            size="large"
                            text={tab === "login" ? "signin_with" : "signup_with"}
                            width="100%"
                        />
                        <p style={{ color: "var(--text-muted)", fontSize: "0.75rem", marginTop: "10px" }}>
                            Google sign-in requires OAuth credentials in backend and frontend .env
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
