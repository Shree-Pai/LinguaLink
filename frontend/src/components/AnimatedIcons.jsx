import React from 'react';

export const WelcomeIllustration = () => (
    <svg width="200" height="200" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" className="animate-float">
        <circle cx="100" cy="100" r="80" fill="url(#grad1)" opacity="0.2" />
        <circle cx="100" cy="100" r="60" fill="url(#grad1)" opacity="0.3" className="animate-pulse" />
        <path d="M70 110 Q100 140 130 110" stroke="#6C63FF" strokeWidth="8" strokeLinecap="round" className="animate-bounce" />
        <circle cx="75" cy="85" r="8" fill="#6C63FF" />
        <circle cx="125" cy="85" r="8" fill="#6C63FF" />
        <defs>
            <linearGradient id="grad1" x1="20" y1="20" x2="180" y2="180">
                <stop offset="0%" stopColor="#6C63FF" />
                <stop offset="100%" stopColor="#00BFA6" />
            </linearGradient>
        </defs>
    </svg>
);

export const TrophyIcon = () => (
    <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="animate-bounce">
        <path d="M30 30 H90 V50 C90 70 70 90 60 90 C50 90 30 70 30 50 V30 Z" fill="#FFD700" />
        <path d="M30 35 H15 C10 35 10 45 15 45 H30" stroke="#FFD700" strokeWidth="5" />
        <path d="M90 35 H105 C110 35 110 45 105 45 H90" stroke="#FFD700" strokeWidth="5" />
        <rect x="45" y="90" width="30" height="10" fill="#DAA520" />
        <rect x="40" y="100" width="40" height="5" fill="#DAA520" />
        <circle cx="60" cy="20" r="5" fill="#FFF" className="animate-ping" style={{ animationDuration: '3s' }} />
    </svg>
);

export const SearchIcon = () => (
    <svg width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="animate-float">
        <circle cx="45" cy="45" r="25" stroke="#00BFA6" strokeWidth="8" fill="rgba(0,191,166,0.1)" />
        <line x1="65" y1="65" x2="85" y2="85" stroke="#00BFA6" strokeWidth="8" strokeLinecap="round" />
        <circle cx="45" cy="45" r="10" fill="#00BFA6" opacity="0.5" className="animate-pulse" />
    </svg>
);

export const DoctorIcon = () => (
    <svg width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="50" r="40" fill="#E2E8F0" />
        <path d="M30 80 Q50 90 70 80 V90 H30 V80 Z" fill="#6C63FF" />
        <circle cx="50" cy="45" r="15" fill="#FFD700" opacity="0.5" />
        <rect x="45" y="20" width="10" height="10" fill="#FF6584" className="animate-bounce" />
    </svg>
);

export const EnvelopeIcon = () => (
    <svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="animate-pulse">
        <rect x="10" y="25" width="60" height="40" rx="5" fill="#6C63FF" />
        <path d="M10 25 L40 50 L70 25" stroke="white" strokeWidth="3" strokeLinecap="round" />
    </svg>
);
