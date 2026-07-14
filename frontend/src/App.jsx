import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import LoginPage from './pages/LoginPage';
import SearchPage from './pages/SearchPage';
import BusListPage from './pages/BusListPage';
import SeatSelectionPage from './pages/SeatSelectionPage';
import PassengerDetailsPage from './pages/PassengerDetailsPage';
import TicketPage from './pages/TicketPage';
import MyBookingsPage from './pages/MyBookingsPage';
import Navbar from './components/Navbar';
import VoiceAssistant from './components/VoiceAssistant';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [bookingData, setBookingData] = useState({});

  useEffect(() => {
    const savedUser = localStorage.getItem('busBookingUser');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('busBookingUser', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('busBookingUser');
  };

  return (
    <Router>
      <div className="app">
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
        {user && <Navbar user={user} onLogout={handleLogout} />}
        {user && <VoiceAssistant user={user} bookingData={bookingData} />}
        <Routes>
          <Route path="/login" element={
            user ? <Navigate to="/search" /> : <LoginPage onLogin={handleLogin} />
          } />
          <Route path="/search" element={
            user ? <SearchPage user={user} setBookingData={setBookingData} /> : <Navigate to="/login" />
          } />
          <Route path="/buses" element={
            user ? <BusListPage bookingData={bookingData} setBookingData={setBookingData} /> : <Navigate to="/login" />
          } />
          <Route path="/seats" element={
            user ? <SeatSelectionPage bookingData={bookingData} setBookingData={setBookingData} /> : <Navigate to="/login" />
          } />
          <Route path="/passenger" element={
            user ? <PassengerDetailsPage user={user} bookingData={bookingData} setBookingData={setBookingData} /> : <Navigate to="/login" />
          } />
          <Route path="/ticket" element={
            user ? <TicketPage bookingData={bookingData} user={user} /> : <Navigate to="/login" />
          } />
          <Route path="/my-bookings" element={
            user ? <MyBookingsPage user={user} /> : <Navigate to="/login" />
          } />
          <Route path="/" element={<Navigate to={user ? "/search" : "/login"} />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
