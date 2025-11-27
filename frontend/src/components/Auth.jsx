import React, { useState } from 'react';
import { apiPost } from '../api';
import AnimatedCharacter from './AnimatedCharacter';

function Auth({ onAuth }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('patient');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    // Validate passwords match during registration
    if (!isLogin && password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const endpoint = isLogin ? '/login' : '/register';
      const body = isLogin
        ? { email, password }
        : { email, password, role, name };

      const res = await apiPost(endpoint, body);
      if (res.token) {
        localStorage.setItem('token', res.token);
        onAuth();
      } else {
        setError(res.error || 'Authentication failed');
      }
    } catch (err) {
      setError('Network error or server down');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-dark) 100%)',
      margin: 0,
      padding: 0,
      overflow: 'hidden',
      overflowY: 'auto'
    }}>
      {/* Animated Background Shapes */}
      <div className="floating-shape animate-float" style={{
        width: '300px', height: '300px', background: 'white', top: '-50px', left: '-50px', animationDelay: '0s'
      }} />
      <div className="floating-shape animate-float" style={{
        width: '200px', height: '200px', background: 'var(--secondary-color)', bottom: '10%', right: '-50px', animationDelay: '1s'
      }} />
      <div className="floating-shape animate-float" style={{
        width: '150px', height: '150px', background: 'var(--accent-color)', top: '20%', right: '20%', animationDelay: '2s'
      }} />

      <div className="card animate-slide-up" style={{
        width: '100%', maxWidth: '450px', padding: 'var(--spacing-xl)', position: 'relative', zIndex: 1,
        backdropFilter: 'blur(10px)', background: 'rgba(255, 255, 255, 0.95)'
      }}>
        <div className="text-center mb-4">
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 'var(--spacing-sm)' }}>
            <AnimatedCharacter />
          </div>
          <h1 style={{
            fontSize: '2.5rem',
            marginBottom: 'var(--spacing-xs)',
            background: '-webkit-linear-gradient(45deg, var(--primary-color), var(--secondary-color))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontWeight: '800'
          }}>
            LinguaLink
          </h1>
          <h2 style={{ fontSize: 'var(--font-size-xl)', marginBottom: 'var(--spacing-xs)', color: 'var(--text-primary)' }}>
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            {isLogin ? 'Sign in to continue your journey' : 'Start your speech therapy journey today'}
          </p>
        </div>

        {error && (
          <div className="animate-slide-up" style={{
            background: '#FED7D7',
            color: '#C53030',
            padding: 'var(--spacing-sm)',
            borderRadius: 'var(--radius-md)',
            marginBottom: 'var(--spacing-md)',
            textAlign: 'center',
            fontSize: 'var(--font-size-sm)'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
          {!isLogin && (
            <div className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
              <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontWeight: '600', fontSize: 'var(--font-size-sm)' }}>
                Full Name
              </label>
              <input
                className="input-field"
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Enter your full name"
                required
              />
            </div>
          )}

          <div className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontWeight: '600', fontSize: 'var(--font-size-sm)' }}>
              Email Address
            </label>
            <input
              className="input-field"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontWeight: '600', fontSize: 'var(--font-size-sm)' }}>
              Password
            </label>
            <input
              className="input-field"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          {!isLogin && (
            <div className="animate-slide-up" style={{ animationDelay: '0.35s' }}>
              <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontWeight: '600', fontSize: 'var(--font-size-sm)' }}>
                Confirm Password
              </label>
              <input
                className="input-field"
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                required
              />
            </div>
          )}

          {!isLogin && (
            <div className="animate-slide-up" style={{ animationDelay: '0.45s' }}>
              <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontWeight: '600', fontSize: 'var(--font-size-sm)' }}>
                I am a...
              </label>
              <div style={{ display: 'flex', gap: 'var(--spacing-md)' }}>
                <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', padding: '8px', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', flex: 1 }}>
                  <input
                    type="radio"
                    name="role"
                    value="patient"
                    checked={role === 'patient'}
                    onChange={() => setRole('patient')}
                    style={{ marginRight: 'var(--spacing-xs)' }}
                  />
                  Patient 👤
                </label>
                <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', padding: '8px', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', flex: 1 }}>
                  <input
                    type="radio"
                    name="role"
                    value="therapist"
                    checked={role === 'therapist'}
                    onChange={() => setRole('therapist')}
                    style={{ marginRight: 'var(--spacing-xs)' }}
                  />
                  Therapist 👨‍⚕️
                </label>
              </div>
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary animate-slide-up"
            disabled={loading}
            style={{ width: '100%', marginTop: 'var(--spacing-sm)', animationDelay: '0.55s' }}
          >
            {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
          </button>
        </form>

        <div className="text-center mt-4 animate-slide-up" style={{ animationDelay: '0.65s' }}>
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
              setConfirmPassword('');
            }}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--primary-color)',
              textDecoration: 'underline',
              cursor: 'pointer',
              fontSize: 'var(--font-size-sm)'
            }}
          >
            {isLogin ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Auth;
