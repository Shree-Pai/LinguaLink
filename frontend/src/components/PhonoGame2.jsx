import React, { useState } from 'react';
import { apiPost } from '../api';
import LevelSelector from './LevelSelector';
import ThemeSelector from './ThemeSelector';

export default function PhonoGame2({ assignmentId, config, onComplete }) {
    const [level, setLevel] = useState(1);
    const [maxUnlockedLevel, setMaxUnlockedLevel] = useState(1);
    const [theme, setTheme] = useState('animals');
    const [selected, setSelected] = useState(null);
    const [score, setScore] = useState(0);
    const [attempts, setAttempts] = useState(0);

    // Theme-based word pairs for each level
    const wordPairs = {
        animals: {
            1: [{ w1: 'Cat', w2: 'Bat', correct: 'Cat', sound: 'C', emoji1: '🐱', emoji2: '🦇' }],
            2: [{ w1: 'Bear', w2: 'Pear', correct: 'Bear', sound: 'B', emoji1: '🐻', emoji2: '🍐' }],
            3: [{ w1: 'Fox', w2: 'Box', correct: 'Fox', sound: 'F', emoji1: '🦊', emoji2: '📦' }]
        },
        food: {
            1: [{ w1: 'Tea', w2: 'Pea', correct: 'Tea', sound: 'T', emoji1: '🍵', emoji2: '🫛' }],
            2: [{ w1: 'Cake', w2: 'Lake', correct: 'Cake', sound: 'C', emoji1: '🍰', emoji2: '🏞️' }],
            3: [{ w1: 'Bread', w2: 'Thread', correct: 'Bread', sound: 'B', emoji1: '🍞', emoji2: '🧵' }]
        },
        objects: {
            1: [{ w1: 'Key', w2: 'Tea', correct: 'Key', sound: 'K', emoji1: '🔑', emoji2: '🍵' }],
            2: [{ w1: 'Ship', w2: 'Chip', correct: 'Ship', sound: 'SH', emoji1: '🚢', emoji2: '🍟' }],
            3: [{ w1: 'Crown', w2: 'Clown', correct: 'Crown', sound: 'CR', emoji1: '👑', emoji2: '🤡' }]
        },
        nature: {
            1: [{ w1: 'Sun', w2: 'Run', correct: 'Sun', sound: 'S', emoji1: '☀️', emoji2: '🏃' }],
            2: [{ w1: 'Tree', w2: 'Free', correct: 'Tree', sound: 'TR', emoji1: '🌳', emoji2: '🆓' }],
            3: [{ w1: 'Cloud', w2: 'Crowd', correct: 'Cloud', sound: 'CL', emoji1: '☁️', emoji2: '👥' }]
        }
    };

    const currentPair = wordPairs[theme][level][0];

    const check = (word) => {
        setSelected(word);
        setAttempts(prev => prev + 1);

        // Speak the word
        const msg = new SpeechSynthesisUtterance(word);
        window.speechSynthesis.speak(msg);

        if (word === currentPair.correct) {
            setTimeout(() => {
                setScore(prev => prev + 10);
                alert(`✅ Excellent! "${word}" starts with "${currentPair.sound}"`);

                // Unlock next level if this is first completion
                if (level === maxUnlockedLevel && level < 3) {
                    setMaxUnlockedLevel(prev => prev + 1);
                }

                setSelected(null);

                // Award stars
                const token = localStorage.getItem('token');
                apiPost('/award', {
                    stars: level,
                    game: '6',
                    details: { score: score + 10, level, theme }
                }, token);
            }, 500);
        } else {
            setTimeout(() => {
                alert(`❌ That's "${word}" which starts with a different sound. Try again!`);
                setSelected(null);
            }, 500);
        }
    };

    const resetGame = () => {
        setScore(0);
        setAttempts(0);
        setSelected(null);
    };

    return (
        <div style={{
            padding: '30px',
            textAlign: 'center',
            background: 'linear-gradient(135deg, #f5f5dc 0%, #fff8dc 100%)',
            borderRadius: '20px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
            minHeight: '500px'
        }}>
            <h3 style={{ color: '#8b4513', fontSize: '32px', marginBottom: '10px' }}>
                🃏 Minimal Pairs
            </h3>
            <p style={{ color: '#666', marginBottom: '20px' }}>
                Score: <strong>{score}</strong> | Attempts: {attempts}
            </p>

            <LevelSelector
                currentLevel={level}
                maxUnlockedLevel={maxUnlockedLevel}
                onSelectLevel={(newLevel) => {
                    setLevel(newLevel);
                    resetGame();
                }}
            />

            <ThemeSelector
                selectedTheme={theme}
                onSelectTheme={(newTheme) => {
                    setTheme(newTheme);
                    resetGame();
                }}
            />

            <div style={{
                background: 'rgba(255,255,255,0.6)',
                padding: '20px',
                borderRadius: '15px',
                marginBottom: '20px',
                border: '2px dashed #8b4513'
            }}>
                <p style={{ fontSize: '18px', color: '#555', marginBottom: '10px' }}>
                    Tap the card that starts with <strong style={{ color: '#8b4513', fontSize: '24px' }}>"{currentPair.sound}"</strong>
                </p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '30px', margin: '40px 0' }}>
                <button
                    onClick={() => check(currentPair.w1)}
                    className="animate-slide-up"
                    style={{
                        fontSize: '24px',
                        padding: '40px 30px',
                        cursor: 'pointer',
                        background: selected === currentPair.w1 ? '#fff' : 'white',
                        border: selected === currentPair.w1 ? '4px solid #28a745' : '3px solid #ddd',
                        borderRadius: '20px',
                        boxShadow: '0 10px 20px rgba(0,0,0,0.1)',
                        transition: 'all 0.3s',
                        transform: selected === currentPair.w1 ? 'scale(1.1) rotate(-2deg)' : 'scale(1)',
                        minWidth: '180px',
                        animationDelay: '0.1s'
                    }}
                >
                    <div style={{ fontSize: '48px', marginBottom: '10px' }}>{currentPair.emoji1}</div>
                    <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#333' }}>{currentPair.w1}</div>
                </button>

                <button
                    onClick={() => check(currentPair.w2)}
                    className="animate-slide-up"
                    style={{
                        fontSize: '24px',
                        padding: '40px 30px',
                        cursor: 'pointer',
                        background: selected === currentPair.w2 ? '#fff' : 'white',
                        border: selected === currentPair.w2 ? '4px solid #dc3545' : '3px solid #ddd',
                        borderRadius: '20px',
                        boxShadow: '0 10px 20px rgba(0,0,0,0.1)',
                        transition: 'all 0.3s',
                        transform: selected === currentPair.w2 ? 'scale(1.1) rotate(2deg)' : 'scale(1)',
                        minWidth: '180px',
                        animationDelay: '0.2s'
                    }}
                >
                    <div style={{ fontSize: '48px', marginBottom: '10px' }}>{currentPair.emoji2}</div>
                    <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#333' }}>{currentPair.w2}</div>
                </button>
            </div>

            {onComplete && (
                <button
                    onClick={onComplete}
                    className="btn btn-secondary"
                    style={{ marginTop: '20px' }}
                >
                    ← Back to Dashboard
                </button>
            )}
        </div>
    );
}
