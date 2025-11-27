import React, { useState } from 'react';
import { apiPost } from '../api';
import LevelSelector from './LevelSelector';

export default function StutteringGame1({ assignmentId, config, onComplete }) {
    const [level, setLevel] = useState(1);
    const [maxUnlockedLevel, setMaxUnlockedLevel] = useState(1);
    const [score, setScore] = useState(0);
    const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
    const [isReading, setIsReading] = useState(false);

    // Level-specific sentences with increasing complexity
    const levelSentences = {
        1: [
            { text: 'I like cats.', emoji: '🐱', words: 3 },
            { text: 'The sun is bright.', emoji: '☀️', words: 4 },
            { text: 'I can run fast.', emoji: '🏃', words: 4 }
        ],
        2: [
            { text: 'My favorite color is blue.', emoji: '🎨', words: 5 },
            { text: 'I enjoy reading books every day.', emoji: '📚', words: 6 },
            { text: 'The rainbow appears after the rain.', emoji: '🌈', words: 6 }
        ],
        3: [
            { text: 'I practice speaking slowly and clearly every morning.', emoji: '🗣️', words: 8 },
            { text: 'Breathing deeply helps me speak more fluently.', emoji: '🧘', words: 8 },
            { text: 'Taking my time makes communication easier and better.', emoji: '💬', words: 9 }
        ]
    };

    const currentSentences = levelSentences[level];
    const currentSentence = currentSentences[currentSentenceIndex];

    const readSentence = () => {
        setIsReading(true);
        const msg = new SpeechSynthesisUtterance(currentSentence.text);
        msg.rate = 0.8; // Slower for practice
        msg.onend = () => setIsReading(false);
        window.speechSynthesis.speak(msg);
    };

    const completeSentence = () => {
        setScore(prev => prev + 10);
        alert(`✅ Great job! You practiced: "${currentSentence.text}"`);

        // Move to next sentence or complete level
        if (currentSentenceIndex < currentSentences.length - 1) {
            setCurrentSentenceIndex(prev => prev + 1);
        } else {
            if (level === maxUnlockedLevel && level < 3) {
                setMaxUnlockedLevel(prev => prev + 1);
                alert(`🎉 Level ${level} Complete! Level ${level + 1} unlocked!`);
            }
            setCurrentSentenceIndex(0);
        }

        const token = localStorage.getItem('token');
        apiPost('/award', {
            stars: level,
            game: '3',
            details: { score: score + 10, level }
        }, token);
    };

    const resetGame = () => {
        setScore(0);
        setCurrentSentenceIndex(0);
    };

    return (
        <div style={{
            padding: '30px',
            textAlign: 'center',
            background: 'linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%)',
            borderRadius: '20px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
            minHeight: '550px'
        }}>
            <h3 style={{ color: '#2e7d32', fontSize: '32px', marginBottom: '10px' }}>
                🌊 Fluency Flow
            </h3>
            <p style={{ color: '#666', marginBottom: '20px' }}>
                Score: <strong>{score}</strong> | Sentence: {currentSentenceIndex + 1}/{currentSentences.length}
            </p>

            <LevelSelector
                currentLevel={level}
                maxUnlockedLevel={maxUnlockedLevel}
                onSelectLevel={(newLevel) => {
                    setLevel(newLevel);
                    resetGame();
                }}
            />

            <div style={{
                background: 'rgba(255,255,255,0.9)',
                padding: '40px',
                borderRadius: '20px',
                marginBottom: '25px',
                border: '3px solid #2e7d32',
                minHeight: '200px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <div style={{ fontSize: '60px', marginBottom: '20px' }}>
                    {currentSentence.emoji}
                </div>
                <p style={{
                    fontSize: '28px',
                    color: '#2e7d32',
                    fontWeight: 'bold',
                    lineHeight: '1.6',
                    marginBottom: '15px'
                }}>
                    "{currentSentence.text}"
                </p>
                <p style={{ fontSize: '14px', color: '#999', fontStyle: 'italic' }}>
                    {currentSentence.words} words - Take your time
                </p>
            </div>

            <div style={{
                background: 'rgba(46, 125, 50, 0.1)',
                padding: '20px',
                borderRadius: '15px',
                marginBottom: '25px'
            }}>
                <p style={{ fontSize: '16px', color: '#555', marginBottom: '10px' }}>
                    💡 <strong>Tips:</strong>
                </p>
                <ul style={{ textAlign: 'left', display: 'inline-block', color: '#666' }}>
                    <li>Take a deep breath before starting</li>
                    <li>Speak slowly and clearly</li>
                    <li>Pause between words if needed</li>
                </ul>
            </div>

            <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button
                    onClick={readSentence}
                    disabled={isReading}
                    className="btn btn-secondary animate-pulse"
                    style={{
                        fontSize: '20px',
                        padding: '15px 30px',
                        borderRadius: '25px',
                        animationDuration: '2s'
                    }}
                >
                    {isReading ? '🔊 Playing...' : '🔊 Hear Sentence'}
                </button>

                <button
                    onClick={completeSentence}
                    className="btn btn-primary"
                    style={{
                        fontSize: '20px',
                        padding: '15px 30px',
                        borderRadius: '25px'
                    }}
                >
                    ✓ I Practiced This
                </button>
            </div>

            {onComplete && (
                <button
                    onClick={onComplete}
                    className="btn btn-secondary"
                    style={{ marginTop: '30px' }}
                >
                    ← Back to Dashboard
                </button>
            )}
        </div>
    );
}
