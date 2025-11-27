import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import { apiGet } from '../api';

function Chat({ me, roomId }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const socketRef = useRef(null);

  // 1. Fetch Chat History
  useEffect(() => {
    if (!roomId) return;
    async function loadHistory() {
      const token = localStorage.getItem('token');
      const history = await apiGet(`/chats/${roomId}`, token);
      if (Array.isArray(history)) {
        setMessages(history);
      }
    }
    loadHistory();
  }, [roomId]);

  // 2. Connect Socket
  useEffect(() => {
    const newSocket = io('http://localhost:4000', {
      auth: { token: localStorage.getItem('token') }
    });

    if (roomId) {
      newSocket.emit('join', { roomId });
    }

    newSocket.on('message', (msg) => {
      setMessages(prev => {
        const exists = prev.find(p => p._id === msg._id || (p.timestamp === msg.timestamp && p.text === msg.text));
        if (exists) return prev;
        return [...prev, msg];
      });
    });

    socketRef.current = newSocket;
    return () => newSocket.disconnect();
  }, [roomId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  function scrollToBottom() {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  function sendMessage(e) {
    e.preventDefault();
    if (input.trim() && socketRef.current) {
      socketRef.current.emit('message', { roomId, text: input });
      setInput('');
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'rgba(255,255,255,0.4)', backdropFilter: 'blur(5px)', position: 'relative', overflow: 'hidden' }}>
      {/* Speech Bubbles */}
      <div className="animate-float" style={{ position: 'absolute', top: '15%', left: '5%', zIndex: 0, opacity: 0.08, animationDelay: '0s' }}>
        <svg width="60" height="60"><rect x="5" y="10" width="45" height="30" rx="8" fill="var(--primary-color)" /><path d="M 15 40 L 20 50 L 25 40 Z" fill="var(--primary-color)" /></svg>
      </div>
      <div className="animate-float" style={{ position: 'absolute', bottom: '25%', right: '8%', zIndex: 0, opacity: 0.07, animationDelay: '1.5s' }}>
        <svg width="50" height="50"><rect x="5" y="5" width="40" height="25" rx="6" fill="var(--secondary-color)" /><path d="M 35 30 L 40 38 L 30 30 Z" fill="var(--secondary-color)" /></svg>
      </div>
      <div className="animate-float" style={{ position: 'absolute', top: '70%', left: '15%', zIndex: 0, opacity: 0.06, animationDelay: '3s' }}>
        <svg width="45" height="45"><rect x="3" y="8" width="35" height="22" rx="5" fill="var(--accent-color)" /><path d="M 12 30 L 16 38 L 20 30 Z" fill="var(--accent-color)" /></svg>
      </div>

      {/* Sound Waves */}
      <div className="animate-pulse" style={{ position: 'absolute', top: '40%', right: '15%', zIndex: 0, opacity: 0.06, animationDelay: '2s' }}>
        <svg width="40" height="40"><path d="M 10 20 Q 15 10 20 20 T 30 20" stroke="var(--accent-color)" strokeWidth="2" fill="none" /><path d="M 8 20 Q 15 5 22 20 T 32 20" stroke="var(--accent-color)" strokeWidth="2" fill="none" opacity="0.5" /></svg>
      </div>

      {/* Hearts */}
      <div className="animate-float" style={{ position: 'absolute', top: '25%', right: '5%', zIndex: 0, opacity: 0.08, animationDelay: '4s' }}>
        <svg width="30" height="30"><path d="M15,27 C15,27 3,18 3,10 C3,6 6,3 9,3 C12,3 15,6 15,6 C15,6 18,3 21,3 C24,3 27,6 27,10 C27,18 15,27 15,27 Z" fill="#FF6584" /></svg>
      </div>

      {/* Stars */}
      <div className="animate-pulse" style={{ position: 'absolute', top: '10%', right: '20%', zIndex: 0, opacity: 0.1, animationDelay: '1s' }}>
        <svg width="25" height="25"><path d="M 12 2 L 14 10 L 22 10 L 16 15 L 18 23 L 12 18 L 6 23 L 8 15 L 2 10 L 10 10 Z" fill="#FFD700" /></svg>
      </div>

      {/* Message Icon */}
      <div className="animate-float" style={{ position: 'absolute', top: '60%', left: '10%', zIndex: 0, opacity: 0.07, animationDelay: '3s' }}>
        <svg width="45" height="45"><circle cx="22" cy="22" r="18" fill="var(--primary-light)" /><text x="22" y="28" fontSize="20" textAnchor="middle" fill="white">💬</text></svg>
      </div>

      {/* Typing Dots */}
      <div className="animate-bounce" style={{ position: 'absolute', bottom: '35%', left: '12%', zIndex: 0, opacity: 0.08, animationDelay: '0.5s' }}>
        <svg width="35" height="15"><circle cx="7" cy="7" r="4" fill="var(--secondary-color)" /><circle cx="17" cy="7" r="4" fill="var(--secondary-color)" opacity="0.7" /><circle cx="27" cy="7" r="4" fill="var(--secondary-color)" opacity="0.5" /></svg>
      </div>

      {/* Sparkles */}
      <div className="animate-pulse" style={{ position: 'absolute', top: '50%', left: '25%', zIndex: 0, opacity: 0.12, animationDelay: '2.5s' }}>
        <svg width="20" height="20"><path d="M 10 0 L 11 9 L 20 10 L 11 11 L 10 20 L 9 11 L 0 10 L 9 9 Z" fill="var(--primary-color)" /></svg>
      </div>
      <div className="animate-pulse" style={{ position: 'absolute', bottom: '15%', right: '25%', zIndex: 0, opacity: 0.1, animationDelay: '4.5s' }}>
        <svg width="18" height="18"><path d="M 9 0 L 10 8 L 18 9 L 10 10 L 9 18 L 8 10 L 0 9 L 8 8 Z" fill="var(--secondary-color)" /></svg>
      </div>

      {/* Smiley */}
      <div className="animate-float" style={{ position: 'absolute', bottom: '50%', right: '30%', zIndex: 0, opacity: 0.06, animationDelay: '5s' }}>
        <svg width="35" height="35"><circle cx="17" cy="17" r="15" fill="var(--accent-color)" /><circle cx="12" cy="14" r="2" fill="white" /><circle cx="22" cy="14" r="2" fill="white" /><path d="M 10 20 Q 17 25 24 20" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
      </div>

      {/* Music Note */}
      <div className="animate-bounce" style={{ position: 'absolute', top: '35%', left: '30%', zIndex: 0, opacity: 0.07, animationDelay: '3.5s' }}>
        <svg width="30" height="30"><path d="M 10 20 Q 10 15 15 15 L 15 5 L 20 3 L 20 15 Q 20 20 15 20 Q 10 20 10 20 Z" fill="var(--primary-dark)" /></svg>
      </div>

      {/* Small circles */}
      <div className="animate-float" style={{ position: 'absolute', top: '80%', right: '40%', zIndex: 0, opacity: 0.05, animationDelay: '6s' }}>
        <svg width="15" height="15"><circle cx="7" cy="7" r="6" fill="var(--primary-light)" /></svg>
      </div>
      <div className="animate-pulse" style={{ position: 'absolute', top: '20%', left: '40%', zIndex: 0, opacity: 0.06, animationDelay: '7s' }}>
        <svg width="12" height="12"><circle cx="6" cy="6" r="5" fill="var(--secondary-color)" /></svg>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: 'var(--spacing-md)', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)', position: 'relative', zIndex: 1 }}>
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: 'var(--spacing-xl)' }}>
            <div className="animate-float" style={{ fontSize: '2rem', marginBottom: 'var(--spacing-sm)' }}>💬</div>
            <p>Start the conversation!</p>
          </div>
        )}

        {messages.map((m, i) => {
          const senderName = m.senderName || m.sender;
          const isMe = senderName === (me.name || me.email);
          const initial = (senderName || '?')[0].toUpperCase();

          return (
            <div key={i} className="animate-slide-up" style={{ alignSelf: isMe ? 'flex-end' : 'flex-start', maxWidth: '80%', display: 'flex', flexDirection: isMe ? 'row-reverse' : 'row', alignItems: 'flex-end', gap: '8px' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: isMe ? 'var(--primary-dark)' : 'var(--secondary-color)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 'bold', flexShrink: 0, boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>{initial}</div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start' }}>
                <div style={{ background: isMe ? 'linear-gradient(135deg, var(--primary-color), var(--primary-dark))' : 'rgba(255, 255, 255, 0.8)', color: isMe ? 'white' : 'var(--text-primary)', padding: '10px 16px', borderRadius: '16px', borderBottomRightRadius: isMe ? '4px' : '16px', borderBottomLeftRadius: isMe ? '16px' : '4px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', backdropFilter: isMe ? 'none' : 'blur(4px)', border: isMe ? 'none' : '1px solid rgba(255,255,255,0.5)' }}>{m.text}</div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', marginTop: '4px', opacity: 0.8, padding: '0 4px' }}>{new Date(m.createdAt || m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={sendMessage} style={{ padding: 'var(--spacing-md)', background: 'rgba(255,255,255,0.6)', backdropFilter: 'blur(10px)', borderTop: '1px solid rgba(0,0,0,0.05)', display: 'flex', gap: 'var(--spacing-sm)', alignItems: 'center', position: 'relative', zIndex: 1 }}>
        <input className="input-field" value={input} onChange={e => setInput(e.target.value)} placeholder="Type a message..." style={{ flex: 1, borderRadius: '24px', border: '1px solid rgba(0,0,0,0.1)', padding: '10px 16px', background: 'rgba(255,255,255,0.8)' }} />
        <button type="submit" className="btn btn-primary" style={{ borderRadius: '50%', width: '42px', height: '42px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 6px rgba(108, 99, 255, 0.3)' }}>➤</button>
      </form>
    </div>
  );
}

export default Chat;
