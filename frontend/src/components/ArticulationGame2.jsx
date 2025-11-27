import React, { useState } from 'react';
import { apiPost } from '../api';
import LevelSelector from './LevelSelector';
import ThemeSelector from './ThemeSelector';

export default function ArticulationGame2({ assignmentId, config, onComplete }) {
    const [level, setLevel] = useState(1);
    const [maxUnlockedLevel, setMaxUnlockedLevel] = useState(1);
    const [theme, setTheme] = useState('animals');
    const [selected, setSelected] = useState(null);
    const [score, setScore] = useState(0);

    // Theme-based sound matching for each level
    const soundPairs = {
        animals: {
            1: [
                { word: 'Dog', sound: 'D', emoji: '🐕', options: ['D', 'B', 'G'] },
                { word: 'Cat', sound: 'C', emoji: '🐱', options: ['C', 'K', 'T'] }
            ],
            2: [
                { word: 'Fish', sound: 'F', emoji: '🐟', options: ['F', 'V', 'TH'] },
                { word: 'Bird', sound: 'B', emoji: '🐦', options: ['B', 'P', 'D'] }
            ],
            3: [
                { word: 'Elephant', sound: 'E', emoji: '🐘', options: ['E', 'A', 'I'] },
                { word: 'Zebra', sound: 'Z', emoji: '🦓', options: ['Z', 'S', 'TH'] }
            ]
        },
        food: {
            1: [
                { word: 'Pizza', sound: 'P', emoji: '🍕', options: ['P', 'B', 'F'] },
                { word: 'Taco', sound: 'T', emoji: '🌮', options: ['T', 'D', 'K'] }
            ],
            2: [
                { word: 'Cheese', sound: 'CH', emoji: '🧀', options: ['CH', 'SH', 'J'] },
                { word: 'Soup', sound: 'S', emoji: '🍲', options: ['S', 'Z', 'TH'] }
            ],
            3: [
                { word: 'Strawberry', sound: 'STR', emoji: '🍓', options: ['STR', 'ST', 'TR'] },
                { word: 'Grape', sound: 'GR', emoji: '🍇', options: ['GR', 'G', 'R'] }
            ]
        },
        objects: {
            1: [
                { word: 'Ball', sound: 'B', emoji: '⚽', options: ['B', 'P', 'D'] },
                { word: 'Car', sound: 'C', emoji: '🚗', options: ['C', 'K', 'G'] }
            ],
            2: [
                { word: 'Phone', sound: 'F', emoji: '📱', options: ['F', 'PH', 'V'] },
                { word: 'Watch', sound: 'W', emoji: '⌚', options: ['W', 'V', 'WH'] }
            ],
            3: [
                { word: 'Throne', sound: 'THR', emoji: '👑', options: ['THR', 'TH', 'TR'] },
                { word: 'Spring', sound: 'SPR', emoji: '🌸', options: ['SPR', 'SP', 'PR'] }
            ]
        },
        nature: {
            1: [
                { word: 'Sun', sound: 'S', emoji: '☀️', options: ['S', 'Z', 'TH'] },
                { word: 'Moon', sound: 'M', emoji: '🌙', options: ['M', 'N', 'L'] }
            ],
            2: [
                { word: 'Thunder', sound: 'TH', emoji: '⛈️', options: ['TH', 'T', 'D'] },
                { word: 'Rainbow', sound: 'R', emoji: '🌈', options: ['R', 'L', 'W'] }
            ],
            3: [
                { word: 'Stream', sound: 'STR', emoji: '🏞️', options: ['STR', 'ST', 'TR'] },
                { word: 'Cloud', sound: 'CL', emoji: '☁️', options: ['CL', 'C', 'L'] }
            ]
        }
    };

    const currentPairs = soundPairs[theme][level];
    const [currentIndex, setCurrentIndex] = useState(0);
    const currentItem = currentPairs[currentIndex];

    const checkAnswer = (selectedSound) => {
        setSelected(selectedSound);

        // Speak the word
        const msg = new SpeechSynthesisUtterance(currentItem.word);
        window.speechSynthesis.speak(msg);

        if (selectedSound === currentItem.sound) {
            setTimeout(() => {
                setScore(prev => prev + 10);
                alert(`✅ Perfect! "${currentItem.word}" starts with "${currentItem.sound}"`);

                // Move to next word or complete level
                if (currentIndex < currentPairs.length - 1) {
                    setCurrentIndex(prev => prev + 1);
                } else {
                    // Level complete
                    if (level === maxUnlockedLevel && level < 3) {
                        setMaxUnlockedLevel(prev => prev + 1);
                        alert(`🎉 Level ${level} Complete! Level ${level + 1} unlocked!`);
                    }
                    setCurrentIndex(0);
                }

                setSelected(null);
                const token = localStorage.getItem('token');
                apiPost('/award', {
                    stars: level,
                    game: '2',
                    details: { score: score + 10, level, theme }
                }, token);
            }, 500);
        } else {
            setTimeout(() => {
                alert(`❌ Not quite! "${currentItem.word}" starts with "${currentItem.sound}". Try again!`);
                setSelected(null);
            }, 500);
        }
    };

    const resetGame = () => {
        setScore(0);
        setCurrentIndex(0);
        setSelected(null);
    };

    return (
        <div style={{
            padding: '30px',
            textAlign: 'center',
            background: 'linear-gradient(135deg, #e0f7fa 0%, #b2ebf2 100%)',
            borderRadius: '20px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
            minHeight: '550px'
        }}>
            <h3 style={{ color: '#00796b', fontSize: '32px', marginBottom: '10px' }}>
                👂 Sound Match
            </h3>
            <p style={{ color: '#666', marginBottom: '20px' }}>
                Score: <strong>{score}</strong> | Progress: {currentIndex + 1}/{currentPairs.length}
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
                background: 'rgba(255,255,255,0.8)',
                padding: '30px',
                borderRadius: '20px',
                marginBottom: '20px',
                border: '3px solid #00796b'
            }}>
                <div style={{ fontSize: '80px', marginBottom: '15px' }}>
                    {currentItem.emoji}
                </div>
                <h2 style={{ color: '#00796b', fontSize: '36px', marginBottom: '15px' }}>
                    {currentItem.word}
                </h2>
                <p style={{ fontSize: '18px', color: '#555' }}>
                    What sound does this word start with?
                </p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', flexWrap: 'wrap' }}>
                {currentItem.options.map((sound, idx) => (
                    <button
                        key={idx}
                        onClick={() => checkAnswer(sound)}
                        className="animate-slide-up"
                        style={{
                            fontSize: '28px',
                            padding: '25px 35px',
                            cursor: 'pointer',
                            background: selected === sound
                                ? (sound === currentItem.sound ? '#28a745' : '#dc3545')
                                : 'white',
                            color: selected === sound ? 'white' : '#333',
                            border: selected === sound ? 'none' : '3px solid #00796b',
                            borderRadius: '15px',
                            boxShadow: '0 8px 16px rgba(0,0,0,0.1)',
                            transition: 'all 0.3s',
                            transform: selected === sound ? 'scale(1.1)' : 'scale(1)',
                            fontWeight: 'bold',
                            minWidth: '120px',
                            animationDelay: `${idx * 0.1}s`
                        }}
                    >
                        {sound}
                    </button>
                ))}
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
