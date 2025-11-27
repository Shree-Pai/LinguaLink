import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ArticulationGame1 from './ArticulationGame1';
import ArticulationGame2 from './ArticulationGame2';
import PhonoGame1 from './PhonoGame1';
import PhonoGame2 from './PhonoGame2';
import StutteringGame1 from './StutteringGame1';
import StutteringGame2 from './StutteringGame2';
import ApraxiaGame1 from './ApraxiaGame1';
import ApraxiaGame2 from './ApraxiaGame2';

const GAME_MAP = {
    '1': ArticulationGame1,
    '2': ArticulationGame2,
    '3': StutteringGame1,
    '4': StutteringGame2,
    '5': PhonoGame1,
    '6': PhonoGame2,
    '7': ApraxiaGame1,
    '8': ApraxiaGame2
};

export default function GamePage() {
    const { gameId } = useParams();
    const navigate = useNavigate();

    const GameComponent = GAME_MAP[gameId];

    if (!GameComponent) {
        return (
            <div style={{ padding: '50px', textAlign: 'center' }}>
                <h2>Game not found</h2>
                <button onClick={() => navigate(-1)} className="btn btn-primary">
                    ← Go Back
                </button>
            </div>
        );
    }

    return (
        <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
            <GameComponent
                onComplete={() => navigate(-1)}
            />
        </div>
    );
}
