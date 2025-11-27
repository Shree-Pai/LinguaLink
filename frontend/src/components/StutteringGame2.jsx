import React, { useState } from 'react';
import { apiPost } from '../api';
import LevelSelector from './LevelSelector';

export default function StutteringGame2({ assignmentId, config, onComplete }) {
    const [level, setLevel] = useState(1);
    const [maxUnlockedLevel, setMaxUnlockedLevel] = useState(1);
    const [score, setScore] = useState(0);
    const [isBreathing, setIsBreathing] = useState(false);
    const [breathCount, setBreathCount] = useState(0);
    const [phase, setPhase] = useState('ready'); // ready, inhale, hold, exhale

    // Level-specific breathing patterns (in seconds)
    const breathingPatterns = {
        1: { inhale: 3, hold: 2, exhale: 3, cycles: 3, name: 'Gentle' },
        2: { inhale: 4, hold: 3, exhale: 4, cycles: 4, name: 'Balanced' },
        3: { inhale: 5, hold: 4, exhale: 5, cycles: 5, name: 'Deep' }
    };

    const currentPattern = breathingPatterns[level];

    const startBreathing = () => {
        setIsBreathing(true);
        setBreathCount(0);
        setPhase('inhale');
        runBreathCycle();
    };

    const runBreathCycle = async () => {
        for (let i = 0; i < currentPattern.cycles; i++) {
            // Inhale
            setPhase('inhale');
            await sleep(currentPattern.inhale * 1000);

            // Hold
            setPhase('hold');
            await sleep(currentPattern.hold * 1000);

            // Exhale
            setPhase('exhale');
            await sleep(currentPattern.exhale * 1000);

            setBreathCount(prev => prev + 1);
        }

        // Complete
        setPhase('complete');
        setIsBreathing(false);
        setScore(prev => prev + 15);

        if (level === maxUnlockedLevel && level < 3) {
            setMaxUnlockedLevel(prev => prev + 1);
            alert(`🎉 Level ${level} Complete! Level ${level + 1} unlocked!`);
        }

        const token = localStorage.getItem('token');
        apiPost('/award', {
            stars: level,
            game: '4',
            details: { score: score + 15, level }
        }, token);
    };

    const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

    const getPhaseColor = () => {
        switch (phase) {
            case 'inhale': return '#4caf50';
            case 'hold': return '#ffc107';
            case 'exhale': return '#2196f3';
            case 'complete': return '#9c27b0';
            default: return '#999';
        }
    };

    const getPhaseText = () => {
        switch (phase) {
            case 'inhale': return '🌬️ Breathe In...';
            case 'hold': return '⏸️ Hold...';
            case 'exhale': return '💨 Breathe Out...';
            case 'complete': return '✨ Complete!';
            default: return 'Ready to begin';
        }
    };

    const resetGame = () => {
        setScore(0);
        setBreathCount(0);
        setPhase('ready');
        setIsBreathing(false);
    };

    return (
        <div style={{
            padding: '30px',
            textAlign: 'center',
            background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)',
            borderRadius: '20px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
            minHeight: '550px'
        }}>
            <h3 style={{ color: '#1976d2', fontSize: '32px', marginBottom: '10px' }}>
                🧘 Breath Pacer
            </h3>
            <p style={{ color: '#666', marginBottom: '20px' }}>
                Score: <strong>{score}</strong> | Cycles: {breathCount}/{currentPattern.cycles}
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
                border: `4px solid ${getPhaseColor()}`,
                minHeight: '300px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.5s'
            }}>
                <div style={{
                    width: '200px',
                    height: '200px',
                    borderRadius: '50%',
                    background: `radial-gradient(circle, ${getPhaseColor()}44, ${getPhaseColor()}22)`,
                    border: `6px solid ${getPhaseColor()}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '80px',
                    marginBottom: '30px',
                    transition: 'all 0.5s',
                    transform: phase === 'inhale' ? 'scale(1.2)' : phase === 'exhale' ? 'scale(0.8)' : 'scale(1)',
                    animation: isBreathing ? 'breathePulse 1s infinite' : 'none'
                }}>
                    {phase === 'inhale' ? '🌬️' : phase === 'exhale' ? '💨' : phase === 'hold' ? '⏸️' : phase === 'complete' ? '✨' : '🧘'}
                </div>

                <h2 style={{ color: getPhaseColor(), fontSize: '32px', marginBottom: '15px', transition: 'color 0.5s' }}>
                    {getPhaseText()}
                </h2>

                <p style={{ fontSize: '16px', color: '#666' }}>
                    Pattern: {currentPattern.inhale}s in → {currentPattern.hold}s hold → {currentPattern.exhale}s out
                </p>
            </div>

            <button
                onClick={startBreathing}
                disabled={isBreathing}
                className="btn btn-primary animate-pulse"
                style={{
                    fontSize: '22px',
                    padding: '18px 40px',
                    borderRadius: '30px',
                    animationDuration: '2s'
                }}
            >
                {isBreathing ? '🧘 Breathing...' : '▶️ Start Breathing'}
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

            <style>{`
        @keyframes breathePulse {
          0%, 100% { box-shadow: 0 0 20px ${getPhaseColor()}44; }
          50% { box-shadow: 0 0 40px ${getPhaseColor()}88; }
        }
      `}</style>
        </div>
    );
}
