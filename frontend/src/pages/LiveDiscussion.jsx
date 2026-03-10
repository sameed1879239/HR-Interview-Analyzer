import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { generateResponse, evaluateDiscussion } from '../services/gdService';

const AI_PARTICIPANTS = [
    { id: 'AI1', name: 'AI1 (Analyst)', role: 'Logical analyst', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Analyst&backgroundColor=c0aede' },
    { id: 'AI2', name: 'AI2 (Debater)', role: 'Aggressive debater', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Debater&backgroundColor=ffdfbf' },
    { id: 'AI3', name: 'AI3 (Thinker)', role: 'Neutral thinker', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Thinker&backgroundColor=d1d4f9' },
    { id: 'AI4', name: 'AI4 (Solver)', role: 'Creative problem solver', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Solver&backgroundColor=b6e3f4' }
];

export default function LiveDiscussion() {
    const location = useLocation();
    const navigate = useNavigate();
    const topicData = location.state?.topicData;

    const [round, setRound] = useState(1);
    const [currentSpeakerIndex, setCurrentSpeakerIndex] = useState(0); // 0=AI1, 1=AI2, 2=AI3, 3=AI4, 4=USER
    const [history, setHistory] = useState([]);
    const [isGenerating, setIsGenerating] = useState(false);

    const [userAvatar, setUserAvatar] = useState('https://api.dicebear.com/7.x/avataaars/svg?seed=Felix&backgroundColor=b2e8ca'); // Default user avatar

    // User Speech State
    const [isRecording, setIsRecording] = useState(false);
    const [userTranscript, setUserTranscript] = useState('');
    const [userSpeakingTime, setUserSpeakingTime] = useState(0);
    const recognitionRef = useRef(null);
    const startTimeRef = useRef(null);

    // TTS State
    const [voices, setVoices] = useState([]);
    const scrollRef = useRef(null);

    // Initialise Speech Recognition & Synthesis
    useEffect(() => {
        // Setup Speech Recognition
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            const recognition = new SpeechRecognition();
            recognition.continuous = true;
            recognition.interimResults = true;

            recognition.onresult = (event) => {
                let interimTranscript = '';
                let finalTranscript = '';
                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        finalTranscript += event.results[i][0].transcript;
                    } else {
                        interimTranscript += event.results[i][0].transcript;
                    }
                }
                setUserTranscript(prev => prev + finalTranscript);
            };
            recognitionRef.current = recognition;
        }

        // Setup Speech Synthesis Voices
        const loadVoices = () => {
            setVoices(window.speechSynthesis.getVoices());
        };
        loadVoices();
        if (speechSynthesis.onvoiceschanged !== undefined) {
            speechSynthesis.onvoiceschanged = loadVoices;
        }

        return () => {
            window.speechSynthesis.cancel(); // cleanup TTS on unmount
        };
    }, []);

    // Auto-scroll chat
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [history, isGenerating]);

    const speakMessage = (text, participantIndex) => {
        return new Promise((resolve) => {
            if (!window.speechSynthesis) {
                resolve();
                return;
            }

            // Cancel any ongoing speech
            window.speechSynthesis.cancel();

            const utterance = new SpeechSynthesisUtterance(text);

            // Assign different voices based on participant index if enough voices exist
            if (voices.length > 0) {
                const enVoices = voices.filter(v => v.lang.startsWith('en'));
                if (enVoices.length >= 4) {
                    const googleVoices = enVoices.filter(v => v.name.includes('Google'));
                    const targetVoices = googleVoices.length >= 4 ? googleVoices : enVoices;
                    utterance.voice = targetVoices[participantIndex % targetVoices.length];
                } else if (enVoices.length > 0) {
                    utterance.voice = enVoices[participantIndex % enVoices.length];
                }
            }

            // Adjust pitch/rate slightly for variety based on role, keep it slow and understandable
            if (participantIndex === 1) { // Debater (slightly higher pitch)
                utterance.rate = 0.9;
                utterance.pitch = 1.1;
            } else if (participantIndex === 0) { // Analyst (neutral, slower)
                utterance.rate = 0.85;
                utterance.pitch = 0.9;
            } else {
                utterance.rate = 0.85; // general slow speech
            }

            utterance.onend = () => {
                resolve();
            };

            utterance.onerror = (e) => {
                console.error("SpeechSynthesis error", e);
                resolve();
            };

            window.speechSynthesis.speak(utterance);

            // Fallback in case onend never fires (happens in some browsers with long text)
            // roughly calculate duration: ~15 chars per sec at 0.85 rate + buffer
            const estimatedDurationMs = (text.length / 15) * 1000 + 4000;
            setTimeout(() => {
                resolve();
            }, estimatedDurationMs);
        });
    };

    const handleAvatarUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setUserAvatar(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const endDiscussion = async () => {
        setIsGenerating(true);
        try {
            const evalData = await evaluateDiscussion({
                topic: topicData?.topic || "Discussion",
                history: history,
                user_duration_seconds: Math.round(userSpeakingTime)
            });
            navigate('/gd-scorecard', { state: { evalData, history, topicData } });
        } catch (err) {
            console.error(err);
            alert("Failed to evaluate discussion.");
            setIsGenerating(false);
        }
    };

    const processNextTurn = async () => {
        if (!topicData) return;

        // Conclusion Phase (After round 2)
        if (round > 2) {
            if (currentSpeakerIndex === 0) {
                // Moderator asks for conclusion
                const modMsg = 'The active discussion phase is complete. It is now time for the final conclusion. User, please summarize the final solution of this discussion.';
                setHistory(prev => [...prev, {
                    speaker: 'Moderator',
                    message: modMsg,
                    isSystem: true
                }]);
                await speakMessage(modMsg, 0); // Mod voice and wait
                setCurrentSpeakerIndex(4); // User's turn to conclude
            }
            return;
        }

        // If it's AI's turn
        if (currentSpeakerIndex < 4) {
            setIsGenerating(true);
            const ai = AI_PARTICIPANTS[currentSpeakerIndex];

            try {
                const res = await generateResponse({
                    topic: topicData.topic,
                    scenario: topicData.scenario,
                    history: history,
                    ai_role: ai.role,
                    ai_name: ai.id,
                    round_num: round
                });

                setHistory(prev => [...prev, { speaker: ai.id, name: ai.name, message: res.response }]);
                setIsGenerating(false); // Stop typing indicator while speaking

                // Speak the generated message and wait for it to finish gracefully
                await speakMessage(res.response, currentSpeakerIndex);

                setCurrentSpeakerIndex(prev => prev + 1);
            } catch (err) {
                console.error("AI Generation failed", err);
                const errorMsg = "(Failed to generate response due to error)";
                setHistory(prev => [...prev, { speaker: ai.id, name: ai.name, message: errorMsg }]);
                setCurrentSpeakerIndex(prev => prev + 1);
            } finally {
                setIsGenerating(false);
            }
        }
    };

    // Auto-trigger AI turns
    useEffect(() => {
        if (currentSpeakerIndex < 4 && !isGenerating && round <= 2) {
            processNextTurn();
        }
    }, [currentSpeakerIndex, round, isGenerating]);


    const toggleRecording = () => {
        if (!isRecording) {
            // Start recording
            setUserTranscript('');
            startTimeRef.current = Date.now();
            try {
                recognitionRef.current?.start();
            } catch (e) {
                console.error("Speech recognition error:", e);
                alert("Speech recognition is not supported or microphone access was denied.");
            }
            setIsRecording(true);
        } else {
            // Stop recording
            recognitionRef.current?.stop();
            const elapsed = (Date.now() - startTimeRef.current) / 1000;
            setUserSpeakingTime(prev => prev + elapsed);
            setIsRecording(false);
        }
    };

    const submitUserTurn = () => {
        if (!userTranscript.trim()) return;

        const newMsg = { speaker: 'User', name: 'You', message: userTranscript };
        setHistory(prev => [...prev, newMsg]);
        setUserTranscript('');

        if (round === 3) {
            // Finished conclusion
            endDiscussion();
        } else {
            // Finish normal round
            setRound(prev => prev + 1);
            setCurrentSpeakerIndex(0);
        }
    };

    const getAvatarForMessage = (msg) => {
        if (msg.speaker === 'User') return userAvatar;
        if (msg.isSystem) return 'https://api.dicebear.com/7.x/bottts/svg?seed=Moderator';
        const ai = AI_PARTICIPANTS.find(p => p.id === msg.speaker);
        return ai ? ai.avatar : userAvatar;
    };

    if (!topicData) return <div style={{ padding: '40px', textAlign: 'center' }}>No topic active. <button onClick={() => navigate('/group-discussion')}>Go back</button></div>;

    const isUserTurn = currentSpeakerIndex === 4;

    return (
        <div style={{ padding: '40px 24px', maxWidth: '1000px', margin: '0 auto', display: 'flex', flexDirection: 'column', height: '90vh' }}>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '1.5rem' }}>💬</span> {topicData.topic}
                </h2>
                <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                    <label style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', color: 'var(--text-soft)' }}>
                        <span>Update Avatar</span>
                        <input type="file" accept="image/*" onChange={handleAvatarUpload} style={{ display: 'none' }} />
                        <img src={userAvatar} alt="Your Avatar" style={{ width: '40px', height: '40px', borderRadius: '50%', border: '2px solid var(--border)', objectFit: 'cover' }} />
                    </label>
                    <div style={{ background: 'var(--bg2)', padding: '6px 16px', borderRadius: '20px', fontWeight: 600, border: '1px solid var(--border)' }}>
                        {round <= 2 ? `Round ${round} of 2` : 'Final Conclusion'}
                    </div>
                </div>
            </div>

            {/* Main Chat Panel */}
            <div
                ref={scrollRef}
                className="card"
                style={{
                    flex: 1,
                    overflowY: 'auto',
                    padding: '32px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '24px',
                    background: 'var(--bg2)',
                    scrollBehavior: 'smooth',
                    border: '1px solid var(--border)',
                    boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.05)'
                }}
            >
                {/* Topic Image Header inside chat */}
                {topicData.image && round === 1 && history.length === 0 && (
                    <div style={{ width: '100%', height: '250px', borderRadius: '12px', overflow: 'hidden', marginBottom: '16px' }}>
                        <img src={topicData.image} alt="Discussion Topic" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                )}

                {history.map((msg, i) => {
                    const isUser = msg.speaker === 'User';
                    const isSystem = msg.isSystem;

                    return (
                        <div key={i} style={{
                            display: 'flex',
                            flexDirection: isUser ? 'row-reverse' : 'row',
                            alignItems: 'flex-start',
                            gap: '16px',
                            maxWidth: isSystem ? '100%' : '85%',
                            alignSelf: isSystem ? 'center' : (isUser ? 'flex-end' : 'flex-start')
                        }}>
                            {!isSystem && (
                                <img
                                    src={getAvatarForMessage(msg)}
                                    alt={msg.name}
                                    style={{
                                        width: '48px', height: '48px', borderRadius: '50%',
                                        border: `2px solid ${isUser ? '#8b5cf6' : 'var(--border)'}`,
                                        background: 'var(--bg)', objectFit: 'cover', flexShrink: 0
                                    }}
                                />
                            )}

                            <div style={{
                                background: isUser ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : (isSystem ? 'rgba(16, 185, 129, 0.1)' : 'var(--bg)'),
                                color: isUser ? '#fff' : (isSystem ? '#10b981' : 'var(--text)'),
                                padding: '16px 20px',
                                borderRadius: isSystem ? '16px' : (isUser ? '16px 0 16px 16px' : '0 16px 16px 16px'),
                                border: (isUser || isSystem) ? 'none' : '1px solid var(--border)',
                                boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
                                textAlign: isSystem ? 'center' : 'left',
                                width: isSystem ? '100%' : 'auto'
                            }}>
                                {!isSystem && (
                                    <div style={{ fontSize: '0.85rem', fontWeight: 700, opacity: isUser ? 0.9 : 0.6, marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        {msg.name}
                                        {isUser && <span style={{ padding: '2px 8px', background: 'rgba(255,255,255,0.2)', borderRadius: '10px', fontSize: '0.7rem' }}>You</span>}
                                    </div>
                                )}
                                <div style={{ lineHeight: 1.6, fontSize: '1.05rem' }}>{msg.message}</div>
                            </div>
                        </div>
                    );
                })}

                {isGenerating && (
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', alignSelf: 'flex-start' }}>
                        <img
                            src={getAvatarForMessage({ speaker: AI_PARTICIPANTS[currentSpeakerIndex]?.id })}
                            alt="Thinking"
                            style={{ width: '48px', height: '48px', borderRadius: '50%', border: '2px solid var(--border)', background: 'var(--bg)', opacity: 0.5 }}
                        />
                        <div style={{ background: 'var(--bg)', padding: '16px 20px', borderRadius: '0 16px 16px 16px', border: '1px solid var(--border)' }}>
                            <div className="typing-indicator" style={{ display: 'flex', gap: '4px', alignItems: 'center', height: '24px' }}>
                                <span style={{ width: '8px', height: '8px', background: 'var(--border)', borderRadius: '50%', animation: 'bounce 1.4s infinite ease-in-out both' }}></span>
                                <span style={{ width: '8px', height: '8px', background: 'var(--border)', borderRadius: '50%', animation: 'bounce 1.4s infinite ease-in-out both', animationDelay: '0.2s' }}></span>
                                <span style={{ width: '8px', height: '8px', background: 'var(--border)', borderRadius: '50%', animation: 'bounce 1.4s infinite ease-in-out both', animationDelay: '0.4s' }}></span>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Controls */}
            <div className="card" style={{ marginTop: '24px', padding: '24px', borderTop: isUserTurn ? '4px solid #10b981' : '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: isUserTurn ? '16px' : '0' }}>
                    <div style={{ fontWeight: 700, fontSize: '1.1rem', color: isUserTurn ? '#10b981' : 'var(--text-soft)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {isUserTurn ? <><span style={{ animation: 'pulse 2s infinite' }}>🔴</span> Your Turn to Speak!</> : '⏳ Listening to other participants...'}
                    </div>
                    {isRecording && <div style={{ color: '#ef4444', fontWeight: 600, animation: 'pulse 1.5s infinite' }}>Recording...</div>}
                </div>

                {isUserTurn && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <textarea
                            value={userTranscript}
                            onChange={(e) => setUserTranscript(e.target.value)}
                            placeholder="Click 'Start Recording' and speak your points clearly. Your speech will be transcribed here..."
                            rows={4}
                            style={{
                                width: '100%', background: 'var(--bg)', border: '1px solid var(--border)',
                                borderRadius: '12px', padding: '16px', color: 'var(--text)', resize: 'vertical',
                                fontSize: '1.05rem', lineHeight: 1.5
                            }}
                        />
                        <div style={{ display: 'flex', gap: '16px' }}>
                            <button
                                onClick={toggleRecording}
                                className={`btn ${isRecording ? 'btn-red' : 'btn-outline'}`}
                                style={{
                                    flex: 1, display: 'flex', gap: '8px', justifyContent: 'center', padding: '16px', fontSize: '1.1rem',
                                    background: isRecording ? 'rgba(239, 68, 68, 0.1)' : 'var(--bg)',
                                    color: isRecording ? '#ef4444' : 'inherit',
                                    border: isRecording ? '2px solid #ef4444' : '2px solid var(--border)'
                                }}
                            >
                                {isRecording ? '🛑 Stop Recording' : '🎤 Start Recording'}
                            </button>
                            <button
                                onClick={submitUserTurn}
                                className="btn btn-primary"
                                disabled={!userTranscript.trim() || isRecording}
                                style={{
                                    flex: 1, padding: '16px', fontSize: '1.1rem',
                                    background: (!userTranscript.trim() || isRecording) ? 'var(--border)' : 'linear-gradient(135deg, #10b981, #059669)',
                                    opacity: (!userTranscript.trim() || isRecording) ? 0.7 : 1,
                                    transform: 'none'
                                }}
                            >
                                Send Message ➡️
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <style>{`
                @keyframes bounce {
                    0%, 80%, 100% { transform: scale(0); }
                    40% { transform: scale(1); }
                }
                @keyframes pulse {
                    0% { opacity: 1; }
                    50% { opacity: 0.5; }
                    100% { opacity: 1; }
                }
            `}</style>
        </div>
    );
}
