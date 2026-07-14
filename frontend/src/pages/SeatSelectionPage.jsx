import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { seatAPI } from '../services/api';
import useVoice from '../hooks/useVoice';
import toast from 'react-hot-toast';
import './SeatSelectionPage.css';

const SeatSelectionPage = ({ bookingData, setBookingData }) => {
  const navigate = useNavigate();
  const [seats, setSeats] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const { speak, listen, isListening, isSpeaking, isSupported } = useVoice();

  const { bus, date } = bookingData || {};

  useEffect(() => {
    if (!bus) { navigate('/search'); return; }
    fetchSeats();
    speak(`Now select your seat for ${bus.bus_name}. You can tap a seat or say "select seat number" followed by the seat number.`);
  }, []);

  const fetchSeats = async () => {
    setLoading(true);
    try {
      const res = await seatAPI.getAvailability(bus.id, date);
      setSeats(res.data.seats || []);
    } catch {
      toast.error('Failed to load seat data');
    } finally {
      setLoading(false);
    }
  };

  const handleSeatClick = (seat) => {
    if (seat.status === 'booked') {
      speak('This seat is already booked. Please choose another.');
      toast.error('Seat already booked');
      return;
    }
    setSelected(seat.seat_number);
    speak(`Seat ${seat.seat_number} selected. Tap Confirm to proceed.`);
  };

  const handleVoiceSelect = () => {
    if (!isSupported) return;
    speak('Say "seat" followed by the number. For example: seat five.', () => {
      listen((result) => {
        const match = result.match(/\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\b/);
        const wordNums = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
        let num = null;
        if (match) {
          num = isNaN(match[1]) ? wordNums[match[1]] : parseInt(match[1]);
        }
        if (num) {
          const seat = seats.find(s => s.seat_number === String(num));
          if (seat) {
            if (seat.status === 'booked') {
              speak(`Seat ${num} is already booked. Please choose another.`);
            } else {
              setSelected(String(num));
              speak(`Seat ${num} selected!`);
            }
          } else {
            speak(`Seat ${num} is not available. Please choose a valid seat.`);
          }
        } else {
          speak('I could not detect a seat number. Please try again.');
        }
      });
    });
  };

  const handleConfirm = () => {
    if (!selected) {
      toast.error('Please select a seat first');
      speak('Please select a seat first.');
      return;
    }
    setBookingData(prev => ({ ...prev, selectedSeat: selected }));
    speak(`Confirmed seat ${selected}. Now enter your passenger details.`);
    navigate('/passenger');
  };

  // Build seat rows of 4 (2 + aisle + 2)
  const rows = [];
  for (let i = 0; i < seats.length; i += 4) {
    rows.push(seats.slice(i, i + 4));
  }

  const isSleeper = bus?.bus_type === 'Sleeper';

  return (
    <div className="page-container">
      <div className="seat-header">
        <div>
          <h2 className="seat-title">Choose Your Seat</h2>
          <p className="seat-sub">{bus?.bus_name} • {bus?.bus_number}</p>
        </div>
        {isSupported && (
          <button className={`btn btn-secondary ${isListening ? 'active-btn' : ''}`}
            onClick={handleVoiceSelect} disabled={isListening || isSpeaking}>
            🎤 {isListening ? 'Listening...' : 'Select by Voice'}
          </button>
        )}
      </div>

      <div className="seat-layout-container">
        <div className="seat-legend">
          <div className="legend-item">
            <div className="legend-box available"></div>
            <span>Available</span>
          </div>
          <div className="legend-item">
            <div className="legend-box selected"></div>
            <span>Selected</span>
          </div>
          <div className="legend-item">
            <div className="legend-box booked"></div>
            <span>Booked</span>
          </div>
          {isSleeper ? (
            <div className="legend-item">
              <div className="legend-box sleeper"></div>
              <span>Sleeper</span>
            </div>
          ) : (
            <div className="legend-item">
              <div className="legend-box seating"></div>
              <span>Seating</span>
            </div>
          )}
        </div>

        {loading ? (
          <div className="seat-loading">
            <div className="loading-spinner"></div>
            <p>Loading seat layout...</p>
          </div>
        ) : (
          <div className="bus-layout">
            <div className="bus-front">
              <div className="driver-section">🚗 Driver</div>
            </div>
            <div className="seats-grid">
              {rows.map((row, ri) => (
                <div key={ri} className="seat-row">
                  <div className="seat-side">
                    {row.slice(0, 2).map(seat => (
                      <SeatBox key={seat.seat_number} seat={seat} selected={selected}
                        onClick={() => handleSeatClick(seat)} isSleeper={isSleeper} />
                    ))}
                  </div>
                  <div className="aisle"></div>
                  <div className="seat-side">
                    {row.slice(2).map(seat => (
                      <SeatBox key={seat.seat_number} seat={seat} selected={selected}
                        onClick={() => handleSeatClick(seat)} isSleeper={isSleeper} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {selected && (
          <div className="selected-info">
            <div className="si-left">
              <span className="si-seat">Seat {selected}</span>
              <span className="si-type">{isSleeper ? '🛏 Sleeper' : '💺 Seating'}</span>
            </div>
            <div className="si-right">
              <div className="si-price">₹{bus?.price}</div>
              <button className="btn btn-primary" onClick={handleConfirm}>
                Confirm Seat →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const SeatBox = ({ seat, selected, onClick, isSleeper }) => {
  const isSelected = selected === seat.seat_number;
  const isBooked = seat.status === 'booked';

  return (
    <div
      className={`seat-box ${isBooked ? 'booked' : isSelected ? 'selected' : isSleeper ? 'sleeper' : 'seating'}`}
      onClick={onClick}
      title={`Seat ${seat.seat_number} - ${seat.status}`}
    >
      <span className="seat-num">{seat.seat_number}</span>
      {isSleeper ? <span className="seat-icon">🛏</span> : <span className="seat-icon">💺</span>}
    </div>
  );
};

export default SeatSelectionPage;
