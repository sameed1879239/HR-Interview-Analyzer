const COLOR = (score) => {
    if (score >= 80) return "#22c55e";
    if (score >= 60) return "#f59e0b";
    return "#ef4444";
};

export default function ScoreBar({ label, score, reason }) {
    const safe = Math.round(Math.min(100, Math.max(0, score || 0)));
    const color = COLOR(safe);
    const badge = safe >= 80 ? "Excellent" : safe >= 60 ? "Good" : safe >= 40 ? "Fair" : "Needs Work";

    return (
        <div style={{ marginBottom: "20px" }}>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: "8px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <span style={{ fontSize: "0.95rem", fontWeight: 600 }}>{label}</span>
                    <span style={{
                        fontSize: "0.68rem", fontWeight: 700, padding: "2px 9px", borderRadius: "30px",
                        background: `${color}18`, color, border: `1px solid ${color}35`,
                    }}>
                        {badge}
                    </span>
                </div>
                <span style={{ fontWeight: 800, fontSize: "1.15rem", color }}>{safe}</span>
            </div>

            {/* Bar track */}
            <div style={{ height: "10px", background: "rgba(255,255,255,0.05)", borderRadius: "999px", overflow: "hidden", position: "relative" }}>
                <div style={{
                    height: "100%", borderRadius: "999px",
                    width: `${safe}%`,
                    background: `linear-gradient(90deg, ${color}99, ${color})`,
                    transition: "width 1s cubic-bezier(0.4,0,0.2,1)",
                    boxShadow: `0 0 12px ${color}55`,
                }} />
            </div>

            {/* Reason */}
            {reason && (
                <p style={{ margin: "6px 0 0", fontSize: "0.8rem", color: "var(--text-muted)", lineHeight: 1.5 }}>
                    {reason}
                </p>
            )}
        </div>
    );
}
