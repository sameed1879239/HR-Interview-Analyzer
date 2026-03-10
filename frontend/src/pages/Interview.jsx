import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import PostureCamera from "../components/PostureCamera/PostureCamera.jsx";
import InterviewTips from "../components/InterviewTips/InterviewTips.jsx";
import { analyzeInterview } from "../services/api.js";

const TOPICS = [
    {
        id: 1,
        topic: "Tell me about yourself",
        description: "Give a concise, structured introduction covering your background, skills, experience, and what makes you a strong candidate for the role.",
        gradient: "linear-gradient(135deg, #FF9A9E 0%, #FECFEF 99%, #FECFEF 100%)",
        emoji: "👤",
    },
    {
        id: 2,
        topic: "Describe your greatest strength",
        description: "Share one key strength relevant to professional settings. Back it up with a concrete example from your experience.",
        gradient: "linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)",
        emoji: "💪",
    },
    {
        id: 3,
        topic: "Tell me about a challenge you overcame",
        description: "Use the STAR method: describe the Situation, Task, Action you took, and the positive Result you achieved.",
        gradient: "linear-gradient(135deg, #f6d365 0%, #fda085 100%)",
        emoji: "🏆",
    },
    {
        id: 4,
        topic: "Where do you see yourself in 5 years?",
        description: "Discuss your career goals, how this role fits your trajectory, and how you plan to grow professionally.",
        gradient: "linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)",
        emoji: "🔮",
    },
    {
        id: 5,
        topic: "Why should we hire you?",
        description: "Pitch your unique value proposition. Combine your skills, experience, and alignment with the company's goals.",
        gradient: "linear-gradient(135deg, #fccb90 0%, #d57eeb 100%)",
        emoji: "🎯",
    },
];

const STEP = { SELECT: "select", TIPS: "tips", READY: "ready", RECORDING: "recording", PROCESSING: "processing" };

