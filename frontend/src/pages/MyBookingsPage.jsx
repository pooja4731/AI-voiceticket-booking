import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { bookingAPI } from '../services/api';
import toast from 'react-hot-toast';
import './MyBookingsPage.css';

const MyBookingsPage = ({ user }) => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await bookingAPI.getUserBookings(user.email);
      setBookings(res.data.bookings || []);
    } catch {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const cancelBooking = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    setCancelling(id);
    try {
      await bookingAPI.cancel(id);
      toast.success('Booking cancelled');
      fetchBookings();
    } catch {
      toast.error('Failed to cancel booking');
    } finally {
      setCancelling(null);
    }
  };

  const printTicket = (booking) => {
    const w = window.open('', '_blank');
    w.document.write(ticketHTML(booking));
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 500);
  };

  return (
    <div className="page-container">
      <div className="my-bookings-header">
        <h2 className="mb-title">My Bookings</h2>
        <button className="btn btn-primary" onClick={() => navigate('/search')}>+ Book New Ticket</button>
      </div>

      {loading ? (
        <div className="bookings-loading">
          {[1, 2, 3].map(i => <div key={i} className="booking-skeleton"></div>)}
        </div>
      ) : bookings.length === 0 ? (
        <div className="empty-state">
          <div style={{ fontSize: 60, marginBottom: 16 }}>🎫</div>
          <h3>No Bookings Yet</h3>
          <p>Your booked tickets will appear here</p>
          <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={() => navigate('/search')}>
            Book Your First Ticket
          </button>
        </div>
      ) : (
        <div className="bookings-list">
          {bookings.map(booking => (
            <div key={booking.id} className={`booking-card ${booking.status === 'cancelled' ? 'cancelled' : ''}`}>
              <div className="bc-header">
                <div className="bc-route">
                  <span className="bc-src">{booking.source}</span>
                  <span className="bc-arr">→</span>
                  <span className="bc-dst">{booking.destination}</span>
                </div>
                <span className={`booking-status ${booking.status}`}>{booking.status}</span>
              </div>

              <div className="bc-body">
                <div className="bc-info-grid">
                  <BCInfo label="Bus" value={booking.bus_name} />
                  <BCInfo label="Bus No." value={booking.bus_number} />
                  <BCInfo label="Passenger" value={booking.passenger?.name} />
                  <BCInfo label="Seat" value={`#${booking.seat_number}`} highlight />
                  <BCInfo label="Date" value={booking.travel_date} />
                  <BCInfo label="Departure" value={booking.departure_time} />
                  <BCInfo label="PNR" value={booking.pnr} />
                  <BCInfo label="Amount" value={`₹${booking.price}`} highlight />
                </div>
              </div>

              {booking.status !== 'cancelled' && (
                <div className="bc-actions">
                  <button className="btn btn-secondary" onClick={() => printTicket(booking)}>
                    ⬇️ Download Ticket
                  </button>
                  <button className="btn btn-ghost cancel-btn"
                    onClick={() => cancelBooking(booking.id)}
                    disabled={cancelling === booking.id}>
                    {cancelling === booking.id ? 'Cancelling...' : '✕ Cancel'}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const BCInfo = ({ label, value, highlight }) => (
  <div className="bc-info-item">
    <span className="bci-label">{label}</span>
    <span className={`bci-value ${highlight ? 'highlight' : ''}`}>{value}</span>
  </div>
);

const ticketHTML = (booking) => `
<!DOCTYPE html><html><head><title>Ticket ${booking.pnr}</title>
<style>body{font-family:Arial,sans-serif;max-width:600px;margin:40px auto;color:#111;}
h1{color:#D84E55;}.grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:20px 0;}
.field label{font-size:11px;text-transform:uppercase;color:#999;}.field p{font-size:15px;font-weight:600;margin-top:2px;}
.route{background:#f9f9f9;padding:20px;border-radius:8px;display:flex;justify-content:space-around;margin:16px 0;}
.time{font-size:24px;font-weight:700;}.footer{border-top:2px dashed #ccc;padding-top:16px;display:flex;justify-content:space-between;}
.price{font-size:28px;font-weight:800;color:#D84E55;}.status{color:#22C55E;font-weight:700;}</style></head>
<body><h1>🚌 VoiceBus — Ticket</h1>
<p>PNR: <strong>${booking.pnr}</strong> | Status: <strong>${booking.status}</strong></p>
<div class="route">
<div><div class="time">${booking.departure_time}</div><div>${booking.source}</div></div>
<div>── 🚌 ──</div>
<div><div class="time">${booking.arrival_time}</div><div>${booking.destination}</div></div>
</div>
<div class="grid">
<div class="field"><label>Passenger</label><p>${booking.passenger?.name}</p></div>
<div class="field"><label>Seat</label><p>#${booking.seat_number}</p></div>
<div class="field"><label>Bus</label><p>${booking.bus_name} (${booking.bus_number})</p></div>
<div class="field"><label>Date</label><p>${booking.travel_date}</p></div>
<div class="field"><label>Age/Gender</label><p>${booking.passenger?.age} / ${booking.passenger?.gender}</p></div>
<div class="field"><label>Phone</label><p>${booking.passenger?.phone}</p></div>
</div>
<div class="footer"><span class="status">✓ ${booking.status.toUpperCase()}</span><span class="price">₹${booking.price}</span></div>
<p style="font-size:11px;color:#999;margin-top:20px">Generated by VoiceBus • ${new Date().toLocaleString()}</p>
</body></html>`;

export default MyBookingsPage;
