import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './Navbar.css';

const Navbar = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { path: '/search', label: 'Book Ticket' },
    { path: '/my-bookings', label: 'My Bookings' },
  ];

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand" onClick={() => navigate('/search')}>
          <div className="brand-icon">🚌</div>
          <div className="brand-text">
            <span className="brand-name">VoiceBus</span>
            <span className="brand-tag">AI Powered</span>
          </div>
        </div>

        <div className="navbar-links desktop-only">
          {navItems.map(item => (
            <button
              key={item.path}
              className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="navbar-right">
          <div className="user-info desktop-only">
            <div className="user-avatar">{user.name?.[0]?.toUpperCase() || 'U'}</div>
            <div className="user-details">
              <span className="user-name">{user.name || 'User'}</span>
              <span className="user-email">{user.email}</span>
            </div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onLogout}>Logout</button>
          <button className="hamburger mobile-only" onClick={() => setMenuOpen(!menuOpen)}>
            <span></span><span></span><span></span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="mobile-menu">
          {navItems.map(item => (
            <button key={item.path} className="mobile-nav-link"
              onClick={() => { navigate(item.path); setMenuOpen(false); }}>
              {item.label}
            </button>
          ))}
          <button className="mobile-nav-link logout" onClick={onLogout}>Logout</button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
