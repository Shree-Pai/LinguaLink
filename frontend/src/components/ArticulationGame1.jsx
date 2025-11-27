import React, { useState } from 'react';
import { apiPost } from '../api';
import AudioVisualizer from './AudioVisualizer';
import LevelSelector from './LevelSelector';

export default function ArticulationGame1({ assignmentId, config, onComplete }) {
    const [level, setLevel] = useState(1);
    const [maxUnlockedLevel, setMaxUnlockedLevel] = useState(1);
    const [listening, setListening] = useState(false);
    const [message, setMessage] = useState("Press Attack to fight the monster!");
    const [monsterHealth, setMonsterHealth] = useState(100);
    const [stream, setStream] = useState(null);
    const [shake, setShake] = useState(false);
    const [attackAnim, setAttackAnim] = useState(false);
    const [score, setScore] = useState(0);

    // Level-specific configurations
    const levelConfig = {
        1: { sound: 'R', damage: 25, monsterEmoji: '👾', description: 'Say words with "R"' },
        2: { sound: 'TH', damage: 20, monsterEmoji: '👹', description: 'Say words with "TH"' },
        3: { sound: 'STR', damage: 15, monsterEmoji: '🐉', description: 'Say words with "STR"' }
    };

    const currentConfig = levelConfig[level];

    async function startRecognition() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) return alert("Web Speech API not supported");

        try {
            const s = await navigator.mediaDevices.getUserMedia({ audio: true });
            setStream(s);
        } catch (err) {
            console.error("Microphone access denied:", err);
            return alert("Microphone access required for visualizer.");
        }

        const rec = new SpeechRecognition();
        rec.lang = 'en-US';
        rec.interimResults = false;
        rec.maxAlternatives = 1;

        rec.onstart = () => setListening(true);
        rec.onend = () => {
            setListening(false);
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
                setStream(null);
            }
        };

        rec.onresult = (e) => {
            const transcript = e.results[0][0].transcript;
            if (transcript.toLowerCase().includes(currentConfig.sound.toLowerCase())) {
                const damage = currentConfig.damage;
                setMonsterHealth(prev => Math.max(0, prev - damage));
                setScore(prev => prev + damage);
                setMessage(`⚔️ CRITICAL HIT! You said "${transcript}"! +${damage} damage!`);

                // Trigger animations
                setShake(true);
                setAttackAnim(true);
                setTimeout(() => {
                    setShake(false);
                    setAttackAnim(false);
                }, 500);

                // Check if monster defeated
                if (monsterHealth - damage <= 0) {
                    setTimeout(() => {
                        if (level === maxUnlockedLevel && level < 3) {
                            setMaxUnlockedLevel(prev => prev + 1);
                            alert(`🎉 Level ${level} Complete! Level ${level + 1} unlocked!`);
                        }
                    }, 1000);
                }

                const token = localStorage.getItem('token');
                apiPost('/award', {
                    stars: level,
                    game: '1',
                    details: { score: score + damage, level }
                }, token);
            } else {
                setMessage(`🛡️ Blocked! You said "${transcript}". Try again with "${currentConfig.sound}"!`);
            }
        };

        rec.start();
    }

    const resetMonster = () => {
        setMonsterHealth(100);
        setMessage("New Monster Appeared!");
    };

    const changeLevel = (newLevel) => {
        setLevel(newLevel);
        setMonsterHealth(100);
        setScore(0);
        setMessage(`Level ${newLevel}: ${levelConfig[newLevel].description}`);
    };

    return (
        <div style={{
            padding: '30px',
            textAlign: 'center',
            background: 'linear-gradient(135deg, #fff0f5 0%, #ffe4e1 100%)',
            borderRadius: '20px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
            position: 'relative',
            overflow: 'hidden',
            minHeight: '600px'
        }}>
            <h3 style={{ color: '#d63384', fontSize: '32px', marginBottom: '10px' }}>
                🦁 Phoneme Fighter
            </h3>
            <p style={{ color: '#666', marginBottom: '20px' }}>
                Score: <strong>{score}</strong>
            </p>

            <LevelSelector
                currentLevel={level}
                maxUnlockedLevel={maxUnlockedLevel}
                onSelectLevel={changeLevel}
            />

            <div style={{
                background: 'rgba(255,255,255,0.6)',
                padding: '15px',
                borderRadius: '12px',
                marginBottom: '20px',
                border: '2px dashed #d63384'
            }}>
                <p style={{ fontSize: '18px', color: '#555' }}>
                    {currentConfig.description}: <strong style={{ color: '#d63384', fontSize: '24px' }}>"{currentConfig.sound}"</strong>
                </p>
            </div>

            <div style={{ position: 'relative', height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{
                    fontSize: '120px',
                    transition: 'all 0.3s',
                    transform: shake ? 'translate(5px, 5px) rotate(5deg)' : 'none',
                    filter: monsterHealth === 0 ? 'grayscale(100%) blur(2px)' : 'none',
                    opacity: monsterHealth === 0 ? 0.5 : 1
                }}>
                    {monsterHealth > 0 ? currentConfig.monsterEmoji : '💀'}
                </div>
                {attackAnim && <div style={{ position: 'absolute', fontSize: '100px', animation: 'popIn 0.3s' }}>💥</div>}
            </div>

            <div style={{ width: '80%', margin: '0 auto', background: '#e9ecef', height: '30px', borderRadius: '15px', overflow: 'hidden', marginBottom: '20px', border: '3px solid #fff', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
                <div style={{
                    width: `${monsterHealth}%`,
                    background: monsterHealth > 50 ? '#28a745' : monsterHealth > 20 ? '#ffc107' : '#dc3545',
                    height: '100%',
                    transition: 'width 0.5s, background 0.5s',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontWeight: 'bold',
                    fontSize: '14px'
                }}>
                    {monsterHealth > 0 && `${monsterHealth}%`}
                </div>
            </div>

            <p style={{ fontSize: '18px', fontWeight: 'bold', minHeight: '30px', color: '#333', marginBottom: '20px' }}>
                {message}
            </p>

            {listening && (
                <div style={{ margin: '20px auto', width: '300px' }}>
                    <AudioVisualizer stream={stream} isListening={listening} />
                </div>
            )}

            <button
                onClick={startRecognition}
                disabled={listening || monsterHealth === 0}
                className="animate-pulse"
                style={{
                    padding: '18px 45px',
                    fontSize: '22px',
                    background: listening ? '#6c757d' : 'linear-gradient(45deg, #ff69b4, #ff1493)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '50px',
                    cursor: listening || monsterHealth === 0 ? 'default' : 'pointer',
                    boxShadow: '0 5px 15px rgba(255, 105, 180, 0.4)',
                    transform: 'scale(1)',
                    transition: 'transform 0.2s',
                    fontWeight: 'bold',
                    animationDuration: '2s'
                }}
                onMouseDown={e => !listening && (e.currentTarget.style.transform = 'scale(0.95)')}
                onMouseUp={e => !listening && (e.currentTarget.style.transform = 'scale(1)')}
            >
                {listening ? '👂 Listening...' : monsterHealth === 0 ? '🏆 Victory!' : '🎤 ATTACK!'}
            </button>

            {monsterHealth === 0 && (
                <button
                    onClick={resetMonster}
                    className="btn btn-success"
                    style={{
                        marginLeft: '15px',
                        padding: '18px 35px',
                        borderRadius: '50px',
                        fontSize: '18px',
                        fontWeight: 'bold',
                        boxShadow: '0 5px 15px rgba(40, 167, 69, 0.4)'
                    }}
                >
                    🔄 Fight Again
                </button>
            )}

            {onComplete && (
                <button
                    onClick={onComplete}
                    className="btn btn-secondary"
                    style={{ marginTop: '20px', marginLeft: '10px' }}
                >
                    ← Back to Dashboard
                </button>
            )}

            <style>{`
        @keyframes popIn {
          0% { transform: scale(0); opacity: 0; }
          50% { transform: scale(1.5); opacity: 1; }
          100% { transform: scale(1); opacity: 0; }
        }
      `}</style>
        </div>
    );
}
