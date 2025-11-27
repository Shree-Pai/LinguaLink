import React from 'react';

const LevelSelector = ({ currentLevel, maxUnlockedLevel, onSelectLevel }) => {
    const levels = [
        { id: 1, name: 'Easy', color: '#28a745', icon: '🌱', description: 'Perfect for beginners' },
        { id: 2, name: 'Medium', color: '#ffc107', icon: '⭐', description: 'Ready for a challenge?' },
        { id: 3, name: 'Hard', color: '#dc3545', icon: '🔥', description: 'Expert mode!' }
    ];

    return (
        <div style={{ marginBottom: '30px' }}>
            <h4 style={{ textAlign: 'center', color: 'var(--text-primary)', marginBottom: '15px' }}>
                Select Level
            </h4>
            <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap' }}>
                {levels.map(level => {
                    const isUnlocked = level.id <= maxUnlockedLevel;
                    const isActive = level.id === currentLevel;

                    return (
                        <button
                            key={level.id}
                            onClick={() => isUnlocked && onSelectLevel(level.id)}
                            disabled={!isUnlocked}
                            className="animate-slide-up"
                            style={{
                                padding: '20px 25px',
                                borderRadius: '15px',
                                border: isActive ? `3px solid ${level.color}` : '2px solid #ddd',
                                background: isUnlocked
                                    ? (isActive ? `linear-gradient(135deg, ${level.color}22, ${level.color}44)` : 'white')
                                    : '#f0f0f0',
                                cursor: isUnlocked ? 'pointer' : 'not-allowed',
                                transition: 'all 0.3s',
                                transform: isActive ? 'scale(1.05)' : 'scale(1)',
                                boxShadow: isActive ? `0 8px 20px ${level.color}44` : '0 4px 10px rgba(0,0,0,0.1)',
                                opacity: isUnlocked ? 1 : 0.5,
                                minWidth: '140px',
                                position: 'relative',
                                animationDelay: `${level.id * 0.1}s`
                            }}
                        >
                            <div style={{ fontSize: '32px', marginBottom: '8px' }}>
                                {isUnlocked ? level.icon : '🔒'}
                            </div>
                            <div style={{
                                fontWeight: 'bold',
                                fontSize: '16px',
                                color: isUnlocked ? level.color : '#999',
                                marginBottom: '4px'
                            }}>
                                {level.name}
                            </div>
                            <div style={{
                                fontSize: '11px',
                                color: isUnlocked ? '#666' : '#999',
                                fontStyle: 'italic'
                            }}>
                                {isUnlocked ? level.description : 'Complete previous level'}
                            </div>
                            {isActive && (
                                <div style={{
                                    position: 'absolute',
                                    top: '-8px',
                                    right: '-8px',
                                    background: level.color,
                                    color: 'white',
                                    borderRadius: '50%',
                                    width: '24px',
                                    height: '24px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '14px',
                                    fontWeight: 'bold',
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
                                }}>
                                    ✓
                                </div>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default LevelSelector;
