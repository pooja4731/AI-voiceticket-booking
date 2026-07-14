import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ratingAPI } from '../services/api';
import useVoice from '../hooks/useVoice';
import StarRating from '../components/StarRating';
import toast from 'react-hot-toast';
import './TicketPage.css';

const TicketPage = ({ bookingData, user }) => {
  const navigate = useNavigate();
  const { speak, isSupported } = useVoice();
  const [rating, setRating] = useState(0);
  const [ratingDone, setRatingDone] = useState(false);
  const [comment, setComment] = useState('');

  const { booking, bus } = bookingData || {};

  useEffect(() => {
    if (!booking) { navigate('/search'); return; }
    speak(`Your booking is confirmed! PNR number is ${booking.pnr}. You can download your ticket now.`);
  }, []);

  const downloadPDF = () => {
    const content = generateTicketHTML(booking, bus);
    const printWindow = window.open('', '_blank');
    printWindow.document.write(content);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      speak('Ticket download started!');
    }, 500);
  };

  const submitRating = async () => {
    if (!rating) { toast.error('Please select a rating'); return; }
    try {
      await ratingAPI.addRating(bus.id, user.email, rating, comment);
      setRatingDone(true);
      toast.success('Rating submitted!');
      speak(`Thank you for rating ${rating} stars!`);
    } catch {
      toast.error('Failed to submit rating');
    }
  };

  if (!booking) return null;

  return (
    <div className="page-container">
      <div className="ticket-page">
        <div className="success-banner">
          <div className="success-icon">✅</div>
          <div>
            <h2 className="success-title">Booking Confirmed!</h2>
            <p className="success-sub">Your ticket has been generated. PNR: <strong>{booking.pnr}</strong></p>
          </div>
        </div>

        <div className="ticket-wrapper">
          <div className="ticket-card" id="ticket-card">
            <div className="ticket-top">
              <div className="ticket-brand">
                <span>🚌</span>
                <span className="tb-name">VoiceBus</span>
              </div>
              <div className="ticket-pnr">PNR: {booking.pnr}</div>
            </div>

            <div className="ticket-route">
              <div className="tr-city">
                <div className="tr-time">{booking.departure_time}</div>
                <div className="tr-name">{booking.source}</div>
              </div>
              <div className="tr-mid">
                <div className="tr-line"></div>
                <div className="tr-bus-icon">🚌</div>
                <div className="tr-line"></div>
              </div>
              <div className="tr-city">
                <div className="tr-time">{booking.arrival_time}</div>
                <div className="tr-name">{booking.destination}</div>
              </div>
            </div>

            <div className="ticket-details-grid">
              <TicketField label="Passenger" value={booking.passenger?.name} />
              <TicketField label="Age" value={`${booking.passenger?.age} / ${booking.passenger?.gender}`} />
              <TicketField label="Bus" value={booking.bus_name} />
              <TicketField label="Bus Number" value={booking.bus_number} />
              <TicketField label="Seat" value={`#${booking.seat_number}`} highlight />
              <TicketField label="Date" value={booking.travel_date} />
              <TicketField label="Type" value={bus?.bus_type || ''} />
              <TicketField label="Phone" value={booking.passenger?.phone} />
            </div>

            <div className="ticket-bottom">
              <div className="ticket-status">✓ Confirmed</div>
              <div className="ticket-price">₹{booking.price}</div>
            </div>
          </div>

          <div className="ticket-actions">
            <button className="btn btn-primary btn-lg" onClick={downloadPDF}>
              ⬇️ Download Ticket (PDF)
            </button>
            <button className="btn btn-secondary btn-lg" onClick={() => navigate('/search')}>
              🔍 Book Another
            </button>
            <button className="btn btn-ghost btn-lg" onClick={() => navigate('/my-bookings')}>
              📋 My Bookings
            </button>
          </div>
        </div>

        {!ratingDone ? (
          <div className="rating-card">
            <h3 className="rating-title">Rate Your Journey</h3>
            <p className="rating-sub">How was {booking.bus_name}?</p>
            <StarRating value={rating} onChange={setRating} size={32} />
            <textarea
              className="input-field rating-comment"
              placeholder="Leave a comment (optional)..."
              value={comment}
              onChange={e => setComment(e.target.value)}
              rows={3}
            />
            <button className="btn btn-primary" onClick={submitRating}>
              Submit Rating
            </button>
          </div>
        ) : (
          <div className="rating-done">
            ⭐ Thank you for rating! Your feedback helps others.
          </div>
        )}
      </div>
    </div>
  );
};

