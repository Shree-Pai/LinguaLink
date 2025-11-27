import React, { useState } from 'react';
import { apiPost } from '../api';
import LevelSelector from './LevelSelector';

export default function ApraxiaGame2({ assignmentId, config, onComplete }) {
    const [level, setLevel] = useState(1);
    const [maxUnlockedLevel, setMaxUnlockedLevel] = useState(1);
    const [score, setScore] = useState(0);
    const [currentSequenceIndex, setCurrentSequenceIndex] = useState(0);
    const [userSequence, setUserSequence] = useState([]);
    const [isPlaying, setIsPlaying] = useState(false);

    // Level-specific sequences
    const levelSequences = {
        1: [ // 2-step sequences
            { steps: ['👏', '👋'], names: ['Clap', 'Wave'], emoji: '🎯' },
            { steps: ['👍', '✌️'], names: ['Thumbs Up', 'Peace'], emoji: '🎪' },
            { steps: ['🤚', '👊'], names: ['Stop', 'Fist'], emoji: '🎨' }
        ],
        2: [ // 3-step sequences
            { steps: ['👏', '👋', '👍'], names: ['Clap', 'Wave', 'Thumbs Up'], emoji: '🎭' },
            { steps: ['✌️', '🤚', '👊'], names: ['Peace', 'Stop', 'Fist'], emoji: '🎪' },
            { steps: ['👋', '👏', '✌️'], names: ['Wave', 'Clap', 'Peace'], emoji: '🎨' }
        ],
        3: [ // 4-step sequences
            { steps: ['👏', '👋', '👍', '✌️'], names: ['Clap', 'Wave', 'Thumbs Up', 'Peace'], emoji: '🎯' },
            { steps: ['🤚', '👊', '👏', '👋'], names: ['Stop', 'Fist', 'Clap', 'Wave'], emoji: '🎭' },
            { steps: ['👍', '✌️', '🤚', '👊'], names: ['Thumbs Up', 'Peace', 'Stop', 'Fist'], emoji: '🎪' }
        ]
    };

    const currentSequences = levelSequences[level];
    const currentSequence = currentSequences[currentSequenceIndex];

    const playSequence = async () => {
        setIsPlaying(true);
        for (let i = 0; i < currentSequence.steps.length; i++) {
            const msg = new SpeechSynthesisUtterance(currentSequence.names[i]);
            msg.rate = 0.8;
            window.speechSynthesis.speak(msg);
            await sleep(1500);
        }
        setIsPlaying(false);
    };

    const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

    const addToSequence = (step, name) => {
        const newSequence = [...userSequence, step];
        setUserSequence(newSequence);

        // Speak the action
        const msg = new SpeechSynthesisUtterance(name);
        window.speechSynthesis.speak(msg);

        // Check if sequence is complete
        if (newSequence.length === currentSequence.steps.length) {
            checkSequence(newSequence);
        }
    };

    const checkSequence = (sequence) => {
        const isCorrect = sequence.every((step, idx) => step === currentSequence.steps[idx]);

        if (isCorrect) {
            setScore(prev => prev + 15);
            alert(`✅ Perfect! You got the sequence right!`);

            if (currentSequenceIndex < currentSequences.length - 1) {
                setCurrentSequenceIndex(prev => prev + 1);
            } else {
                if (level === maxUnlockedLevel && level < 3) {
                    setMaxUnlockedLevel(prev => prev + 1);
                    alert(`🎉 Level ${level} Complete! Level ${level + 1} unlocked!`);
                }
                setCurrentSequenceIndex(0);
            }

            setUserSequence([]);
            const token = localStorage.getItem('token');
            apiPost('/award', {
                stars: level,
                game: '8',
                details: { score: score + 15, level }
            }, token);
        } else {
            alert(`❌ Not quite right. Try again!`);
            setUserSequence([]);
        }
    };

    const resetGame = () => {
        setScore(0);
        setCurrentSequenceIndex(0);
        setUserSequence([]);
    };

    const availableActions = [
        { emoji: '👏', name: 'Clap' },
        { emoji: '👋', name: 'Wave' },
        { emoji: '👍', name: 'Thumbs Up' },
        { emoji: '✌️', name: 'Peace' },
        { emoji: '🤚', name: 'Stop' },
        { emoji: '👊', name: 'Fist' }
    ];

    return (
        <div style={{
            padding: '30px',
            textAlign: 'center',
            background: 'linear-gradient(135deg, #f3e5f5 0%, #e1bee7 100%)',
            borderRadius: '20px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
            minHeight: '600px'
        }}>
            <h3 style={{ color: '#7b1fa2', fontSize: '32px', marginBottom: '10px' }}>
                🏗️ Sequence Builder
            </h3>
            <p style={{ color: '#666', marginBottom: '20px' }}>
                Score: <strong>{score}</strong> | Sequence: {currentSequenceIndex + 1}/{currentSequences.length}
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
                padding: '25px',
                borderRadius: '20px',
                marginBottom: '25px',
                border: '3px solid #7b1fa2'
            }}>
                <div style={{ fontSize: '50px', marginBottom: '15px' }}>
                    {currentSequence.emoji}
                </div>
                <h4 style={{ color: '#7b1fa2', marginBottom: '15px' }}>
                    Watch and Remember:
                </h4>
                <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', marginBottom: '15px' }}>
                    {currentSequence.steps.map((step, idx) => (
                        <div key={idx} style={{
                            fontSize: '50px',
                            padding: '15px',
                            background: 'white',
                            borderRadius: '15px',
                            border: '3px solid #7b1fa2',
                            minWidth: '80px'
                        }}>
                            {step}
                        </div>
                    ))}
                </div>
                <button
                    onClick={playSequence}
                    disabled={isPlaying}
                    className="btn btn-secondary"
                    style={{ fontSize: '16px', padding: '10px 20px', borderRadius: '20px' }}
                >
                    {isPlaying ? '🔊 Playing...' : '🔊 Hear Sequence'}
                </button>
            </div>

            <div style={{
                background: 'rgba(123, 31, 162, 0.1)',
                padding: '20px',
                borderRadius: '15px',
                marginBottom: '20px',
                minHeight: '100px'
            }}>
                <h4 style={{ color: '#7b1fa2', marginBottom: '15px' }}>
                    Your Sequence: {userSequence.length}/{currentSequence.steps.length}
                </h4>
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', minHeight: '60px', alignItems: 'center' }}>
                    {userSequence.map((step, idx) => (
                        <div key={idx} className="animate-slide-up" style={{
                            fontSize: '45px',
                            padding: '10px',
                            background: 'white',
                            borderRadius: '12px',
                            border: '2px solid #7b1fa2'
                        }}>
                            {step}
                        </div>
                    ))}
                </div>
            </div>

            <div style={{ marginBottom: '20px' }}>
                <h4 style={{ color: '#7b1fa2', marginBottom: '15px' }}>
                    Click the actions in order:
                </h4>
                <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                    {availableActions.map((action, idx) => (
                        <button
                            key={idx}
                            onClick={() => addToSequence(action.emoji, action.name)}
                            disabled={userSequence.length >= currentSequence.steps.length}
                            className="animate-pulse"
                            style={{
                                fontSize: '40px',
                                padding: '15px 20px',
                                cursor: userSequence.length >= currentSequence.steps.length ? 'not-allowed' : 'pointer',
                                background: 'white',
                                border: '3px solid #7b1fa2',
                                borderRadius: '15px',
                                boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
                                transition: 'all 0.2s',
                                opacity: userSequence.length >= currentSequence.steps.length ? 0.5 : 1,
                                animationDuration: '2s'
                            }}
                        >
                            {action.emoji}
                        </button>
                    ))}
                </div>
            </div>

            <button
                onClick={() => setUserSequence([])}
                className="btn btn-secondary"
                style={{ fontSize: '16px', padding: '10px 25px', borderRadius: '20px' }}
            >
                🔄 Clear Sequence
            </button>

            {onComplete && (
                <button
                    onClick={onComplete}
                    className="btn btn-secondary"
                    style={{ marginTop: '20px', marginLeft: '10px' }}
                >
                    ← Back to Dashboard
                </button>
            )}
        </div>
    );
}
