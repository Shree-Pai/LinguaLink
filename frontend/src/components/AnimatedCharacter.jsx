import React from 'react';

const AnimatedCharacter = () => {
    return (
        <svg width="180" height="180" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Background circle */}
            <circle cx="90" cy="90" r="85" fill="#FFE4E1" opacity="0.3" className="animate-pulse" />

            {/* Head */}
            <ellipse cx="90" cy="80" rx="45" ry="50" fill="#FFD4B8" className="animate-float" />

            {/* Ears */}
            <ellipse cx="55" cy="65" rx="12" ry="20" fill="#FFD4B8" className="animate-float" style={{ animationDelay: '0.2s' }} />
            <ellipse cx="125" cy="65" rx="12" ry="20" fill="#FFD4B8" className="animate-float" style={{ animationDelay: '0.2s' }} />

            {/* Hair/Headband */}
            <path d="M 50 55 Q 90 45 130 55" stroke="#FF69B4" strokeWidth="8" fill="none" strokeLinecap="round" className="animate-pulse" />
            <circle cx="50" cy="55" r="6" fill="#FFD700" className="animate-bounce" />
            <circle cx="130" cy="55" r="6" fill="#FFD700" className="animate-bounce" style={{ animationDelay: '0.3s' }} />

            {/* Eyes */}
            <g className="animate-pulse" style={{ animationDuration: '3s' }}>
                <ellipse cx="75" cy="75" rx="8" ry="12" fill="#2D3748" />
                <ellipse cx="105" cy="75" rx="8" ry="12" fill="#2D3748" />
                <circle cx="77" cy="73" r="3" fill="white" />
                <circle cx="107" cy="73" r="3" fill="white" />
            </g>

            {/* Blush */}
            <ellipse cx="60" cy="85" rx="10" ry="6" fill="#FFB6C1" opacity="0.6" className="animate-pulse" />
            <ellipse cx="120" cy="85" rx="10" ry="6" fill="#FFB6C1" opacity="0.6" className="animate-pulse" />

            {/* Smile */}
            <path d="M 70 95 Q 90 105 110 95" stroke="#FF69B4" strokeWidth="3" fill="none" strokeLinecap="round" className="animate-bounce" style={{ animationDuration: '2s' }} />

            {/* Decorative elements */}
            <g className="animate-float" style={{ animationDelay: '0.5s' }}>
                <circle cx="30" cy="40" r="4" fill="#6C63FF" opacity="0.6" />
                <circle cx="150" cy="50" r="5" fill="#00BFA6" opacity="0.6" />
                <circle cx="25" cy="100" r="3" fill="#FF6584" opacity="0.6" />
                <circle cx="155" cy="110" r="4" fill="#FFD700" opacity="0.6" />
            </g>

            {/* Sparkles */}
            <g className="animate-pulse" style={{ animationDuration: '1.5s' }}>
                <path d="M 140 30 L 142 35 L 147 37 L 142 39 L 140 44 L 138 39 L 133 37 L 138 35 Z" fill="#FFD700" />
                <path d="M 40 120 L 42 125 L 47 127 L 42 129 L 40 134 L 38 129 L 33 127 L 38 125 Z" fill="#6C63FF" />
            </g>
        </svg>
    );
};

export default AnimatedCharacter;