const TicketField = ({ label, value, highlight }) => (
  <div className="ticket-field">
    <div className="tf-label">{label}</div>
    <div className={`tf-value ${highlight ? 'highlight' : ''}`}>{value}</div>
  </div>
);

const generateTicketHTML = (booking, bus) => `
<!DOCTYPE html>
<html>
<head>
  <title>Bus Ticket - ${booking.pnr}</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 600px; margin: 40px auto; color: #111; }
    h1 { color: #D84E55; font-size: 28px; }
    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #D84E55; padding-bottom: 16px; margin-bottom: 24px; }
    .pnr { font-size: 14px; color: #666; }
    .route { display: flex; justify-content: space-between; background: #f9f9f9; padding: 20px; border-radius: 8px; margin: 20px 0; }
    .city { text-align: center; }
    .time { font-size: 24px; font-weight: 700; }
    .city-name { font-size: 14px; color: #666; margin-top: 4px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin: 20px 0; }
    .field label { font-size: 11px; text-transform: uppercase; color: #999; }
    .field p { font-size: 15px; font-weight: 600; margin-top: 2px; }
    .footer { border-top: 2px dashed #ccc; padding-top: 16px; display: flex; justify-content: space-between; align-items: center; }
    .status { color: #22C55E; font-weight: 700; font-size: 16px; }
    .price { font-size: 28px; font-weight: 800; color: #D84E55; }
    .seat-highlight { color: #D84E55; font-size: 20px; }
    @media print { body { margin: 20px; } }
  </style>
</head>
<body>
  <div class="header">
    <div><h1>🚌 VoiceBus</h1><p class="pnr">AI Powered Bus Booking</p></div>
    <div style="text-align:right"><p class="pnr">PNR Number</p><h2>${booking.pnr}</h2></div>
  </div>
  <div class="route">
    <div class="city"><div class="time">${booking.departure_time}</div><div class="city-name">${booking.source}</div></div>
    <div style="text-align:center;align-self:center">🚌 ─────── </div>
    <div class="city"><div class="time">${booking.arrival_time}</div><div class="city-name">${booking.destination}</div></div>
  </div>
  <div class="grid">
    <div class="field"><label>Passenger Name</label><p>${booking.passenger?.name}</p></div>
    <div class="field"><label>Age / Gender</label><p>${booking.passenger?.age} / ${booking.passenger?.gender}</p></div>
    <div class="field"><label>Bus Name</label><p>${booking.bus_name}</p></div>
    <div class="field"><label>Bus Number</label><p>${booking.bus_number}</p></div>
    <div class="field"><label>Seat Number</label><p class="seat-highlight">#${booking.seat_number}</p></div>
    <div class="field"><label>Travel Date</label><p>${booking.travel_date}</p></div>
    <div class="field"><label>Bus Type</label><p>${bus?.bus_type || ''}</p></div>
    <div class="field"><label>Phone</label><p>${booking.passenger?.phone}</p></div>
  </div>
  <div class="footer">
    <div class="status">✓ CONFIRMED</div>
    <div class="price">₹${booking.price}</div>
  </div>
  <p style="font-size:11px;color:#999;margin-top:24px">Generated by VoiceBus AI • ${new Date().toLocaleString()}</p>
</body>
</html>`;

export default TicketPage;
