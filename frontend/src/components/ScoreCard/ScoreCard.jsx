import { RadialBarChart, RadialBar, PolarAngleAxis } from "recharts";

const SCORE_COLOR = (score) => {
  if (score >= 80) return "#22c55e"; // green
  if (score >= 60) return "#f59e0b"; // amber
  return "#ef4444";                   // red
};

const SCORE_LABEL = (score) => {
  if (score >= 80) return "Excellent";
  if (score >= 60) return "Good";
  if (score >= 40) return "Fair";
  return "Needs Work";
};

export default function ScoreCard({ title, score }) {
  const safeScore = typeof score === "number" ? Math.round(Math.min(100, Math.max(0, score))) : 0;
  const color = SCORE_COLOR(safeScore);
  const data = [{ value: safeScore }];

  return (
    <div className="card" style={{ textAlign: "center", padding: "20px 16px" }}>
      <h2 style={{ marginBottom: "4px" }}>{title}</h2>
      <div style={{ position: "relative", display: "inline-block" }}>
        <RadialBarChart
          width={140}
          height={140}
          cx="50%"
          cy="50%"
          innerRadius="70%"
          outerRadius="100%"
          data={data}
          startAngle={90}
          endAngle={-270}
        >
          <PolarAngleAxis
            type="number"
            domain={[0, 100]}
            angleAxisId={0}
            tick={false}
          />
          <RadialBar
            background={{ fill: "rgba(255,255,255,0.05)" }}
            dataKey="value"
            angleAxisId={0}
            fill={color}
            cornerRadius={8}
          />
        </RadialBarChart>
        {/* Score text overlay */}
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            textAlign: "center",
            pointerEvents: "none",
          }}
        >
          <div style={{ fontSize: "1.5rem", fontWeight: 800, color, lineHeight: 1 }}>
            {safeScore}
          </div>
          <div style={{ fontSize: "0.6rem", color: "#64748b", fontWeight: 500 }}>/ 100</div>
        </div>
      </div>
      <div
        style={{
          display: "inline-block",
          marginTop: "8px",
          padding: "3px 12px",
          borderRadius: "20px",
          fontSize: "0.72rem",
          fontWeight: 600,
          backgroundColor: `${color}20`,
          color: color,
          border: `1px solid ${color}40`,
        }}
      >
        {SCORE_LABEL(safeScore)}
      </div>
    </div>
  );
}