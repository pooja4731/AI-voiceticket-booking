import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { busAPI } from '../services/api';
import useVoice from '../hooks/useVoice';
import StarRating from '../components/StarRating';
import toast from 'react-hot-toast';
import './BusListPage.css';

const BusListPage = ({ bookingData, setBookingData }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const { speak, listen, isListening, isSpeaking, isSupported } = useVoice();

  const { source, destination, date } = location.state || bookingData || {};

  useEffect(() => {
    if (!source || !destination) {
      navigate('/search');
      return;
    }
    fetchBuses();
  }, []);

  const fetchBuses = async () => {
    setLoading(true);
    try {
      const res = await busAPI.search(source, destination, date);
      setBuses(res.data.buses || []);
      if (res.data.buses?.length === 0) {
        speak(`No buses found from ${source} to ${destination}. Please try a different route.`);
      } else {
        speak(`Found ${res.data.buses.length} buses from ${source} to ${destination}. You can select one or say "select first bus" or "select second bus".`);
      }
    } catch {
      toast.error('Failed to fetch buses');
      speak('Failed to fetch buses. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const filteredBuses = buses.filter(b => filter === 'all' || b.bus_type.toLowerCase() === filter);

  const selectBus = (bus) => {
    setBookingData(prev => ({ ...prev, bus, source, destination, date }));
    speak(`Great! You selected ${bus.bus_name}. ${bus.bus_type} bus at ${bus.departure_time}. Price is ${bus.price} rupees. Now choose your seat.`);
    setTimeout(() => navigate('/seats'), 1500);
  };

  const startVoiceSelect = () => {
    if (!isSupported) return;
    speak('Which bus would you like to select? Say "first", "second", "third" etc.', () => {
      listen((result) => {
        const ordinals = ['first', 'second', 'third', 'fourth', 'fifth'];
        const idx = ordinals.findIndex(o => result.includes(o));
        if (idx >= 0 && filteredBuses[idx]) {
          selectBus(filteredBuses[idx]);
        } else {
          speak('I could not identify that bus. Please tap to select.');
          toast.error('Could not identify bus selection');
        }
      });
    });
  };

  return (
    <div className="page-container">
      <div className="bus-list-header">
        <div>
          <div className="route-breadcrumb">
            <span>{source}</span>
            <span className="bc-arrow">→</span>
            <span>{destination}</span>
            <span className="bc-date">• {date}</span>
          </div>
          <h2 className="bl-title">{loading ? 'Searching...' : `${filteredBuses.length} Buses Found`}</h2>
        </div>
        {isSupported && (
          <button className={`btn btn-secondary voice-select-btn ${isListening ? 'active' : ''}`}
            onClick={startVoiceSelect} disabled={isListening || isSpeaking || loading}>
            🎤 {isListening ? 'Listening...' : 'Select by Voice'}
          </button>
        )}
      </div>

      <div className="filter-bar">
        {['all', 'sleeper', 'seating'].map(f => (
          <button key={f} className={`filter-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f === 'all' ? 'All Buses' : f === 'sleeper' ? '🛏 Sleeper' : '💺 Seating'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="bus-loading">
          {[1, 2, 3].map(i => <div key={i} className="bus-skeleton"></div>)}
        </div>
      ) : filteredBuses.length === 0 ? (
        <div className="empty-state">
          <div style={{ fontSize: 60, marginBottom: 16 }}>🚌</div>
          <h3>No Buses Found</h3>
          <p>Try a different route or date</p>
          <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={() => navigate('/search')}>
            Search Again
          </button>
        </div>
      ) : (
        <div className="bus-list">
          {filteredBuses.map((bus, idx) => (
            <div key={bus.id} className="bus-card animate-fadeInUp" style={{ animationDelay: `${idx * 0.05}s` }}>
              <div className="bus-card-top">
                <div className="bus-main-info">
                  <div className="bus-name-row">
                    <h3 className="bus-name">{bus.bus_name}</h3>
                    <span className={`badge ${bus.bus_type === 'Sleeper' ? 'badge-sleeper' : 'badge-seating'}`}>
                      {bus.bus_type}
                    </span>
                  </div>
                  <div className="bus-number">{bus.operator} • {bus.bus_number}</div>
                </div>

                <div className="bus-timing">
                  <div className="time-block">
                    <div className="time">{bus.departure_time}</div>
                    <div className="city">{source}</div>
                  </div>
                  <div className="duration-block">
                    <div className="duration-line"></div>
                    <div className="duration">{bus.duration}</div>
                  </div>
                  <div className="time-block">
                    <div className="time">{bus.arrival_time}</div>
                    <div className="city">{destination}</div>
                  </div>
                </div>

                <div className="bus-price-block">
                  <div className="bus-price">₹{bus.price}</div>
                  <div className="price-label">per seat</div>
                  <button className="btn btn-primary" onClick={() => selectBus(bus)}>
                    Select Seat
                  </button>
                </div>
              </div>

              <div className="bus-card-bottom">
                <div className="bus-facilities">
                  {bus.facilities?.map(f => (
                    <span key={f} className="facility-tag">{facilityIcon(f)} {f}</span>
                  ))}
                </div>
                <div className="bus-rating-row">
                  <StarRating value={Math.round(bus.rating)} readonly size={14} />
                  <span className="rating-text">{bus.rating} ({bus.rating_count} ratings)</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const facilityIcon = (f) => {
  const icons = { AC: '❄️', WiFi: '📶', 'Charging Point': '🔌', Blanket: '🛋️', Pillow: '🎫', 'Water Bottle': '💧', Snacks: '🍪' };
  return icons[f] || '✅';
};

export default BusListPage;
