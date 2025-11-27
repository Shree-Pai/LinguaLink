import React, { useState, useEffect } from 'react';
import { apiGet, apiPost, apiDelete } from '../api';
import Chat from './Chat';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { DoctorIcon, EnvelopeIcon, WelcomeIllustration } from './AnimatedIcons';
import ArticulationGame1 from './ArticulationGame1';
import ArticulationGame2 from './ArticulationGame2';
import StutteringGame1 from './StutteringGame1';
import StutteringGame2 from './StutteringGame2';
import PhonoGame1 from './PhonoGame1';
import PhonoGame2 from './PhonoGame2';
import ApraxiaGame1 from './ApraxiaGame1';
import ApraxiaGame2 from './ApraxiaGame2';

const DISEASE_CATEGORIES = {
  articulation: { name: 'Articulation Disorders', color: '#ff69b4', icon: '🦁' },
  stuttering: { name: 'Stuttering/Fluency', color: '#4caf50', icon: '🌊' },
  phonological: { name: 'Phonological Disorders', color: '#ff9800', icon: '🕵️' },
  apraxia: { name: 'Apraxia of Speech', color: '#9c27b0', icon: '🏄' }
};

const ALL_GAMES = [
  { id: 1, name: 'Phoneme Fighter', disease: 'articulation', emoji: '🦁' },
  { id: 2, name: 'Sound Match', disease: 'articulation', emoji: '👂' },
  { id: 3, name: 'Fluency Flow', disease: 'stuttering', emoji: '🌊' },
  { id: 4, name: 'Breath Pacer', disease: 'stuttering', emoji: '🧘' },
  { id: 5, name: 'Word Detective', disease: 'phonological', emoji: '🕵️‍♀️' },
  { id: 6, name: 'Minimal Pairs', disease: 'phonological', emoji: '🃏' },
  { id: 7, name: 'Syllable Surfer', disease: 'apraxia', emoji: '🏄‍♂️' },
  { id: 8, name: 'Sequence Builder', disease: 'apraxia', emoji: '🏗️' }
];

const GAME_COMPONENTS = {
  1: ArticulationGame1,
  2: ArticulationGame2,
  3: StutteringGame1,
  4: StutteringGame2,
  5: PhonoGame1,
  6: PhonoGame2,
  7: ApraxiaGame1,
  8: ApraxiaGame2
};

