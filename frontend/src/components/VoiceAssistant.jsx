import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useVoice from '../hooks/useVoice';
import './VoiceAssistant.css';

const VoiceAssistant = ({ user, bookingData }) => {
  const navigate = useNavigate();
  const { isListening, isSpeaking, speak, listen, listenAndSpeak, isSupported } = useVoice();
  const [expanded, setExpanded] = useState(false);
  const [message, setMessage] = useState('How can I help you?');
  const [history, setHistory] = useState([]);

  const addHistory = (who, text) => {
    setHistory(prev => [...prev.slice(-5), { who, text, time: new Date() }]);
  };

  const handleVoiceCommand = (cmd) => {
    addHistory('user', cmd);

    if (cmd.includes('search') || cmd.includes('book') || cmd.includes('find bus')) {
      setMessage('Going to search page...');
      addHistory('bot', 'Taking you to the search page!');
      speak('Sure! Let me take you to the search page.');
      setTimeout(() => navigate('/search'), 1500);
    } else if (cmd.includes('my booking') || cmd.includes('my ticket') || cmd.includes('booking history')) {
      setMessage('Opening your bookings...');
      addHistory('bot', 'Opening your bookings!');
      speak('Opening your bookings.');
      setTimeout(() => navigate('/my-bookings'), 1500);
    } else if (cmd.includes('logout') || cmd.includes('sign out')) {
      setMessage('Logging out...');
      addHistory('bot', 'Goodbye! See you soon.');
      speak('Goodbye! See you soon.');
    } else if (cmd.includes('help')) {
      const helpText = 'You can say: search bus, my bookings, go to search, or ask me anything about your booking.';
      setMessage(helpText);
      addHistory('bot', helpText);
      speak(helpText);
    } else {
      const resp = `I heard you say: ${cmd}. You can say search bus, my bookings, or help for assistance.`;
      setMessage(resp);
      addHistory('bot', resp);
      speak(resp);
    }
  };

  const startListening = () => {
    if (!isSupported) {
      alert('Speech recognition is not supported in your browser. Please use Chrome.');
      return;
    }
    setMessage('Listening...');
    listen(handleVoiceCommand, (err) => {
      setMessage(`Error: ${err}. Please try again.`);
    });
  };

  if (!isSupported) return null;

  return (
    <div className={`voice-assistant ${expanded ? 'expanded' : ''}`}>
      {expanded && (
        <div className="va-panel">
          <div className="va-header">
            <div className="va-title">
              <div className="va-dot"></div>
              <span>Voice Assistant</span>
            </div>
            <button className="va-close" onClick={() => setExpanded(false)}>✕</button>
          </div>

          <div className="va-history">
            {history.length === 0 && (
              <div className="va-empty">Say something to get started...</div>
            )}
            {history.map((h, i) => (
              <div key={i} className={`va-bubble ${h.who}`}>
                <span className="va-who">{h.who === 'user' ? '🎤 You' : '🤖 Bot'}</span>
                <p>{h.text}</p>
              </div>
            ))}
          </div>

          <div className="va-status">
            {isListening && <span className="va-pulse">🎤 Listening...</span>}
            {isSpeaking && <span className="va-speaking">🔊 Speaking...</span>}
            {!isListening && !isSpeaking && <span>{message}</span>}
          </div>

          <div className="va-actions">
            <button
              className={`va-listen-btn ${isListening ? 'listening' : ''}`}
              onClick={startListening}
              disabled={isListening || isSpeaking}
            >
              {isListening ? '🎤 Listening...' : '🎤 Speak Command'}
            </button>
          </div>

          <div className="va-commands">
            <p>Try saying:</p>
            <div className="va-chips">
              {['Search bus', 'My bookings', 'Help'].map(c => (
                <button key={c} className="va-chip" onClick={() => handleVoiceCommand(c.toLowerCase())}>
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <button
        className={`va-toggle ${isListening ? 'listening' : ''} ${isSpeaking ? 'speaking' : ''}`}
        onClick={() => setExpanded(!expanded)}
        title="Voice Assistant"
      >
        {isListening ? '🎤' : isSpeaking ? '🔊' : '🤖'}
        {(isListening || isSpeaking) && <div className="va-ring"></div>}
      </button>
    </div>
  );
};

export default VoiceAssistant;
