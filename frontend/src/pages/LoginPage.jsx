import React, { useState, useEffect } from 'react';
import { authAPI } from '../services/api';
import useVoice from '../hooks/useVoice';
import toast from 'react-hot-toast';
import './LoginPage.css';

const LoginPage = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [voiceStep, setVoiceStep] = useState(null);
  const { speak, listen, isListening, isSpeaking, isSupported } = useVoice();

  useEffect(() => {
    const savedEmail = localStorage.getItem('busBookingEmail');
    if (savedEmail) setEmail(savedEmail);
    setTimeout(() => {
      speak('Welcome to VoiceBus, the AI powered bus booking system. Please login to continue.');
    }, 500);
  }, []);

  const handleLogin = async (e) => {
    e?.preventDefault();
    if (!email || !password) {
      toast.error('Please enter email and password');
      return;
    }
    setLoading(true);
    try {
      const res = await authAPI.login(email, password);
      localStorage.setItem('busBookingEmail', email);
      toast.success('Login successful!');
      speak('Login successful! Welcome back.');
      onLogin(res.data.user);
    } catch (err) {
      const msg = err.response?.data?.detail || 'Login failed. Please try again.';
      toast.error(msg);
      speak(msg);
    } finally {
      setLoading(false);
    }
  };

  const startVoiceLogin = () => {
    if (!isSupported) {
      toast.error('Voice not supported. Please use Chrome browser.');
      return;
    }
    setVoiceStep('email');
    speak('Please say your email address.', () => {
      listen((emailResult) => {
        const cleanEmail = emailResult.replace(/\s/g, '').replace('at', '@').replace('dot', '.');
        setEmail(cleanEmail);
        setVoiceStep('password');
        speak(`Got it. Now please say your password.`, () => {
          listen((passResult) => {
            setPassword(passResult);
            setVoiceStep('confirm');
            speak('Got your credentials. Logging you in now.', () => {
              setVoiceStep(null);
            });
          });
        });
      });
    });
  };

  return (
    <div className="login-page">
      <div className="login-bg">
        <div className="bg-orb orb1"></div>
        <div className="bg-orb orb2"></div>
        <div className="bg-orb orb3"></div>
      </div>

      <div className="login-container">
        <div className="login-left">
          <div className="login-hero">
            <div className="hero-bus">🚌</div>
            <h1 className="hero-title">
              Travel Smart<br />
              <span>Book Smarter</span>
            </h1>
            <p className="hero-sub">AI-powered voice booking. Just speak and we handle the rest.</p>
            <div className="hero-features">
              {['🎤 Full Voice Control', '🎫 Instant Tickets', '💺 Real-time Seats', '⭐ Verified Buses'].map(f => (
                <div key={f} className="hero-feature">{f}</div>
              ))}
            </div>
          </div>
        </div>

        <div className="login-right">
          <div className="login-card">
            <div className="login-logo">
              <span className="logo-icon">🚌</span>
              <span className="logo-text">VoiceBus</span>
            </div>
            <h2 className="login-title">Welcome back</h2>
            <p className="login-sub">Login to book your journey</p>

            {voiceStep && (
              <div className="voice-status">
                {isListening && <div className="vs-listening">🎤 Listening for {voiceStep}...</div>}
                {isSpeaking && <div className="vs-speaking">🔊 Speaking...</div>}
              </div>
            )}

            <form onSubmit={handleLogin} className="login-form">
              <div className="input-group">
                <label>Email Address</label>
                <input
                  type="email"
                  className="input-field"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </div>
              <div className="input-group">
                <label>Password</label>
                <input
                  type="password"
                  className="input-field"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Your password"
                  autoComplete="current-password"
                />
              </div>

              <button type="submit" className="btn btn-primary btn-lg login-btn" disabled={loading}>
                {loading ? <span className="loading-spinner" style={{width:20,height:20,borderWidth:2}}></span> : null}
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            {isSupported && (
              <button
                className={`voice-login-btn ${isListening ? 'listening' : ''}`}
                onClick={startVoiceLogin}
                disabled={isListening || isSpeaking}
              >
                <span className="vlb-icon">🎤</span>
                <div>
                  <div className="vlb-title">Login with Voice</div>
                  <div className="vlb-sub">Say your credentials aloud</div>
                </div>
              </button>
            )}

            <p className="login-note">
              New user? Just enter any email and password to create an account automatically.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
