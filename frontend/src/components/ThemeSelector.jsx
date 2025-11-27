import React from 'react';

const ThemeSelector = ({ selectedTheme, onSelectTheme }) => {
    const themes = [
        { id: 'animals', name: 'Animals', icon: '🐾', color: '#ff6b6b' },
        { id: 'food', name: 'Food', icon: '🍎', color: '#4ecdc4' },
        { id: 'objects', name: 'Objects', icon: '🎨', color: '#95e1d3' },
        { id: 'nature', name: 'Nature', icon: '🌸', color: '#f38181' }
    ];

    return (
        <div style={{ marginBottom: '25px' }}>
            <h4 style={{ textAlign: 'center', color: 'var(--text-primary)', marginBottom: '12px', fontSize: '16px' }}>
                Choose Theme
            </h4>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                {themes.map(theme => {
                    const isActive = theme.id === selectedTheme;

                    return (
                        <button
                            key={theme.id}
                            onClick={() => onSelectTheme(theme.id)}
                            className="animate-pulse"
                            style={{
                                padding: '12px 20px',
                                borderRadius: '25px',
                                border: isActive ? `3px solid ${theme.color}` : '2px solid #e0e0e0',
                                background: isActive ? `${theme.color}22` : 'white',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                transform: isActive ? 'scale(1.05)' : 'scale(1)',
                                boxShadow: isActive ? `0 4px 12px ${theme.color}44` : '0 2px 6px rgba(0,0,0,0.08)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                fontWeight: isActive ? 'bold' : 'normal',
                                animationDuration: '2s'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.background = theme.color;
                                e.currentTarget.style.transform = 'scale(1.05)';
                                const textSpan = e.currentTarget.querySelector('span:last-child');
                                if (textSpan) textSpan.style.color = 'white';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.background = isActive ? `${theme.color}22` : 'white';
                                e.currentTarget.style.transform = isActive ? 'scale(1.05)' : 'scale(1)';
                                const textSpan = e.currentTarget.querySelector('span:last-child');
                                if (textSpan) textSpan.style.color = '#333';
                            }}
                        >
                            <span style={{ fontSize: '20px' }}>{theme.icon}</span>
                            <span style={{ color: '#333', fontSize: '14px', fontWeight: '500', transition: 'color 0.2s' }}>
                                {theme.name}
                            </span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default ThemeSelector;
