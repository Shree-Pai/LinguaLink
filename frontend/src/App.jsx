import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import Auth from './components/Auth';
import PatientDashboard from './components/PatientDashboard';
import TherapistDashboard from './components/TherapistDashboard';
import GamePage from './components/GamePage';
import ChatPage from './components/ChatPage';
import { apiGet } from './api';
import './App.css';

function App() {
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const token = localStorage.getItem('token');
    async function load() {
      if (!token) {
        setLoading(false);
        return;
      }
      const res = await apiGet('/me', token);
      if (res && res._id) {
        setMe(res);
      } else {
        localStorage.removeItem('token');
      }
      setLoading(false);
    }
    load();
  }, []);

  function logout() {
    localStorage.removeItem('token');
    setMe(null);
    navigate('/');
  }

  const refreshUser = () => {
    const token = localStorage.getItem('token');
    if (token) {
      apiGet('/me', token).then(r => setMe(r));
    }
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '20px',
        color: '#666'
      }}>
        Loading...
      </div>
    );
  }

  // Protected route wrapper
  const ProtectedRoute = ({ children, requiredRole }) => {
    if (!me) {
      return <Navigate to="/" replace />;
    }
    if (requiredRole && me.role !== requiredRole) {
      return <Navigate to={me.role === 'patient' ? '/patient' : '/therapist'} replace />;
    }
    return children;
  };

  return (
    <div className="app-container">
      {me && location.pathname !== `/chat/${location.pathname.split('/')[2]}` && (
        <header className="navbar">
          <div className="navbar-brand">
            <h1 className="brand-title">
              🗣️ LinguaLink
            </h1>
            <div className="brand-subtitle">
              {me.role === 'patient' ? 'Patient Portal' : 'Therapist Portal'}
            </div>
          </div>
          <button
            onClick={logout}
            className="btn btn-primary"
          >
            Logout
          </button>
        </header>
      )}

      {me ? (
        <main className={location.pathname.startsWith('/chat/') ? '' : 'main-content fade-in'}>
          <Routes>
            {/* Auth Route */}
            <Route
              path="/"
              element={
                <Navigate to={me.role === 'patient' ? '/patient' : '/therapist'} replace />
              }
            />

            {/* Patient Routes */}
            <Route
              path="/patient"
              element={
                <ProtectedRoute requiredRole="patient">
                  <PatientDashboard me={me} onUpdate={refreshUser} />
                </ProtectedRoute>
              }
            />

            {/* Therapist Routes */}
            <Route
              path="/therapist"
              element={
                <ProtectedRoute requiredRole="therapist">
                  <TherapistDashboard me={me} onUpdate={refreshUser} />
                </ProtectedRoute>
              }
            />

            {/* Game Route */}
            <Route
              path="/game/:gameId"
              element={
                <ProtectedRoute>
                  <GamePage />
                </ProtectedRoute>
              }
            />

            {/* Chat Route */}
            <Route
              path="/chat/:sessionId"
              element={
                <ProtectedRoute>
                  <ChatPage />
                </ProtectedRoute>
              }
            />

            {/* Catch all - redirect to home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      ) : (
        <Routes>
          <Route
            path="/"
            element={
              <Auth onAuth={() => {
                const token = localStorage.getItem('token');
                if (token) {
                  apiGet('/me', token).then(r => {
                    setMe(r);
                    navigate(r.role === 'patient' ? '/patient' : '/therapist');
                  });
                }
              }} />
            }
          />
          {/* Catch all - redirect to home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      )}
    </div>
  );
}

export default App;
