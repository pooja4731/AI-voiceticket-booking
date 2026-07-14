import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useVoice from '../hooks/useVoice';
import toast from 'react-hot-toast';
import './SearchPage.css';

const CITIES = ['Chennai', 'Bangalore', 'Hyderabad', 'Mumbai', 'Delhi', 'Pune', 'Coimbatore', 'Kolkata', 'Ahmedabad', 'Jaipur', 'Agra', 'Surat'];

const getTodayStr = () => new Date().toISOString().split('T')[0];

const SearchPage = ({ user, setBookingData }) => {
  const navigate = useNavigate();
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [date, setDate] = useState(getTodayStr());
  const [voicePhase, setVoicePhase] = useState(null);
  const { speak, listen, listenAndSpeak, isListening, isSpeaking, isSupported } = useVoice();

  useEffect(() => {
    setTimeout(() => {
      speak(`Welcome ${user?.name || 'back'}! Where would you like to travel today?`);
    }, 600);
  }, []);

  const matchCity = (spoken) => {
    const lower = spoken.toLowerCase();
    return CITIES.find(c => lower.includes(c.toLowerCase())) || null;
  };

  const startVoiceSearch = () => {
    if (!isSupported) {
      toast.error('Voice not supported. Please use Chrome.');
      return;
    }

    setVoicePhase('source');
    listenAndSpeak('Please say your source city.', (result) => {
      const city = matchCity(result);
      if (city) {
        setSource(city);
        setVoicePhase('destination');
        listenAndSpeak(`Got it, ${city}. Now say your destination city.`, (result2) => {
          const city2 = matchCity(result2);
          if (city2) {
            setDestination(city2);
            setVoicePhase('date');
            speak(`Great! You're going from ${city} to ${city2}. I'll use today's date. Searching for buses now.`, () => {
              setVoicePhase(null);
              setBookingData({ source: city, destination: city2, date: getTodayStr() });
              navigate('/buses', { state: { source: city, destination: city2, date: getTodayStr() } });
            });
          } else {
            setVoicePhase(null);
            speak(`I couldn't recognize the destination. Please select manually.`);
            toast.error('Could not recognize destination city');
          }
        });
      } else {
        setVoicePhase(null);
        speak('I couldn\'t recognize the source city. Please select manually.');
        toast.error('Could not recognize source city');
      }
    });
  };

  const handleSearch = () => {
    if (!source || !destination) {
      toast.error('Please select source and destination');
      speak('Please select source and destination first.');
      return;
    }
    if (source === destination) {
      toast.error('Source and destination cannot be same');
      return;
    }
    setBookingData({ source, destination, date });
    navigate('/buses', { state: { source, destination, date } });
  };

  const swapCities = () => {
    setSource(destination);
    setDestination(source);
  };

  return (
    <div className="search-page">
      <div className="search-hero">
        <div className="search-hero-bg">
          <div className="hero-orb h1"></div>
          <div className="hero-orb h2"></div>
        </div>
        <div className="search-hero-content">
          <p className="search-greeting">Hello, {user?.name?.split(' ')[0] || 'Traveler'} 👋</p>
          <h1 className="search-title">Where are you<br /><span>headed today?</span></h1>
          <p className="search-sub">Search from 500+ buses across India</p>
        </div>
      </div>

      <div className="page-container">
        <div className="search-card">
          {voicePhase && (
            <div className="voice-indicator">
              <div className="vi-dot"></div>
              <span>
                {isListening ? `🎤 Listening for ${voicePhase}...` :
                  isSpeaking ? '🔊 Speaking...' : `Voice mode: ${voicePhase}`}
              </span>
            </div>
          )}

          <div className="search-fields">
            <div className="field-wrap">
              <div className="input-group">
                <label>From</label>
                <div className="city-select-wrap">
                  <span className="city-icon">📍</span>
                  <select className="input-field city-select" value={source} onChange={e => setSource(e.target.value)}>
                    <option value="">Select Source</option>
                    {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
            </div>

            <button className="swap-btn" onClick={swapCities} title="Swap cities">⇄</button>

            <div className="field-wrap">
              <div className="input-group">
                <label>To</label>
                <div className="city-select-wrap">
                  <span className="city-icon">🏁</span>
                  <select className="input-field city-select" value={destination} onChange={e => setDestination(e.target.value)}>
                    <option value="">Select Destination</option>
                    {CITIES.filter(c => c !== source).map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
            </div>

            <div className="field-wrap">
              <div className="input-group">
                <label>Travel Date</label>
                <div className="city-select-wrap">
                  <span className="city-icon">📅</span>
                  <input
                    type="date"
                    className="input-field"
                    value={date}
                    min={getTodayStr()}
                    onChange={e => setDate(e.target.value)}
                    style={{ paddingLeft: 44 }}
                  />
                </div>
              </div>
            </div>

            <button className="btn btn-primary btn-lg search-btn" onClick={handleSearch}>
              🔍 Search Buses
            </button>
          </div>

          {isSupported && (
            <div className="voice-search-area">
              <div className="vsa-divider"><span>or</span></div>
              <button
                className={`voice-search-btn ${isListening ? 'listening' : ''} ${isSpeaking ? 'speaking' : ''}`}
                onClick={startVoiceSearch}
                disabled={isListening || isSpeaking}
              >
                <div className="vsb-icon">{isListening ? '🎤' : isSpeaking ? '🔊' : '🎙️'}</div>
                <div>
                  <div className="vsb-title">Search with Voice</div>
                  <div className="vsb-sub">Say source and destination</div>
                </div>
                {(isListening || isSpeaking) && <div className="vsb-pulse"></div>}
              </button>
            </div>
          )}
        </div>

        <div className="popular-routes">
          <h3>Popular Routes</h3>
          <div className="routes-grid">
            {[
              { from: 'Chennai', to: 'Bangalore', emoji: '🏙️' },
              { from: 'Mumbai', to: 'Pune', emoji: '🌊' },
              { from: 'Delhi', to: 'Agra', emoji: '🏛️' },
              { from: 'Chennai', to: 'Hyderabad', emoji: '💎' },
            ].map(route => (
              <button key={route.from + route.to} className="route-card"
                onClick={() => {
                  setSource(route.from);
                  setDestination(route.to);
                  setBookingData({ source: route.from, destination: route.to, date });
                  navigate('/buses', { state: { source: route.from, destination: route.to, date } });
                }}>
                <span className="route-emoji">{route.emoji}</span>
                <div className="route-info">
                  <span className="route-from">{route.from}</span>
                  <span className="route-arrow">→</span>
                  <span className="route-to">{route.to}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchPage;
