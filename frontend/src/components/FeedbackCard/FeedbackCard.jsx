export default function FeedbackCard({ feedback }) {
    if (!feedback) return null;

    // Handle both string feedback (old format) and object format {mistakes, improvements}
    const isStructured =
        typeof feedback === "object" &&
        (Array.isArray(feedback.mistakes) || Array.isArray(feedback.improvements));

    if (!isStructured) {
        // Plain string fallback
        return (
            <div className="card" style={{ gridColumn: "1 / -1" }}>
                <h2>💬 AI Feedback</h2>
                <p style={{ color: "#cbd5e1", lineHeight: 1.7, margin: 0 }}>{String(feedback)}</p>
            </div>
        );
    }

    const { mistakes = [], improvements = [] } = feedback;

    return (
        <div
            style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "20px",
                gridColumn: "1 / -1",
            }}
        >
            {/* Mistakes */}
            <div className="card">
                <h2>⚠️ Areas to Improve</h2>
                {mistakes.length === 0 ? (
                    <p style={{ color: "#64748b" }}>No major issues found – great job!</p>
                ) : (
                    <ul style={{ margin: 0, padding: "0 0 0 20px" }}>
                        {mistakes.map((m, i) => (
                            <li
                                key={i}
                                style={{
                                    color: "#fca5a5",
                                    marginBottom: "10px",
                                    lineHeight: 1.6,
                                    fontSize: "0.9rem",
                                }}
                            >
                                {m}
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {/* Improvements */}
            <div className="card">
                <h2>✅ Improvement Tips</h2>
                {improvements.length === 0 ? (
                    <p style={{ color: "#64748b" }}>Keep up the excellent work!</p>
                ) : (
                    <ul style={{ margin: 0, padding: "0 0 0 20px" }}>
                        {improvements.map((tip, i) => (
                            <li
                                key={i}
                                style={{
                                    color: "#86efac",
                                    marginBottom: "10px",
                                    lineHeight: 1.6,
                                    fontSize: "0.9rem",
                                }}
                            >
                                {tip}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}