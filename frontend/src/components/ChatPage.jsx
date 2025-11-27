import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Chat from './Chat';
import { apiGet } from '../api';

export default function ChatPage() {
    const { sessionId } = useParams();
    const navigate = useNavigate();
    const [session, setSession] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/');
            return;
        }

        // Load session details
        apiGet('/me', token).then(user => {
            if (user && user.sessions) {
                const foundSession = user.sessions.find(s => s._id === sessionId);
                if (foundSession) {
                    setSession(foundSession);
                }
            }
            setLoading(false);
        });
    }, [sessionId, navigate]);

    if (loading) {
        return (
            <div style={{ padding: '50px', textAlign: 'center' }}>
                <p>Loading chat...</p>
            </div>
        );
    }

    if (!session) {
        return (
            <div style={{ padding: '50px', textAlign: 'center' }}>
                <h2>Session not found</h2>
                <button onClick={() => navigate(-1)} className="btn btn-primary">
                    ← Go Back
                </button>
            </div>
        );
    }

    return (
        <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
            <div style={{
                padding: '15px 20px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                gap: '15px'
            }}>
                <button
                    onClick={() => navigate(-1)}
                    className="btn btn-secondary"
                    style={{ background: 'rgba(255,255,255,0.2)', border: 'none' }}
                >
                    ← Back
                </button>
                <h2 style={{ margin: 0, fontSize: '20px' }}>
                    Chat Session
                </h2>
            </div>
            <div style={{ flex: 1, overflow: 'hidden' }}>
                <Chat sessionId={sessionId} />
            </div>
        </div>
    );
}
