import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,
} from "recharts";

export default function PostureGraph({ timeline }) {
    if (!timeline || timeline.length === 0) {
        return (
            <div style={{ textAlign: "center", padding: "40px", color: "var(--text-muted)" }}>
                No posture data recorded for this session.
            </div>
        );
    }

    // Convert to chart data: time in seconds, value = 1 (good) or 0 (bad)
    const data = timeline.map((entry, i) => ({
        time: `${Math.round(entry.time)}s`,
        value: entry.label === "GOOD" ? 1 : 0,
        label: entry.label,
    }));

    const CustomDot = (props) => {
        const { cx, cy, payload } = props;
        const color = payload.value === 1 ? "#22c55e" : "#ef4444";
        return <circle cx={cx} cy={cy} r={4} fill={color} stroke="white" strokeWidth={1.5} />;
    };

    const CustomTooltip = ({ active, payload, label }) => {
        if (!active || !payload?.length) return null;
        const val = payload[0]?.value;
        return (
            <div style={{ background: "var(--bg3)", border: "1px solid var(--border)", borderRadius: "8px", padding: "10px 14px", fontSize: "0.82rem" }}>
                <div style={{ color: "var(--text-muted)", marginBottom: "4px" }}>Time: {label}</div>
                <div style={{ fontWeight: 700, color: val === 1 ? "#22c55e" : "#ef4444" }}>
                    {val === 1 ? "✓ GOOD POSTURE" : "✗ BAD POSTURE"}
                </div>
            </div>
        );
    };

    return (
        <div>
            <div style={{ display: "flex", gap: "16px", marginBottom: "16px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.8rem", color: "#22c55e" }}>
                    <div style={{ width: "12px", height: "12px", borderRadius: "2px", background: "#22c55e" }} /> Good Posture
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.8rem", color: "#ef4444" }}>
                    <div style={{ width: "12px", height: "12px", borderRadius: "2px", background: "#ef4444" }} /> Bad Posture
                </div>
            </div>

            <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                        <linearGradient id="postureGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis
                        dataKey="time"
                        stroke="#475569"
                        tick={{ fontSize: 11, fill: "#64748b" }}
                        interval={Math.max(0, Math.floor(data.length / 10) - 1)}
                    />
                    <YAxis
                        domain={[-0.1, 1.1]}
                        ticks={[0, 1]}
                        tickFormatter={(v) => (v === 1 ? "Good" : v === 0 ? "Bad" : "")}
                        stroke="#475569"
                        tick={{ fontSize: 11, fill: "#64748b" }}
                        width={40}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <ReferenceLine y={0.5} stroke="rgba(255,255,255,0.1)" strokeDasharray="4 4" />
                    <Area
                        type="stepAfter"
                        dataKey="value"
                        stroke="#6366f1"
                        strokeWidth={2}
                        fill="url(#postureGrad)"
                        dot={<CustomDot />}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}
