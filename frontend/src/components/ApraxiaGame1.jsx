import React, { useState } from 'react';
import { apiPost } from '../api';
import LevelSelector from './LevelSelector';

export default function ApraxiaGame1({ assignmentId, config, onComplete }) {
    const [level, setLevel] = useState(1);
    const [maxUnlockedLevel, setMaxUnlockedLevel] = useState(1);
    const [score, setScore] = useState(0);
    const [currentWordIndex, setCurrentWordIndex] = useState(0);

    // Level-specific syllable words
    const levelWords = {
        1: [ // 1-syllable
            { word: 'CAT', syllables: ['CAT'], emoji: '🐱', breakdown: 'CAT' },
            { word: 'DOG', syllables: ['DOG'], emoji: '🐕', breakdown: 'DOG' },
            { word: 'SUN', syllables: ['SUN'], emoji: '☀️', breakdown: 'SUN' },
            { word: 'BOOK', syllables: ['BOOK'], emoji: '📚', breakdown: 'BOOK' }
        ],
        2: [ // 2-syllable
            { word: 'HAPPY', syllables: ['HAP', 'PY'], emoji: '😊', breakdown: 'HAP-PY' },
            { word: 'WATER', syllables: ['WA', 'TER'], emoji: '💧', breakdown: 'WA-TER' },
            { word: 'APPLE', syllables: ['AP', 'PLE'], emoji: '🍎', breakdown: 'AP-PLE' },
            { word: 'TIGER', syllables: ['TI', 'GER'], emoji: '🐯', breakdown: 'TI-GER' }
        ],
        3: [ // 3-syllable
            { word: 'ELEPHANT', syllables: ['EL', 'E', 'PHANT'], emoji: '🐘', breakdown: 'EL-E-PHANT' },
            { word: 'BEAUTIFUL', syllables: ['BEAU', 'TI', 'FUL'], emoji: '🌸', breakdown: 'BEAU-TI-FUL' },
            { word: 'BUTTERFLY', syllables: ['BUT', 'TER', 'FLY'], emoji: '🦋', breakdown: 'BUT-TER-FLY' },
            { word: 'DINOSAUR', syllables: ['DI', 'NO', 'SAUR'], emoji: '🦕', breakdown: 'DI-NO-SAUR' }
        ]
    };

    const currentWords = levelWords[level];
    const currentWord = currentWords[currentWordIndex];
    const [activeSyllable, setActiveSyllable] = useState(0);

    const playSyllable = (index) => {
        setActiveSyllable(index);
        const syllable = currentWord.syllables[index];
        const msg = new SpeechSynthesisUtterance(syllable);
        msg.rate = 0.7;
        msg.onend = () => setActiveSyllable(-1);
        window.speechSynthesis.speak(msg);
    };

    const playFullWord = () => {
        const msg = new SpeechSynthesisUtterance(currentWord.word);
        msg.rate = 0.8;
        window.speechSynthesis.speak(msg);
    };

    const completeWord = () => {
        setScore(prev => prev + 10);
        alert(`✅ Great! You practiced "${currentWord.word}"!`);

        if (currentWordIndex < currentWords.length - 1) {
            setCurrentWordIndex(prev => prev + 1);
        } else {
            if (level === maxUnlockedLevel && level < 3) {
                setMaxUnlockedLevel(prev => prev + 1);
                alert(`🎉 Level ${level} Complete! Level ${level + 1} unlocked!`);
            }
            setCurrentWordIndex(0);
        }

        const token = localStorage.getItem('token');
        apiPost('/award', {
            stars: level,
            game: '7',
            details: { score: score + 10, level }
        }, token);
    };

    const resetGame = () => {
        setScore(0);
        setCurrentWordIndex(0);
        setActiveSyllable(-1);
    };

    return (
        <div style={{
            padding: '30px',
            textAlign: 'center',
            background: 'linear-gradient(135deg, #fce4ec 0%, #f8bbd0 100%)',
            borderRadius: '20px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
            minHeight: '550px'
        }}>
            <h3 style={{ color: '#c2185b', fontSize: '32px', marginBottom: '10px' }}>
                🏄‍♂️ Syllable Surfer
            </h3>
            <p style={{ color: '#666', marginBottom: '20px' }}>
                Score: <strong>{score}</strong> | Word: {currentWordIndex + 1}/{currentWords.length}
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
                padding: '30px',
                borderRadius: '20px',
                marginBottom: '25px',
                border: '3px solid #c2185b'
            }}>
                <div style={{ fontSize: '80px', marginBottom: '15px' }}>
                    {currentWord.emoji}
                </div>
                <h2 style={{ color: '#c2185b', fontSize: '36px', marginBottom: '20px' }}>
                    {currentWord.word}
                </h2>
                <p style={{ fontSize: '20px', color: '#999', fontStyle: 'italic', marginBottom: '25px' }}>
                    {currentWord.breakdown}
                </p>

                <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '20px' }}>
                    {currentWord.syllables.map((syllable, idx) => (
                        <button
                            key={idx}
                            onClick={() => playSyllable(idx)}
                            className="animate-slide-up"
                            style={{
                                fontSize: '24px',
                                padding: '20px 30px',
                                cursor: 'pointer',
                                background: activeSyllable === idx ? '#c2185b' : 'white',
                                color: activeSyllable === idx ? 'white' : '#c2185b',
                                border: `3px solid #c2185b`,
                                borderRadius: '15px',
                                boxShadow: '0 6px 12px rgba(0,0,0,0.1)',
                                transition: 'all 0.3s',
                                transform: activeSyllable === idx ? 'scale(1.15)' : 'scale(1)',
                                fontWeight: 'bold',
                                minWidth: '100px',
                                animationDelay: `${idx * 0.1}s`
                            }}
                        >
                            {syllable}
                        </button>
                    ))}
                </div>

                <button
                    onClick={playFullWord}
                    className="btn btn-secondary"
                    style={{
                        fontSize: '18px',
                        padding: '12px 25px',
                        borderRadius: '20px'
                    }}
                >
                    🔊 Hear Full Word
                </button>
            </div>

            <button
                onClick={completeWord}
                className="btn btn-primary animate-pulse"
                style={{
                    fontSize: '22px',
                    padding: '18px 40px',
                    borderRadius: '30px',
                    animationDuration: '2s'
                }}
            >
                ✓ I Practiced This Word
            </button>

            {onComplete && (
                <button
                    onClick={onComplete}
                    className="btn btn-secondary"
                    style={{ marginTop: '30px', marginLeft: '10px' }}
                >
                    ← Back to Dashboard
                </button>
            )}
        </div>
    );
}
