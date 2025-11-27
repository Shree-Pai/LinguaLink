import React, { useState } from 'react';
import ArticulationGame1 from './ArticulationGame1';
import ArticulationGame2 from './ArticulationGame2';
import StutteringGame1 from './StutteringGame1';
import StutteringGame2 from './StutteringGame2';
import PhonoGame1 from './PhonoGame1';
import PhonoGame2 from './PhonoGame2';
import ApraxiaGame1 from './ApraxiaGame1';
import ApraxiaGame2 from './ApraxiaGame2';

export const DISEASES = [
  { id: 'd1', name: 'Articulation Disorder' },
  { id: 'd2', name: 'Stuttering' },
  { id: 'd3', name: 'Phonological Disorder' },
  { id: 'd4', name: 'Apraxia of Speech' }
];

const GAMES = {
  1: ArticulationGame1,
  2: ArticulationGame2,
  3: StutteringGame1,
  4: StutteringGame2,
  5: PhonoGame1,
  6: PhonoGame2,
  7: ApraxiaGame1,
  8: ApraxiaGame2
};

function Gamification({ roomId, assignedGames, isTherapist }) {
  const [activeGame, setActiveGame] = useState(null);

  if (activeGame) {
    const GameComp = GAMES[activeGame.gameId];
    return (
      <div className="fade-in">
        <div className="flex justify-between items-center mb-4">
          <h3 style={{ margin: 0 }}>Playing: {activeGame.name}</h3>
          <button
            onClick={() => setActiveGame(null)}
            className="btn btn-secondary"
          >
            ← Back to Games
          </button>
        </div>
        <div className="card">
          {GameComp ? (
            <GameComp
              assignmentId={activeGame._id}
              config={activeGame.config}
              isTherapist={isTherapist}
            />
          ) : (
            <div className="text-center p-8">
              <p>Game component not found.</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      {assignedGames && assignedGames.length > 0 ? (
        <div className="grid-auto-fit" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>
          {assignedGames.map((g, i) => {
            const d = DISEASES.find(d => d.id === g.diseaseId);
            let gameName = `Game ${g.gameId}`;
            // Simple mapping for display
            if (d) {
              if (d.id === 'd1') gameName = g.gameId === 1 ? 'Phoneme Fighter' : 'Sound Match';
              else if (d.id === 'd2') gameName = g.gameId === 3 ? 'Syllable Surfer' : 'Sequence Builder';
              else if (d.id === 'd3') gameName = g.gameId === 5 ? 'Word Detective' : 'Minimal Pairs';
              else if (d.id === 'd4') gameName = g.gameId === 7 ? 'Fluency Flow' : 'Breath Pacer';
            }

            return (
              <div
                key={i}
                className="card"
                style={{
                  cursor: 'pointer',
                  textAlign: 'center',
                  border: '2px solid transparent',
                  transition: 'all 0.3s ease'
                }}
                onClick={() => setActiveGame({ ...g, name: gameName })}
                onMouseOver={e => {
                  e.currentTarget.style.borderColor = 'var(--primary-color)';
                  e.currentTarget.style.transform = 'translateY(-4px)';
                }}
                onMouseOut={e => {
                  e.currentTarget.style.borderColor = 'transparent';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <div style={{ fontSize: 32, marginBottom: 'var(--spacing-sm)' }}>
                  {d?.id === 'd1' ? '🗣️' : d?.id === 'd2' ? '⏱️' : d?.id === 'd3' ? '👂' : '🧠'}
                </div>
                <h4 style={{ margin: 0, fontSize: 'var(--font-size-md)' }}>{gameName}</h4>
                <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)', marginTop: 4 }}>
                  {d?.name}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center" style={{ padding: 'var(--spacing-xl)', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: 48, marginBottom: 'var(--spacing-md)' }}>🎲</div>
          <p>No games assigned yet.</p>
          {isTherapist && <p>Assign games from the dashboard to see them here.</p>}
        </div>
      )}
    </div>
  );
}

export default Gamification;