function TherapistDashboard({ me }) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [requests, setRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [patientData, setPatientData] = useState(null); // Stores progress/assignments
  const [demoGame, setDemoGame] = useState(null); // For game demo mode

  useEffect(() => {
    loadRequests();
  }, []);

  async function loadRequests() {
    const res = await apiGet('/requests', localStorage.getItem('token'));
    if (Array.isArray(res)) setRequests(res);
  }

  async function respondToRequest(id, action) {
    const token = localStorage.getItem('token');
    const res = await apiPost(`/requests/${id}/respond`, { action }, token);
    if (res.ok) {
      loadRequests();
    }
  }

  async function deleteSession(sessionId) {
    if (!window.confirm('Are you sure you want to end therapy with this patient? This cannot be undone.')) return;

    const token = localStorage.getItem('token');
    const res = await apiDelete(`/sessions/${sessionId}`, token);
    if (res.ok) {
      // If the deleted session was selected, deselect it
      if (selectedRequest && selectedRequest._id === sessionId) {
        setSelectedRequest(null);
        setPatientData(null);
      }
      loadRequests();
    } else {
      alert('Failed to delete session');
    }
  }

  async function selectPatient(req) {
    setSelectedRequest(req);
    // Fetch patient specific data (assignments, progress)
    const token = localStorage.getItem('token');
    const res = await apiGet(`/patient-progress/${req.patientId}`, token);
    if (res) {
      setPatientData(res);
    }
  }

  async function assignGame(gameObj) {
    if (!selectedRequest) return;
    const token = localStorage.getItem('token');
    await apiPost('/assign-game', {
      patientId: selectedRequest.patientId,
      gameId: gameObj.id,
      diseaseId: gameObj.diseaseId
    }, token);
    // Reload patient data
    selectPatient(selectedRequest);
  }

  // Helper to prepare chart data
  function getChartData() {
    if (!patientData || !patientData.progress) return [];
    // patientData.progress is an object { "gameId": { attempts, best } }
    // We want an array [{ name: "Game 1", score: 50 }, ...]
    return Object.entries(patientData.progress).map(([key, val]) => {
      const game = ALL_GAMES.find(g => g.id === parseInt(key));
      const gameName = game ? `${game.emoji} ${game.name}` : `Game ${key}`;
      return {
        name: gameName,
        score: val.best || 0,
        attempts: val.attempts || 0
      };
    });
  }

  // Filter requests
  const pendingRequests = requests.filter(r => r.status === 'pending');
  const acceptedPatients = requests.filter(r => r.status === 'accepted');

  return (
    <div className="dashboard-background">
      <div className="container fade-in" style={{ padding: 'var(--spacing-xl) var(--spacing-md)', minHeight: '100vh' }}>

        <div className="glass-card animate-slide-up" style={{ minHeight: '85vh' }}>
          <div className="flex justify-between items-center mb-4" style={{
            borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: 'var(--spacing-md)'
          }}>
            <div>
              <h2 style={{ margin: 0 }}>Therapist Dashboard</h2>
              <p style={{ color: 'var(--text-secondary)', marginTop: 'var(--spacing-xs)' }}>
                Manage your patients and track their progress.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                className={`btn ${activeTab === 'dashboard' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setActiveTab('dashboard')}
              >
                Dashboard
              </button>
              <button
                className={`btn ${activeTab === 'patients' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setActiveTab('patients')}
              >
                Patients
              </button>
              <button
                className={`btn ${activeTab === 'requests' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setActiveTab('requests')}
              >
                Requests ({pendingRequests.length})
              </button>
              <button
                className={`btn ${activeTab === 'games' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setActiveTab('games')}
              >
                Games
              </button>
            </div>
          </div>

          {activeTab === 'dashboard' && (
            <div className="fade-in">
              <h3 className="mb-4">Overview</h3>

              {/* Statistics Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-xl)' }}>
                <div className="glass-card animate-slide-up" style={{ padding: 'var(--spacing-lg)', textAlign: 'center', background: 'linear-gradient(135deg, #ff69b422 0%, #ff69b411 100%)', border: '2px solid #ff69b444' }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: 'var(--spacing-sm)' }}>👥</div>
                  <h2 style={{ margin: 0, color: '#ff69b4', fontSize: '2rem' }}>{acceptedPatients.length}</h2>
                  <p style={{ margin: 'var(--spacing-xs) 0 0 0', color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>Active Patients</p>
                </div>

                <div className="glass-card animate-slide-up" style={{ padding: 'var(--spacing-lg)', textAlign: 'center', background: 'linear-gradient(135deg, #ff980022 0%, #ff980011 100%)', border: '2px solid #ff980044', animationDelay: '0.1s' }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: 'var(--spacing-sm)' }}>📬</div>
                  <h2 style={{ margin: 0, color: '#ff9800', fontSize: '2rem' }}>{pendingRequests.length}</h2>
                  <p style={{ margin: 'var(--spacing-xs) 0 0 0', color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>Pending Requests</p>
                </div>

                <div className="glass-card animate-slide-up" style={{ padding: 'var(--spacing-lg)', textAlign: 'center', background: 'linear-gradient(135deg, #4caf5022 0%, #4caf5011 100%)', border: '2px solid #4caf5044', animationDelay: '0.2s' }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: 'var(--spacing-sm)' }}>🎮</div>
                  <h2 style={{ margin: 0, color: '#4caf50', fontSize: '2rem' }}>{ALL_GAMES.length}</h2>
                  <p style={{ margin: 'var(--spacing-xs) 0 0 0', color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>Available Games</p>
                </div>

                <div className="glass-card animate-slide-up" style={{ padding: 'var(--spacing-lg)', textAlign: 'center', background: 'linear-gradient(135deg, #9c27b022 0%, #9c27b011 100%)', border: '2px solid #9c27b044', animationDelay: '0.3s' }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: 'var(--spacing-sm)' }}>💬</div>
                  <h2 style={{ margin: 0, color: '#9c27b0', fontSize: '2rem' }}>{acceptedPatients.length}</h2>
                  <p style={{ margin: 'var(--spacing-xs) 0 0 0', color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>Active Sessions</p>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="glass-card animate-slide-up" style={{ padding: 'var(--spacing-lg)', marginBottom: 'var(--spacing-xl)', animationDelay: '0.4s' }}>
                <h4 style={{ marginTop: 0 }}>Quick Actions</h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 'var(--spacing-md)' }}>
                  <button
                    className="btn btn-primary"
                    onClick={() => setActiveTab('requests')}
                    style={{ padding: 'var(--spacing-md)', fontSize: 'var(--font-size-md)', display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', justifyContent: 'center' }}
                  >
                    <span style={{ fontSize: '1.5rem' }}>📬</span>
                    View Pending Requests
                  </button>
                  <button
                    className="btn btn-primary"
                    onClick={() => setActiveTab('games')}
                    style={{ padding: 'var(--spacing-md)', fontSize: 'var(--font-size-md)', display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', justifyContent: 'center' }}
                  >
                    <span style={{ fontSize: '1.5rem' }}>🎮</span>
                    Browse Games
                  </button>
                  <button
                    className="btn btn-primary"
                    onClick={() => setActiveTab('patients')}
                    style={{ padding: 'var(--spacing-md)', fontSize: 'var(--font-size-md)', display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', justifyContent: 'center' }}
                  >
                    <span style={{ fontSize: '1.5rem' }}>👥</span>
                    Manage Patients
                  </button>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="glass-card animate-slide-up" style={{ padding: 'var(--spacing-lg)', animationDelay: '0.5s' }}>
                <h4 style={{ marginTop: 0 }}>Recent Activity</h4>
                {acceptedPatients.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)' }}>
                    {acceptedPatients.slice(0, 5).map((patient, idx) => (
                      <div
                        key={patient._id}
                        style={{
                          padding: 'var(--spacing-sm)',
                          background: 'rgba(255,255,255,0.5)',
                          borderRadius: 'var(--radius-md)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 'var(--spacing-sm)',
                          border: '1px solid rgba(0,0,0,0.05)'
                        }}
                      >
                        <div style={{ fontSize: '1.5rem' }}>👤</div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: '500' }}>{patient.patientName}</div>
                          <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>
                            Session started: {new Date(patient.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                        <button
                          className="btn btn-secondary"
                          onClick={() => {
                            setActiveTab('patients');
                            selectPatient(patient);
                          }}
                          style={{ padding: 'var(--spacing-xs) var(--spacing-sm)', fontSize: 'var(--font-size-sm)' }}
                        >
                          View
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: 'var(--spacing-lg)', color: 'var(--text-muted)' }}>
                    <p>No recent activity. Start by accepting patient requests!</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'requests' && (
            <div className="fade-in">
              <h3 className="mb-4">Pending Requests</h3>
              {pendingRequests.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 'var(--spacing-xl)', color: 'var(--text-muted)' }}>
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 'var(--spacing-md)' }}>
                    <EnvelopeIcon />
                  </div>
                  <p>No pending requests.</p>
                </div>
              ) : (
                <div className="grid-auto-fit" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 'var(--spacing-md)' }}>
                  {pendingRequests.map(r => (
                    <div key={r._id} className="glass-card animate-slide-up" style={{ background: 'rgba(255,255,255,0.6)' }}>
                      <h4>{r.patientName}</h4>
                      <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                        Requested: {new Date(r.createdAt).toLocaleDateString()}
                      </p>
                      <div className="flex gap-2 mt-4">
                        <button
                          className="btn btn-primary"
                          onClick={() => respondToRequest(r._id, 'accept')}
                        >
                          Accept
                        </button>
                        <button
                          className="btn btn-secondary"
                          onClick={() => respondToRequest(r._id, 'reject')}
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'patients' && (
            <div className="grid-auto-fit" style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 'var(--spacing-lg)' }}>
              {/* Patient List */}
              <div className="glass-card animate-slide-up" style={{ height: 'fit-content', animationDelay: '0.1s', background: 'rgba(255,255,255,0.5)' }}>
                <div style={{ marginBottom: 'var(--spacing-md)' }}>
                  <h4 style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Total Patients</h4>
                  <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>
                    {acceptedPatients.length}
                  </p>
                </div>
                <h3 className="mb-4">My Patients Sessions</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)' }}>
                  {acceptedPatients.map(r => (
                    <div
                      key={r._id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--spacing-xs)',
                        background: selectedRequest?._id === r._id ? 'var(--primary-color)' : 'rgba(255,255,255,0.5)',
                        borderRadius: 'var(--radius-md)',
                        padding: 'var(--spacing-xs)',
                        color: selectedRequest?._id === r._id ? 'white' : 'var(--text-primary)',
                        transition: 'all 0.2s ease',
                        cursor: 'pointer',
                        border: '1px solid rgba(0,0,0,0.05)'
                      }}
                      onClick={() => selectPatient(r)}
                    >
                      <div
                        className="btn"
                        style={{
                          flex: 1,
                          justifyContent: 'flex-start',
                          background: 'transparent',
                          color: 'inherit',
                          border: 'none',
                          padding: 'var(--spacing-sm)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}
                      >
                        <div style={{ width: '24px', height: '24px' }}>
                          <DoctorIcon />
                        </div>
                        {r.patientName}
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteSession(r._id);
                        }}
                        className="btn btn-danger"
                        style={{ padding: '4px 8px', fontSize: '0.8rem' }}
                        title="End Therapy"
                      >
                        🗑️
                      </button>
                    </div>
                  ))}
                  {acceptedPatients.length === 0 && (
                    <div style={{ color: 'var(--text-muted)', fontStyle: 'italic', textAlign: 'center', padding: 'var(--spacing-lg)' }}>
                      <WelcomeIllustration />
                      <p style={{ marginTop: 'var(--spacing-md)' }}>No active patients.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Patient Details */}
              <div className="glass-card animate-slide-up" style={{ animationDelay: '0.2s', background: 'rgba(255,255,255,0.8)' }}>
                {selectedRequest && patientData ? (
                  <div className="fade-in">
                    <div className="flex justify-between items-center mb-4">
                      <h3 style={{ margin: 0 }}>Managing: {selectedRequest.patientName}</h3>
                    </div>

                    <div className="mb-4">
                      <h4>Progress Analysis</h4>
                      {getChartData().length > 0 ? (
                        <div style={{ height: 300, width: '100%', marginBottom: 'var(--spacing-lg)' }}>
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={getChartData()}>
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
                        <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', marginBottom: 'var(--spacing-lg)' }}>
                          No game data available yet.
                        </p>
                      )}

                      <h4>Assigned Exercises</h4>
                      <div className="flex gap-2" style={{ flexWrap: 'wrap', marginBottom: 'var(--spacing-md)' }}>
                        {patientData.assignedGames && patientData.assignedGames.map((a, i) => (
                          <div key={i} style={{
                            background: 'rgba(255,255,255,0.8)',
                            padding: 'var(--spacing-xs) var(--spacing-sm)',
                            borderRadius: 'var(--radius-full)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 'var(--spacing-xs)',
                            border: '1px solid var(--primary-light)',
                            color: 'var(--primary-dark)',
                            fontWeight: '500'
                          }}>
                            {(() => {
                              const game = ALL_GAMES.find(g => g.id === a.gameId);
                              return <span>{game ? `${game.emoji} ${game.name}` : `Game #${a.gameId}`}</span>;
                            })()}
                            <button
                              onClick={async () => {
                                if (!window.confirm('Remove this game from assigned exercises?')) return;
                                const token = localStorage.getItem('token');
                                const res = await apiPost('/unassign-game', {
                                  patientId: selectedRequest.patientId,
                                  gameId: a.gameId,
                                  diseaseId: a.diseaseId
                                }, token);
                                if (res.ok) {
                                  selectPatient(selectedRequest); // Reload patient data
                                } else {
                                  alert('Failed to remove game');
                                }
                              }}
                              style={{
                                background: 'none',
                                border: 'none',
                                color: 'var(--error-color)',
                                cursor: 'pointer',
                                padding: '2px 4px',
                                fontSize: '0.9rem',
                                fontWeight: 'bold',
                                borderRadius: '50%',
                                width: '20px',
                                height: '20px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                transition: 'all 0.2s'
                              }}
                              onMouseEnter={(e) => e.target.style.background = 'rgba(255,0,0,0.1)'}
                              onMouseLeave={(e) => e.target.style.background = 'none'}
                              title="Remove game"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                        {(!patientData.assignedGames || patientData.assignedGames.length === 0) && (
                          <span style={{ color: 'var(--text-muted)' }}>No active assignments.</span>
                        )}
                      </div>

                      <h4 style={{ marginBottom: 'var(--spacing-md)' }}>Assign New Exercise</h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-lg)' }}>
                        {Object.entries(DISEASE_CATEGORIES).map(([key, category]) => {
                          const categoryGames = ALL_GAMES.filter(g => g.disease === key);
                          return (
                            <div key={key} className="glass-card" style={{
                              padding: 'var(--spacing-md)',
                              background: `linear-gradient(135deg, ${category.color}22 0%, ${category.color}11 100%)`,
                              border: `2px solid ${category.color}44`,
                              borderRadius: 'var(--radius-lg)'
                            }}>
                              <h5 style={{
                                margin: '0 0 var(--spacing-sm) 0',
                                color: category.color,
                                display: 'flex',
                                alignItems: 'center',
                                gap: 'var(--spacing-xs)',
                                fontSize: 'var(--font-size-md)',
                                fontWeight: '600'
                              }}>
                                <span style={{ fontSize: '1.5rem' }}>{category.icon}</span>
                                {category.name}
                              </h5>
                              <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                                gap: 'var(--spacing-sm)'
                              }}>
                                {categoryGames.map(g => {
                                  const isAssigned = patientData.assignedGames?.some(a => a.gameId === g.id);
                                  return (
                                    <button
                                      key={g.id}
                                      onClick={() => assignGame({ id: g.id, diseaseId: key })}
                                      disabled={isAssigned}
                                      className="btn"
                                      style={{
                                        fontSize: 'var(--font-size-sm)',
                                        padding: 'var(--spacing-sm)',
                                        background: isAssigned ? '#e0e0e0' : 'white',
                                        color: isAssigned ? '#999' : category.color,
                                        border: `2px solid ${isAssigned ? '#ccc' : category.color}`,
                                        cursor: isAssigned ? 'not-allowed' : 'pointer',
                                        opacity: isAssigned ? 0.6 : 1,
                                        transition: 'all 0.2s',
                                        fontWeight: '500',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 'var(--spacing-xs)',
                                        justifyContent: 'center'
                                      }}
                                    >
                                      <span style={{ fontSize: '1.2rem' }}>{g.emoji}</span>
                                      {isAssigned ? '✓ ' : '+ '}
                                      {g.name}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div style={{ marginTop: 'var(--spacing-xl)' }}>
                      <h4>Chat</h4>
                      <div style={{ height: '400px', border: '1px solid rgba(0,0,0,0.1)', borderRadius: 'var(--radius-md)', background: 'white' }}>
                        <Chat me={me} roomId={selectedRequest.roomId} />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center" style={{ height: '100%', color: 'var(--text-muted)', flexDirection: 'column' }}>
                    <div style={{ width: '100px', height: '100px', marginBottom: 'var(--spacing-md)', opacity: 0.5 }}>
                      <DoctorIcon />
                    </div>
                    <p>Select a patient to view details</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'games' && (
            <div className="fade-in">
              {demoGame ? (
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h3 style={{ margin: 0 }}>Demo: {demoGame.name}</h3>
                    <button
                      onClick={() => setDemoGame(null)}
                      className="btn btn-secondary"
                    >
                      ← Back to Games
                    </button>
                  </div>
                  <div className="glass-card" style={{ padding: 'var(--spacing-lg)', background: 'rgba(255,255,255,0.9)' }}>
                    {(() => {
                      const GameComponent = GAME_COMPONENTS[demoGame.id];
                      return GameComponent ? (
                        <GameComponent
                          assignmentId="demo"
                          config={{}}
                          isTherapist={true}
                        />
                      ) : (
                        <div style={{ textAlign: 'center', padding: 'var(--spacing-xl)', color: 'var(--text-muted)' }}>
                          <p>Game component not found.</p>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              ) : (
                <div>
                  <h3 className="mb-4">All Games - Try Before Assigning</h3>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--spacing-lg)' }}>
                    Click on any game to try it out and see how it works. This helps you understand the game before assigning it to patients.
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xl)' }}>
                    {Object.entries(DISEASE_CATEGORIES).map(([key, category]) => {
                      const categoryGames = ALL_GAMES.filter(g => g.disease === key);
                      return (
                        <div key={key} className="glass-card animate-slide-up" style={{
                          padding: 'var(--spacing-lg)',
                          background: `linear-gradient(135deg, ${category.color}15 0%, ${category.color}08 100%)`,
                          border: `2px solid ${category.color}33`,
                          borderRadius: 'var(--radius-lg)'
                        }}>
                          <h4 style={{
                            margin: '0 0 var(--spacing-md) 0',
                            color: category.color,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 'var(--spacing-sm)',
                            fontSize: 'var(--font-size-lg)',
                            fontWeight: '600'
                          }}>
                            <span style={{ fontSize: '1.8rem' }}>{category.icon}</span>
                            {category.name}
                          </h4>
                          <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                            gap: 'var(--spacing-md)'
                          }}>
                            {categoryGames.map(game => (
                              <div
                                key={game.id}
                                onClick={() => setDemoGame(game)}
                                className="glass-card"
                                style={{
                                  padding: 'var(--spacing-md)',
                                  background: 'white',
                                  cursor: 'pointer',
                                  transition: 'all 0.3s ease',
                                  border: `2px solid ${category.color}44`,
                                  textAlign: 'center'
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.transform = 'translateY(-4px)';
                                  e.currentTarget.style.boxShadow = `0 8px 16px ${category.color}33`;
                                  e.currentTarget.style.borderColor = category.color;
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.transform = 'translateY(0)';
                                  e.currentTarget.style.boxShadow = '';
                                  e.currentTarget.style.borderColor = `${category.color}44`;
                                }}
                              >
                                <div style={{ fontSize: '2.5rem', marginBottom: 'var(--spacing-sm)' }}>
                                  {game.emoji}
                                </div>
                                <h5 style={{ margin: '0 0 var(--spacing-xs) 0', color: category.color, fontSize: 'var(--font-size-md)' }}>
                                  {game.name}
                                </h5>
                                <div style={{
                                  display: 'inline-block',
                                  padding: 'var(--spacing-xs) var(--spacing-sm)',
                                  background: `${category.color}22`,
                                  borderRadius: 'var(--radius-full)',
                                  fontSize: 'var(--font-size-xs)',
                                  color: category.color,
                                  fontWeight: '500',
                                  marginTop: 'var(--spacing-xs)'
                                }}>
                                  Click to Demo
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default TherapistDashboard;
