import { useLocation, useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend } from 'recharts';

const COLORS = ['#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#3b82f6'];

export default function GDScorecard() {
    const location = useLocation();
    const navigate = useNavigate();
    const { evalData, topicData } = location.state || {};

    if (!evalData) {
        return <div style={{ padding: '40px', textAlign: 'center' }}>No evaluation data found. <button onClick={() => navigate('/')}>Go Home</button></div>;
    }

    const { leaderboard, detailed_scores, structured_feedback, feedback, engagement_data, ai_speaking_time } = evalData;

    // Prepare Data for Charts
    const barData = Object.keys(detailed_scores).map(key => ({
        name: key,
        score: detailed_scores[key]
    }));

    // Total User Speaking Time is based on score approximation
    const userSpeakingTime = detailed_scores['Speaking Time'] || 60;
    const aiSpeakingTotal = ai_speaking_time || 180;

    const pieData = [
        { name: 'Your Speaking Time', value: userSpeakingTime },
        { name: 'AI Speaking Time', value: aiSpeakingTotal }
    ];

    const actualFeedback = structured_feedback || {
        strengths: ["Overall Participation"],
        improvements: [feedback || "Needs improvement in forming structured arguments"],
        suggestions: ["Communicate more clearly and confidently"]
    };

    return (
        <div style={{ padding: '60px 24px', maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '8px' }} className="grad-text">Discussion Analytics Dashboard</h1>
                <p style={{ color: 'var(--text-muted)' }}>Topic: {topicData?.topic}</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px', flexWrap: 'wrap', marginBottom: '24px' }}>
                {/* Leaderboard Panel */}
                <div className="card" style={{ padding: '32px', background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '16px' }}>
                    <h2 style={{ fontSize: '1.4rem', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        🏆 Final Leaderboard
                    </h2>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {leaderboard.map((player, index) => {
                            const isUser = player.participant === 'User';
                            return (
                                <div key={index} style={{
                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                    padding: '16px', background: isUser ? 'rgba(16, 185, 129, 0.1)' : 'var(--bg)',
                                    border: isUser ? '1px solid #10b981' : '1px solid var(--border)',
                                    borderRadius: '12px'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                        <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-muted)', width: '24px' }}>#{index + 1}</div>
                                        <div style={{ fontWeight: isUser ? 800 : 500, color: isUser ? '#10b981' : 'var(--text)' }}>
                                            {isUser ? 'You' : player.participant}
                                        </div>
                                    </div>
                                    <div style={{ fontSize: '1.2rem', fontWeight: 800 }}>{player.score}</div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Charts Panel */}
                <div className="card" style={{ padding: '32px', background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '16px' }}>
                    <h2 style={{ fontSize: '1.4rem', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        📊 Performance Metrics
                    </h2>

                    <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
                        {/* Bar Chart */}
                        <div style={{ flex: '1 1 300px', height: '250px' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={barData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                                    <XAxis type="number" domain={[0, 100]} hide />
                                    <YAxis dataKey="name" type="category" width={100} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
                                    <Tooltip contentStyle={{ backgroundColor: 'var(--bg)', border: '1px solid var(--border)' }} />
                                    <Bar dataKey="score" radius={[0, 4, 4, 0]}>
                                        {barData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Pie Chart */}
                        <div style={{ flex: '1 1 200px', height: '250px' }}>
                            <h4 style={{ textAlign: 'center', margin: '0 0 8px 0', fontSize: '1rem', color: 'var(--text-muted)' }}>Speaking Time Ratio</h4>
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        cx="50%"
                                        cy="45%"
                                        innerRadius={50}
                                        outerRadius={75}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {pieData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={index === 0 ? '#10b981' : '#6366f1'} />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={{ backgroundColor: 'var(--bg)', border: '1px solid var(--border)' }} />
                                    <Legend iconType="circle" />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', flexWrap: 'wrap' }}>
                {/* Engagement Line Chart */}
                {engagement_data && (
                    <div className="card" style={{ padding: '32px', background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '16px' }}>
                        <h2 style={{ fontSize: '1.4rem', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            📈 Relative Engagement Across Rounds
                        </h2>
                        <div style={{ height: '250px' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={engagement_data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                    <XAxis dataKey="round" tick={{ fill: 'var(--text-muted)' }} />
                                    <YAxis hide domain={[0, 100]} />
                                    <Tooltip contentStyle={{ backgroundColor: 'var(--bg)', border: '1px solid var(--border)' }} />
                                    <Legend />
                                    <Line type="monotone" dataKey="User" stroke="#10b981" strokeWidth={3} dot={{ r: 5 }} activeDot={{ r: 8 }} />
                                    <Line type="monotone" dataKey="AI_Average" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 4 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}

                {/* Feedback Panel */}
                <div className="card" style={{ padding: '32px', background: 'linear-gradient(135deg, rgba(99,102,241,0.05), rgba(139,92,246,0.05))', border: '1px solid rgba(99,102,241,0.2)', borderRadius: '16px' }}>
                    <h2 style={{ fontSize: '1.4rem', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        AI Feedback & Analysis
                    </h2>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <div>
                            <h4 style={{ color: '#10b981', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}><span style={{ fontSize: '1.2rem' }}>👍</span> Strengths</h4>
                            <ul style={{ paddingLeft: '20px', margin: 0, color: 'var(--text)' }}>
                                {actualFeedback.strengths.map((item, idx) => <li key={idx} style={{ marginBottom: '4px' }}>{item}</li>)}
                            </ul>
                        </div>

                        <div>
                            <h4 style={{ color: '#f59e0b', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}><span style={{ fontSize: '1.2rem' }}>🎯</span> Areas for Improvement</h4>
                            <ul style={{ paddingLeft: '20px', margin: 0, color: 'var(--text)' }}>
                                {actualFeedback.improvements.map((item, idx) => <li key={idx} style={{ marginBottom: '4px' }}>{item}</li>)}
                            </ul>
                        </div>

                        <div>
                            <h4 style={{ color: '#8b5cf6', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}><span style={{ fontSize: '1.2rem' }}>💡</span> Suggestions</h4>
                            <ul style={{ paddingLeft: '20px', margin: 0, color: 'var(--text)' }}>
                                {actualFeedback.suggestions.map((item, idx) => <li key={idx} style={{ marginBottom: '4px' }}>{item}</li>)}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>

            <div style={{ textAlign: 'center', marginTop: '40px' }}>
                <button className="btn btn-primary" onClick={() => navigate('/')} style={{ padding: '14px 32px', fontSize: '1.1rem' }}>
                    Return to Dashboard
                </button>
            </div>
        </div>
    );
}
