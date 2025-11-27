import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiGet, apiPost, apiDelete } from '../api';
import Chat from './Chat';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrophyIcon, SearchIcon, WelcomeIllustration } from './AnimatedIcons';


const ID_MAP = {
  1: 'ArticulationGame1', 2: 'ArticulationGame2',
  3: 'StutteringGame1', 4: 'StutteringGame2',
  5: 'PhonoGame1', 6: 'PhonoGame2',
  7: 'ApraxiaGame1', 8: 'ApraxiaGame2'
};

const GAME_TITLES = {
  1: '🦁 Phoneme Fighter',
  2: '👂 Sound Match',
  3: '🌊 Fluency Flow',
  4: '🧘 Breath Pacer',
  5: '🕵️‍♀️ Word Detective',
  6: '🃏 Minimal Pairs',
  7: '🏄‍♂️ Syllable Surfer',
  8: '🏗️ Sequence Builder'
};

// --- Sub-component for Session Card ---
function SessionCard({ session, assignments, me, onPlay, onDelete, defaultOpen }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="glass-card animate-slide-up" style={{ padding: 0, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.6)', animationDelay: '0.3s' }}>
      {/* Session Header - Clickable to toggle */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        style={{
          background: 'rgba(255,255,255,0.5)',
          padding: 'var(--spacing-md) var(--spacing-lg)',
          borderBottom: isOpen ? '1px solid rgba(0,0,0,0.05)' : 'none',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          cursor: 'pointer',
          transition: 'background 0.2s'
        }}
        className="session-header-hover"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)' }}>
          <div className="animate-pulse" style={{
            width: '40px', height: '40px', borderRadius: '50%', background: 'var(--secondary-color)',
            color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold',
            boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
          }}>
            {(session.therapistName || 'T')[0]}
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: 'var(--font-size-lg)' }}>{session.therapistName}</h3>
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--success-color)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              ● Active Session
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)' }}>
          <button
            className="btn btn-danger"
            style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}
            onClick={(e) => {
              e.stopPropagation();
              if (window.confirm('Are you sure you want to end this therapy session? This action cannot be undone.')) {
                onDelete(session._id);
              }
            }}
          >
            End Session
          </button>
          <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
            {isOpen ? 'Collapse' : 'Expand'}
          </span>
          <span style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s' }}>
            ▼
          </span>
        </div>
      </div>

      {/* Collapsible Body */}
      {isOpen && (
        <div className="fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0 }}>
          {/* Left Column: Exercises */}
          <div style={{ padding: 'var(--spacing-lg)', borderRight: '1px solid rgba(0,0,0,0.05)', background: 'rgba(250,250,250,0.5)' }}>
            <h4 className="mb-4" style={{ color: 'var(--primary-dark)', display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
              <span>🎮</span> Assigned Exercises
            </h4>

            {assignments.length === 0 ? (
              <div style={{
                padding: 'var(--spacing-xl)', textAlign: 'center', color: 'var(--text-muted)',
                background: 'rgba(255,255,255,0.6)', borderRadius: 'var(--radius-md)', border: '1px dashed var(--border-color)'
              }}>
                <p>No exercises assigned yet.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                {assignments.map((a, i) => (
                  <div key={i} className="glass-card" style={{
                    padding: 'var(--spacing-md)',
                    border: '1px solid rgba(255,255,255,0.8)',
                    boxShadow: 'var(--shadow-sm)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    transition: 'all 0.2s ease',
                    background: 'rgba(255,255,255,0.7)'
                  }}>
                    <div>
                      <h5 style={{ margin: 0, color: 'var(--text-primary)', fontSize: 'var(--font-size-md)' }}>
                        {GAME_TITLES[a.gameId] || `Game #${a.gameId}`}
                      </h5>
                      <small style={{ color: 'var(--text-secondary)' }}>
                        Assigned: {new Date(a.assignedAt).toLocaleDateString()}
                      </small>
                    </div>
                    <button
                      className="btn btn-primary"
                      style={{ padding: '0.5rem 1rem', fontSize: 'var(--font-size-sm)' }}
                      onClick={(e) => {
                        e.stopPropagation(); // Prevent toggling card
                        onPlay(a);
                      }}
                    >
                      Play Now
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Chat */}
          <div style={{ padding: 'var(--spacing-lg)', background: 'rgba(255,255,255,0.3)' }}>
            <h4 className="mb-4" style={{ color: 'var(--primary-dark)', display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
              <span>💬</span> Chat
            </h4>
            <div style={{
              height: '500px',
              border: '1px solid rgba(0,0,0,0.1)',
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
              boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.05)',
              background: 'white'
            }}>
              <Chat me={me} roomId={session.roomId} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PatientDashboard({ me, onUpdate }) {
  const navigate = useNavigate();

  // Data states
  const [therapists, setTherapists] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [myProgress, setMyProgress] = useState({});
  const [showFindTherapist, setShowFindTherapist] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const token = localStorage.getItem('token');

    // 1. Load Therapists (for "Find Therapist")
    const t = await apiGet('/therapists', token);
    if (Array.isArray(t)) setTherapists(t);

    // 2. Load My Sessions (Accepted Requests)
    const s = await apiGet('/my-sessions', token);
    if (Array.isArray(s)) setSessions(s);

    // 3. Progress is already in 'me' prop, but we can parse it
    if (me.progress) {
      setMyProgress(me.progress);
    }
  }

  async function requestTherapist(therapistId) {
    const token = localStorage.getItem('token');
    const res = await apiPost('/request-therapist', { therapistId }, token);
    if (res.ok) {
      alert('Request sent! Wait for the therapist to accept.');
      loadData();
    } else {
      alert('Failed to send request');
    }
  }

  async function deleteSession(sessionId) {
    const token = localStorage.getItem('token');
    const res = await apiDelete(`/sessions/${sessionId}`, token);
    if (res.ok) {
      loadData(); // Refresh list
    } else {
      alert('Failed to delete session');
    }
  }

  function getChartData() {
    if (!myProgress) return [];
    return Object.entries(myProgress).map(([key, val]) => {
      const gameName = GAME_TITLES[key] || `Game ${key}`;
      return {
        name: gameName,
        score: val.best || 0,
        attempts: val.attempts || 0
      };
    });
  }

  // Assignments come from 'me' object
  const allAssignments = me.assignedGames || [];
  const chartData = getChartData();

  return (
    <div className="dashboard-background">
      <div className="container fade-in" style={{ padding: 'var(--spacing-xl) var(--spacing-md)', position: 'relative', minHeight: '100vh' }}>

        {/* Header Section */}
        <div className="flex justify-between items-center mb-4 animate-slide-up" style={{
          background: 'linear-gradient(135deg, var(--primary-color), var(--primary-dark))',
          padding: 'var(--spacing-xl)',
          borderRadius: 'var(--radius-lg)',
          color: 'white',
          boxShadow: '0 10px 25px rgba(108, 99, 255, 0.3)',
          position: 'relative',
          zIndex: 1,
          overflow: 'hidden',
          border: '1px solid rgba(255,255,255,0.1)'
        }}>
          {/* Shimmer overlay for header */}
          <div className="animate-shimmer" style={{
            position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.1, pointerEvents: 'none'
          }} />

          <div style={{ position: 'relative', zIndex: 2 }}>
            <h2 style={{ margin: 0, color: 'white' }}>
              Hello, {me.name || me.email} <span className="animate-pulse" style={{ display: 'inline-block' }}>👋</span>
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', marginTop: 'var(--spacing-xs)' }}>
              <p style={{ margin: 0, opacity: 0.9 }}>You have earned</p>
              <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(0,0,0,0.2)', padding: '4px 12px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.2)' }}>
                <strong className="animate-bounce" style={{ color: '#FFD700', fontSize: '1.2rem', marginRight: '5px' }}>{me.stars || 0}</strong>
                <TrophyIcon />
              </div>
            </div>
          </div>
          <button
            className="btn"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              color: 'white',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255,255,255,0.3)',
              position: 'relative',
              zIndex: 2,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
            }}
            onClick={() => setShowFindTherapist(!showFindTherapist)}
          >
            <div style={{ width: '20px', height: '20px' }}><SearchIcon /></div>
            {showFindTherapist ? 'Close Search' : 'Find Therapist'}
          </button>
        </div>

        {/* Find Therapist Section (Toggleable) */}
        {showFindTherapist && (
          <div className="glass-card mb-4 fade-in" style={{ border: '2px dashed var(--primary-light)' }}>
            <h3 className="mb-4" style={{ color: 'var(--primary-dark)' }}>Find a Therapist</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 'var(--spacing-md)' }}>
              {therapists.map(t => (
                <div key={t._id} className="glass-card" style={{ padding: 'var(--spacing-md)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: 'rgba(255,255,255,0.6)' }}>
                  <div style={{ marginBottom: 'var(--spacing-md)' }}>
                    <div style={{
                      width: '50px', height: '50px', borderRadius: '50%', background: 'var(--primary-light)',
                      color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', marginBottom: 'var(--spacing-sm)',
                      boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
                    }}>
                      {(t.name || t.email)[0].toUpperCase()}
                    </div>
                    <h4 style={{ margin: 0 }}>{t.name || t.email}</h4>
                    <small style={{ color: 'var(--text-secondary)' }}>Speech Therapist</small>
                  </div>
                  <button
                    className="btn btn-primary"
                    style={{ width: '100%' }}
                    onClick={() => requestTherapist(t._id)}
                  >
                    Request Therapy
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* My Progress Section */}
        <div className="glass-card mb-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <h3 className="mb-4">My Progress</h3>
          {chartData.length > 0 ? (
            <div style={{ height: 300, width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" />
                  <XAxis dataKey="name" stroke="var(--text-secondary)" />
                  <YAxis stroke="var(--text-secondary)" />
                  <Tooltip
                    contentStyle={{ background: 'rgba(255,255,255,0.9)', borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Legend />
                  <Bar dataKey="score" fill="var(--primary-color)" name="Best Score" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="attempts" fill="var(--secondary-color)" name="Total Attempts" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>
              Play some games to see your progress here!
            </p>
          )}
        </div>

        {/* Active Sessions List */}
        <h3 className="mb-4 animate-slide-up" style={{
          borderBottom: '2px solid rgba(0,0,0,0.05)', paddingBottom: 'var(--spacing-sm)', animationDelay: '0.2s',
          color: 'var(--text-primary)'
        }}>
          My Therapy Sessions
        </h3>

        {sessions.length === 0 ? (
          <div className="glass-card text-center animate-slide-up" style={{ padding: 'var(--spacing-2xl)', color: 'var(--text-muted)', animationDelay: '0.3s' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 'var(--spacing-md)' }}>
              <WelcomeIllustration />
            </div>
            <h3>No Active Sessions</h3>
            <p>You don't have any active therapy sessions yet. Connect with a therapist to get started!</p>
            <button
              className="btn btn-primary mt-4 animate-pulse"
              onClick={() => setShowFindTherapist(true)}
            >
              Find a Therapist
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xl)' }}>
            {sessions.map((session, index) => {
              // Filter games for this session/therapist
              const sessionGames = allAssignments.filter(a => a.assignedBy === session.therapistId);

              return (
                <SessionCard
                  key={session._id}
                  session={session}
                  assignments={sessionGames}
                  me={me}
                  onPlay={(assignment) => navigate(`/game/${assignment.gameId}`)}
                  onDelete={deleteSession}
                  defaultOpen={index === 0} // Only first session open by default
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default PatientDashboard;
