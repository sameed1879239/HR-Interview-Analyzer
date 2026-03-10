import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { generateTopic } from '../services/gdService';

export default function GroupDiscussionTopic() {
    const [topicData, setTopicData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const fetchTopic = async () => {
            try {
                const data = await generateTopic();
                setTopicData(data);
            } catch (err) {
                setError('Failed to generate topic. Please ensure the backend is running and models are loaded.');
            } finally {
                setLoading(false);
            }
        };
        fetchTopic();
    }, []);

    const handleStart = () => {
        navigate('/gd-live', { state: { topicData } });
    };

    if (loading) {
        return (
            <div className="center-loader" style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <div className="spinner" style={{ width: '40px', height: '40px', border: '4px solid rgba(99,102,241,0.25)', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                <h3 style={{ marginTop: '20px', color: 'var(--text)' }}>Generating Topic & AI Image...</h3>
                <p style={{ color: 'var(--text-muted)' }}>This may take a moment</p>
            </div>
        );
    }

    if (error) {
        return (
            <div style={{ padding: '60px 24px', textAlign: 'center' }}>
                <h3 style={{ color: '#ef4444' }}>{error}</h3>
                <button className="btn btn-outline" onClick={() => navigate('/')} style={{ marginTop: '20px' }}>Go Back</button>
            </div>
        );
    }

    return (
        <div style={{ padding: '60px 24px', maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '16px' }} className="grad-text">Group Discussion Practice</h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Your topic has been generated. Read the scenario carefully before starting.</p>
            </div>

            <div className="card" style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                {topicData?.image && (
                    <div style={{ width: '100%', height: '400px', borderRadius: '12px', overflow: 'hidden', backgroundColor: 'var(--bg2)', border: '1px solid var(--border)' }}>
                        <img src={topicData.image} alt="Discussion Topic Illustration" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                )}

                <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '12px', color: 'var(--text)' }}>Topic: {topicData?.topic}</h2>
                    <div style={{ background: 'var(--bg2)', padding: '20px', borderRadius: '8px', borderLeft: '4px solid #6366f1' }}>
                        <h4 style={{ margin: '0 0 8px 0', color: '#a78bfa' }}>Scenario</h4>
                        <p style={{ margin: 0, color: 'var(--text-soft)', lineHeight: 1.6 }}>{topicData?.scenario}</p>
                    </div>
                </div>

                <div style={{ marginTop: '16px', borderTop: '1px solid var(--border)', paddingTop: '24px' }}>
                    <h4 style={{ marginBottom: '16px' }}>Participants (5 Limit)</h4>
                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                        {['You', 'AI1 (Logical Analyst)', 'AI2 (Aggressive Debater)', 'AI3 (Neutral Thinker)', 'AI4 (Creative Solver)'].map((p, i) => (
                            <span key={i} style={{ padding: '6px 14px', background: i === 0 ? 'rgba(16, 185, 129, 0.15)' : 'var(--bg2)', color: i === 0 ? '#10b981' : 'var(--text-muted)', borderRadius: '20px', fontSize: '0.85rem', border: `1px solid ${i === 0 ? '#10b981' : 'var(--border)'}` }}>
                                {p}
                            </span>
                        ))}
                    </div>
                </div>

                <button className="btn btn-primary" onClick={handleStart} style={{ marginTop: '20px', padding: '16px', fontSize: '1.1rem', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                    Start Live Discussion
                </button>
            </div>
        </div>
    );
}
