import React, { useState } from 'react';
import { apiPost } from '../api';
import LevelSelector from './LevelSelector';
import AudioVisualizer from './AudioVisualizer';

export default function PhonoGame1({ assignmentId, config, onComplete }) {
    const [level, setLevel] = useState(1);
    const [maxUnlockedLevel, setMaxUnlockedLevel] = useState(1);
    const [score, setScore] = useState(0);
    const [currentWordIndex, setCurrentWordIndex] = useState(0);
    const [guessedWords, setGuessedWords] = useState([]);
    const [listening, setListening] = useState(false);
    const [stream, setStream] = useState(null);
    const [message, setMessage] = useState('Press "Speak Answer" to guess!');

    // Level-specific word lists with clues
    const levelWords = {
        1: [
            { word: 'CAT', clue: '🐱 A furry pet that says meow', syllables: 1 },
            { word: 'DOG', clue: '🐕 A pet that barks', syllables: 1 },
            { word: 'SUN', clue: '☀️ Bright in the sky', syllables: 1 }
        ],
        2: [
            { word: 'APPLE', clue: '🍎 A red fruit', syllables: 2 },
            { word: 'TIGER', clue: '🐯 A striped big cat', syllables: 2 },
            { word: 'WATER', clue: '💧 You drink this', syllables: 2 }
        ],
        3: [
            { word: 'ELEPHANT', clue: '🐘 Large animal with trunk', syllables: 3 },
            { word: 'BUTTERFLY', clue: '🦋 Colorful flying insect', syllables: 3 },
            { word: 'DINOSAUR', clue: '🦕 Ancient reptile', syllables: 3 }
        ]
    };

    const currentWords = levelWords[level];
    const currentWord = currentWords[currentWordIndex];

    async function startListening() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert("Speech recognition not supported in this browser");
            return;
        }

        try {
            const s = await navigator.mediaDevices.getUserMedia({ audio: true });
            setStream(s);
        } catch (err) {
            console.error("Microphone access denied:", err);
            alert("Microphone access required.");
            return;
        }

        const rec = new SpeechRecognition();
        rec.lang = 'en-US';
        rec.interimResults = false;
        rec.maxAlternatives = 1;

        rec.onstart = () => {
            setListening(true);
            setMessage('🎤 Listening... Say the word!');
        };

        rec.onend = () => {
            setListening(false);
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
                setStream(null);
            }
        };

        rec.onresult = (e) => {
            const transcript = e.results[0][0].transcript.toUpperCase().trim();
            checkGuess(transcript);
        };

        rec.start();
    }

    const checkGuess = (spokenWord) => {
        if (spokenWord === currentWord.word) {
            setScore(prev => prev + 15);
            setGuessedWords(prev => [...prev, currentWord.word]);
            setMessage(`✅ Excellent! You said "${currentWord.word}"!`);

            // Speak success
            const msg = new SpeechSynthesisUtterance(`Correct! ${currentWord.word}`);
            window.speechSynthesis.speak(msg);

            setTimeout(() => {
                // Move to next word or complete level
                if (currentWordIndex < currentWords.length - 1) {
                    setCurrentWordIndex(prev => prev + 1);
                    setMessage('Press "Speak Answer" for the next clue!');
                } else {
                    if (level === maxUnlockedLevel && level < 3) {
                        setMaxUnlockedLevel(prev => prev + 1);
                        alert(`🎉 Level ${level} Complete! Level ${level + 1} unlocked!`);
                    }
                    setCurrentWordIndex(0);
                    setGuessedWords([]);
                    setMessage('Level complete! Choose a level to continue.');
                }
            }, 2000);

            const token = localStorage.getItem('token');
            apiPost('/award', {
                stars: level,
                game: '5',
                details: { score: score + 15, level }
            }, token);
        } else {
            setMessage(`❌ You said "${spokenWord}". Try again! Hint: ${currentWord.syllables} syllable(s)`);
        }
    };

    const giveHint = () => {
        const msg = new SpeechSynthesisUtterance(currentWord.word);
        msg.rate = 0.7; // Slower speech
        window.speechSynthesis.speak(msg);
        setMessage('🔊 Listen carefully and repeat!');
    };

    const resetGame = () => {
        setScore(0);
        setCurrentWordIndex(0);
        setGuessedWords([]);
        setMessage('Press "Speak Answer" to guess!');
    };

    return (
        <div style={{
            padding: '30px',
            textAlign: 'center',
            background: 'linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%)',
            borderRadius: '20px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
            minHeight: '550px'
        }}>
            <h3 style={{ color: '#e65100', fontSize: '32px', marginBottom: '10px' }}>
                🕵️‍♀️ Word Detective
            </h3>
            <p style={{ color: '#666', marginBottom: '20px' }}>
                Score: <strong>{score}</strong> | Found: {guessedWords.length}/{currentWords.length}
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
                background: 'rgba(255,255,255,0.8)',
                padding: '30px',
                borderRadius: '20px',
                marginBottom: '25px',
                border: '3px dashed #e65100'
            }}>
                <div style={{ fontSize: '60px', marginBottom: '15px' }}>
                    🔍
                </div>
                <h3 style={{ color: '#e65100', fontSize: '24px', marginBottom: '15px' }}>
                    Clue #{currentWordIndex + 1}
                </h3>
                <p style={{ fontSize: '22px', color: '#555', marginBottom: '10px' }}>
                    {currentWord.clue}
                </p>
                <p style={{ fontSize: '16px', color: '#999', fontStyle: 'italic' }}>
                    ({currentWord.syllables} syllable{currentWord.syllables > 1 ? 's' : ''})
                </p>
            </div>

            <div style={{
                background: 'rgba(230, 81, 0, 0.1)',
                padding: '20px',
                borderRadius: '15px',
                marginBottom: '20px',
                minHeight: '60px'
            }}>
                <p style={{ fontSize: '18px', color: '#333', fontWeight: 'bold' }}>
                    {message}
                </p>
            </div>

            {listening && stream && (
                <div style={{ margin: '20px auto', width: '300px' }}>
                    <AudioVisualizer stream={stream} isListening={listening} />
                </div>
            )}

            <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button
                    onClick={startListening}
                    disabled={listening}
                    className="btn btn-primary animate-pulse"
                    style={{
                        fontSize: '20px',
                        padding: '15px 35px',
                        borderRadius: '25px',
                        animationDuration: '2s'
                    }}
                >
                    {listening ? '👂 Listening...' : '🎤 Speak Answer'}
                </button>

                <button
                    onClick={giveHint}
                    disabled={listening}
                    className="btn btn-secondary"
                    style={{
                        fontSize: '20px',
                        padding: '15px 35px',
                        borderRadius: '25px'
                    }}
                >
                    💡 Hear Word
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