export default function Interview() {
    const [step, setStep] = useState(STEP.SELECT);
    const [selectedTopic, setSelectedTopic] = useState(null);
    const [elapsed, setElapsed] = useState(0);
    const [postureTimeline, setPostureTimeline] = useState([]);
    const [error, setError] = useState("");

    const postureRef = useRef(null);
    const mediaRecorderRef = useRef(null);
    const audioChunksRef = useRef([]);
    const timerRef = useRef(null);
    const elapsedRef = useRef(0);
    const lastPostureTimeRef = useRef(0);
    const currentPostureRef = useRef("GOOD");
    const nav = useNavigate();

    // Track posture every 5 seconds
    const handlePostureUpdate = useCallback((assessment) => {
        currentPostureRef.current = assessment.label;
    }, []);

    const startTimer = () => {
        elapsedRef.current = 0;
        setElapsed(0);
        timerRef.current = setInterval(() => {
            elapsedRef.current += 1;
            setElapsed((e) => e + 1);

            // Record posture every 5 seconds
            if (elapsedRef.current - lastPostureTimeRef.current >= 5) {
                lastPostureTimeRef.current = elapsedRef.current;
                setPostureTimeline((prev) => [
                    ...prev,
                    { time: elapsedRef.current, label: currentPostureRef.current }
                ]);
            }
        }, 1000);
    };

    const stopTimer = () => {
        if (timerRef.current) clearInterval(timerRef.current);
    };

    const startRecording = async () => {
        setError("");
        setPostureTimeline([]);
        lastPostureTimeRef.current = 0;
        audioChunksRef.current = [];

        try {
            const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mr = new MediaRecorder(audioStream, { mimeType: "audio/webm" });
            mr.ondataavailable = (e) => { if (e.data.size > 0) audioChunksRef.current.push(e.data); };
            mr.start(1000);
            mediaRecorderRef.current = mr;
            setStep(STEP.RECORDING);
            startTimer();
        } catch (e) {
            setError("Microphone access denied. Please allow microphone access.");
        }
    };

    const stopAndAnalyze = async () => {
        stopTimer();
        setStep(STEP.PROCESSING);

        // Stop recorder
        mediaRecorderRef.current?.stop();
        await new Promise((res) => setTimeout(res, 800)); // wait for final chunk

        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });

        // Calculate posture score from timeline
        const goodCount = postureTimeline.filter((p) => p.label === "GOOD").length;
        const postureScore = postureTimeline.length > 0
            ? Math.round((goodCount / postureTimeline.length) * 100)
            : 50;

        try {
            const result = await analyzeInterview(
                audioBlob,
                selectedTopic.topic,
                selectedTopic.description,
                postureTimeline,
                postureScore,
                elapsedRef.current
            );
            localStorage.setItem("result", JSON.stringify(result.data));
            nav("/result");
        } catch (err) {
            setError(err?.response?.data?.detail || "Analysis failed. Make sure the backend is running.");
            setStep(STEP.READY);
        }
    };

    const fmt = (s) => `${Math.floor(s / 60).toString().padStart(2, "0")}:${(s % 60).toString().padStart(2, "0")}`;

    // STEP 1: Topic Selection
    if (step === STEP.SELECT) {
        return (
            <div className="page">
                <div style={{ textAlign: "center", marginBottom: "40px" }}>
                    <h1 className="grad-text" style={{ fontSize: "2rem" }}>Choose Your Topic</h1>
                    <p style={{ color: "var(--text-muted)" }}>Select the interview question you want to practice</p>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "20px" }}>
                    {TOPICS.map((t) => (
                        <div
                            key={t.id}
                            className="card"
                            onClick={() => { setSelectedTopic(t); setStep(STEP.TIPS); }}
                            style={{ cursor: "pointer", transition: "all 0.2s", padding: "0" }}
                            onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.borderColor = "rgba(99,102,241,0.5)"; }}
                            onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.borderColor = ""; }}
                        >
                            <div style={{
                                height: "140px", background: t.gradient,
                                borderRadius: "16px 16px 0 0", display: "flex", alignItems: "center", justifyContent: "center",
                                fontSize: "3.5rem", overflow: "hidden", position: "relative",
                            }}>
                                <span style={{ position: "relative", zIndex: 1, textShadow: "0 4px 12px rgba(0,0,0,0.2)" }}>{t.emoji}</span>
                            </div>
                            <div style={{ padding: "20px" }}>
                                <h3 style={{ margin: "0 0 8px", fontSize: "1rem", fontWeight: 700 }}>{t.topic}</h3>
                                <p style={{ color: "var(--text-muted)", fontSize: "0.82rem", margin: 0, lineHeight: 1.5 }}>{t.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (step === STEP.TIPS) {
        return (
            <InterviewTips
                onStart={() => setStep(STEP.READY)}
                onBack={() => { setSelectedTopic(null); setStep(STEP.SELECT); }}
            />
        );
    }

    // STEP 2 & 3: Camera Ready / Recording
    if (step === STEP.READY || step === STEP.RECORDING) {
        return (
            <div className="page" style={{ maxWidth: "900px" }}>
                {/* Topic header */}
                <div className="card" style={{ marginBottom: "24px", padding: "20px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                        <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginBottom: "4px", textTransform: "uppercase", letterSpacing: "0.08em" }}>Selected Topic</div>
                        <div style={{ fontWeight: 700 }}>{selectedTopic?.topic}</div>
                        <div style={{ color: "var(--text-muted)", fontSize: "0.82rem", marginTop: "4px", maxWidth: "500px" }}>{selectedTopic?.description}</div>
                    </div>
                    {step === STEP.READY && (
                        <button className="btn btn-outline" onClick={() => setStep(STEP.SELECT)}>← Change</button>
                    )}
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 280px", gap: "20px", alignItems: "start" }}>
                    {/* Camera */}
                    <PostureCamera ref={postureRef} onPostureUpdate={handlePostureUpdate} />

                    {/* Control Panel */}
                    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                        {/* Timer */}
                        <div className="card" style={{ textAlign: "center", padding: "24px" }}>
                            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: "8px", letterSpacing: "0.1em", textTransform: "uppercase" }}>Recording Time</div>
                            <div style={{ fontSize: "2.8rem", fontWeight: 800, fontVariantNumeric: "tabular-nums", color: step === STEP.RECORDING ? "#ef4444" : "var(--text-muted)", letterSpacing: "-1px" }}>
                                {fmt(elapsed)}
                            </div>
                            {step === STEP.RECORDING && <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#ef4444", margin: "8px auto 0", animation: "spin 1s ease infinite" }} />}
                        </div>

                        {/* Posture Live Stats */}
                        <div className="card" style={{ padding: "18px" }}>
                            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: "10px", textTransform: "uppercase", letterSpacing: "0.08em" }}>Live Posture</div>
                            {postureTimeline.length > 0 ? (
                                <>
                                    <div style={{ display: "flex", gap: "10px", marginBottom: "8px" }}>
                                        <div style={{ flex: 1, textAlign: "center", background: "rgba(34,197,94,0.1)", borderRadius: "8px", padding: "10px 4px" }}>
                                            <div style={{ fontSize: "1.4rem", fontWeight: 800, color: "#22c55e" }}>{postureTimeline.filter((p) => p.label === "GOOD").length}</div>
                                            <div style={{ fontSize: "0.7rem", color: "#22c55e" }}>Good</div>
                                        </div>
                                        <div style={{ flex: 1, textAlign: "center", background: "rgba(239,68,68,0.1)", borderRadius: "8px", padding: "10px 4px" }}>
                                            <div style={{ fontSize: "1.4rem", fontWeight: 800, color: "#ef4444" }}>{postureTimeline.filter((p) => p.label === "BAD").length}</div>
                                            <div style={{ fontSize: "0.7rem", color: "#ef4444" }}>Bad</div>
                                        </div>
                                    </div>
                                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Recorded every 5 seconds</div>
                                </>
                            ) : (
                                <div style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>Will record posture every 5s while interviewing</div>
                            )}
                        </div>

                        {/* Buttons */}
                        {step === STEP.READY ? (
                            <button className="btn btn-primary" onClick={startRecording} style={{ padding: "16px", fontSize: "1rem", gap: "8px" }}>
                                🎙️ Start Recording
                            </button>
                        ) : (
                            <button className="btn" onClick={stopAndAnalyze} style={{ padding: "16px", fontSize: "1rem", background: "#ef4444", color: "white" }}>
                                ⏹ Stop & Analyse
                            </button>
                        )}

                        {error && (
                            <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: "8px", padding: "12px", color: "#fca5a5", fontSize: "0.82rem" }}>
                                ⚠ {error}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    // STEP 4: Processing
    return (
        <div style={{ minHeight: "calc(100vh - 64px)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "20px" }}>
            <div className="spinner" style={{ width: "60px", height: "60px", borderWidth: "4px" }} />
            <h2 style={{ margin: 0 }}>Analysing your interview…</h2>
            <p style={{ color: "var(--text-muted)", maxWidth: "400px", textAlign: "center" }}>
                Running speech transcription, audio metrics, grammar analysis, and relevance scoring. This takes 30–60 seconds.
            </p>
        </div>
    );
}