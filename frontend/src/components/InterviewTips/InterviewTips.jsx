import React from "react";
import "./InterviewTips.css";

export default function InterviewTips({ onStart, onBack }) {
    const tips = [
        {
            category: "Posture",
            icon: "🪑",
            items: [
                "Sit straight and face the camera",
                "Keep shoulders relaxed and avoid leaning"
            ]
        },
        {
            category: "Voice",
            icon: "🗣️",
            items: [
                "Speak clearly and maintain steady volume",
                "Avoid speaking too fast"
            ]
        },
        {
            category: "Communication",
            icon: "💬",
            items: [
                "Avoid filler words like 'um', 'uh', 'like'",
                "Try to structure answers clearly"
            ]
        },
        {
            category: "Eye Contact",
            icon: "👀",
            items: [
                "Look at the camera while speaking"
            ]
        }
    ];

    return (
        <div className="page" style={{ maxWidth: "800px", margin: "0 auto", padding: "40px 20px" }}>
            <div style={{ textAlign: "center", marginBottom: "32px" }}>
                <div style={{ fontSize: "3rem", marginBottom: "16px" }}>💡</div>
                <h1 className="grad-text" style={{ fontSize: "2.2rem", margin: "0 0 8px 0" }}>Before You Start</h1>
                <p style={{ color: "var(--text-muted)", fontSize: "1.1rem" }}>
                    Follow these tips to get the best possible score from the AI analyzer.
                </p>
            </div>

            <div className="tips-grid">
                {tips.map((group, i) => (
                    <div key={i} className="card tip-card">
                        <div className="tip-header">
                            <span className="tip-icon">{group.icon}</span>
                            <h3 className="tip-title">{group.category}</h3>
                        </div>
                        <ul className="tip-list">
                            {group.items.map((item, j) => (
                                <li key={j} className="tip-item">
                                    <span className="tip-bullet">•</span>
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>

            <div style={{ display: "flex", gap: "16px", justifyContent: "center", marginTop: "40px" }}>
                {onBack && (
                    <button className="btn btn-outline" onClick={onBack} style={{ padding: "14px 24px", fontSize: "1rem" }}>
                        ← Back to Topics
                    </button>
                )}
                <button className="btn btn-primary" onClick={onStart} style={{ padding: "14px 32px", fontSize: "1rem" }}>
                    I'm Ready — Start Interview 🚀
                </button>
            </div>
        </div>
    );
}
