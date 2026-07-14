import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { bookingAPI } from '../services/api';
import useVoice from '../hooks/useVoice';
import toast from 'react-hot-toast';
import './PassengerDetailsPage.css';

const PassengerDetailsPage = ({ user, bookingData, setBookingData }) => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', age: '', gender: 'male', phone: '' });
  const [loading, setLoading] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const { speak, listen, isListening, isSpeaking, isSupported } = useVoice();

  const { bus, selectedSeat, source, destination, date } = bookingData || {};

  useEffect(() => {
    if (!bus || !selectedSeat) { navigate('/search'); return; }
    speak(`Please enter passenger details. You're booking seat ${selectedSeat} on ${bus.bus_name} from ${source} to ${destination}. The total price is ${bus.price} rupees.`);
  }, []);

  const set = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  const startVoiceInput = () => {
    if (!isSupported) return;
    speak('Please say your full name.', () => {
      listen(name => {
        set('name', name);
        speak(`Got name: ${name}. Now say your age.`, () => {
          listen(ageStr => {
            const age = ageStr.match(/\d+/)?.[0] || '';
            set('age', age);
            speak(`Age ${age}. Say your gender: male, female, or other.`, () => {
              listen(gender => {
                const g = gender.includes('female') ? 'female' : gender.includes('other') ? 'other' : 'male';
                set('gender', g);
                speak(`Got it. Now say your 10-digit phone number.`, () => {
                  listen(phone => {
                    const digits = phone.replace(/\D/g, '').slice(0, 10);
                    set('phone', digits);
                    speak(`Phone ${digits}. Details collected! Please confirm your booking.`);
                    setConfirmed(false);
                  });
                });
              });
            });
          });
        });
      });
    });
  };

  const askVoiceConfirm = () => {
    if (!isSupported) return;
    speak(`You are booking seat ${selectedSeat} on ${bus.bus_name} for ${form.name}, price ${bus.price} rupees. Say yes to confirm or no to cancel.`, () => {
      listen(resp => {
        if (resp.includes('yes') || resp.includes('confirm') || resp.includes('book')) {
          setConfirmed(true);
          handleSubmit();
        } else {
          speak('Booking cancelled. You can modify details and try again.');
          toast('Booking not confirmed');
        }
      });
    });
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!form.name || !form.age || !form.phone) {
      toast.error('Please fill all required fields');
      return;
    }
    setLoading(true);
    try {
      const payload = {
        bus_id: bus.id,
        seat_number: selectedSeat,
        passenger: { name: form.name, age: parseInt(form.age), gender: form.gender, phone: form.phone, email: user.email },
        travel_date: date,
        source,
        destination,
        price: bus.price,
        user_email: user.email,
      };
      const res = await bookingAPI.create(payload);
      const booking = res.data.booking;
      setBookingData(prev => ({ ...prev, booking }));
      speak('Booking confirmed! Your ticket has been generated.');
      toast.success('Booking confirmed!');
      navigate('/ticket');
    } catch (err) {
      const msg = err.response?.data?.detail || 'Booking failed. Please try again.';
      toast.error(msg);
      speak(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="passenger-page">
        <div className="passenger-form-section">
          <div className="section-header">
            <h2 className="section-title">Passenger Details</h2>
            {isSupported && (
              <button className={`btn btn-secondary ${isListening ? 'active-btn' : ''}`}
                onClick={startVoiceInput} disabled={isListening || isSpeaking}>
                🎤 Fill by Voice
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="passenger-form">
            <div className="form-row">
              <div className="input-group">
                <label>Full Name *</label>
                <input className="input-field" placeholder="Enter passenger name"
                  value={form.name} onChange={e => set('name', e.target.value)} required />
              </div>
              <div className="input-group">
                <label>Age *</label>
                <input className="input-field" type="number" placeholder="Age" min={1} max={120}
                  value={form.age} onChange={e => set('age', e.target.value)} required />
              </div>
            </div>

            <div className="form-row">
              <div className="input-group">
                <label>Gender</label>
                <select className="input-field" value={form.gender} onChange={e => set('gender', e.target.value)}>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="input-group">
                <label>Phone Number *</label>
                <input className="input-field" placeholder="10-digit phone" type="tel"
                  value={form.phone} onChange={e => set('phone', e.target.value)} required maxLength={10} />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                {loading ? <><span className="loading-spinner" style={{width:18,height:18,borderWidth:2}}></span> Booking...</> : 'Confirm Booking'}
              </button>
              {isSupported && (
                <button type="button" className="btn btn-secondary btn-lg" onClick={askVoiceConfirm}
                  disabled={isListening || isSpeaking || !form.name}>
                  🎤 Confirm by Voice
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="booking-summary-card">
          <h3 className="summary-title">Booking Summary</h3>
          <div className="summary-items">
            <SummaryRow label="Bus" value={bus?.bus_name} />
            <SummaryRow label="Bus No." value={bus?.bus_number} />
            <SummaryRow label="Type" value={bus?.bus_type} />
            <SummaryRow label="From" value={source} />
            <SummaryRow label="To" value={destination} />
            <SummaryRow label="Date" value={date} />
            <SummaryRow label="Departure" value={bus?.departure_time} />
            <SummaryRow label="Arrival" value={bus?.arrival_time} />
            <SummaryRow label="Seat" value={`#${selectedSeat}`} highlight />
            <div className="summary-divider"></div>
            <SummaryRow label="Total Fare" value={`₹${bus?.price}`} highlight large />
          </div>
        </div>
      </div>
    </div>
  );
};

const SummaryRow = ({ label, value, highlight, large }) => (
  <div className="summary-row">
    <span className="summary-label">{label}</span>
    <span className={`summary-value ${highlight ? 'highlight' : ''} ${large ? 'large' : ''}`}>{value}</span>
  </div>
);

export default PassengerDetailsPage;
