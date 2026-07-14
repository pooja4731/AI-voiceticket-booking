# 🚌 VoiceBus — AI Voice Controlled Bus Ticket Booking System

A full-stack real-time bus ticket booking system with complete voice interaction, built with **React.js**, **FastAPI**, and **MongoDB**.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🎤 Full Voice Control | Login → Search → Select Bus → Choose Seat → Book → Download — all by voice |
| 🎫 Digital Tickets | Auto-generated tickets with PNR, print/download as PDF |
| 💺 Visual Seat Layout | Real-time seat availability, sleeper/seating differentiation |
| ⭐ Bus Ratings | Star ratings (1–5) stored in MongoDB, averaged in real time |
| 🔄 Real-time Updates | Seat availability updates immediately after booking |
| 📱 Responsive Design | Mobile-first, works on all screen sizes |
| 🌙 Dark Theme | Modern RedBus-inspired dark UI |
| 🔐 Auto Login | Remembered email, auto sign-in on return |

---

## 🏗️ Architecture

```
React Frontend (Port 3000)
        │
        ▼  REST API calls
FastAPI Backend (Port 8000)
        │
        ▼  Motor (async driver)
MongoDB Database (Port 27017)
```

---

## 📁 Folder Structure

```
bus-booking/
├── backend/
│   ├── main.py                  # FastAPI app entry point
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── .env.example
│   ├── database/
│   │   └── connection.py        # MongoDB connection + seed data
│   ├── models/
│   │   └── schemas.py           # Pydantic request/response models
│   └── routers/
│       ├── auth.py              # Login / Register
│       ├── buses.py             # Bus search & listing
│       ├── bookings.py          # Create / Read / Cancel bookings
│       ├── seats.py             # Real-time seat availability
│       └── ratings.py          # Bus ratings system
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.jsx              # Router + global state
│   │   ├── App.css              # Global design system
│   │   ├── index.js
│   │   ├── services/
│   │   │   └── api.js           # Axios API service
│   │   ├── hooks/
│   │   │   └── useVoice.js      # Speech recognition + synthesis hook
│   │   ├── components/
│   │   │   ├── Navbar.jsx       # Top navigation
│   │   │   ├── VoiceAssistant.jsx  # Floating voice bot
│   │   │   └── StarRating.jsx   # Reusable star rating
│   │   └── pages/
│   │       ├── LoginPage.jsx    # Login + voice login
│   │       ├── SearchPage.jsx   # Search buses (voice enabled)
│   │       ├── BusListPage.jsx  # Bus results + voice selection
│   │       ├── SeatSelectionPage.jsx  # Visual seat map
│   │       ├── PassengerDetailsPage.jsx  # Passenger form + voice
│   │       ├── TicketPage.jsx   # Ticket + PDF download + rating
│   │       └── MyBookingsPage.jsx  # Booking history + cancel
│   └── package.json
│
└── docker-compose.yml
```

---

## 🚀 Quick Start

### Option 1: Docker Compose (Recommended)

```bash
# Clone the project
cd bus-booking

# Start all services
docker-compose up --build

# Access:
# Frontend: http://localhost:3000
# Backend:  http://localhost:8000
# API Docs: http://localhost:8000/docs
```

### Option 2: Manual Setup

#### 1. Start MongoDB
```bash
# Using Docker:
docker run -d -p 27017:27017 --name mongo mongo:7.0

# Or install MongoDB locally and start:
mongod --dbpath /data/db
```

#### 2. Start Backend
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

#### 3. Start Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm start
```

---

## 🎤 Voice Commands Guide

The app uses your browser's **Web Speech API** (Chrome recommended).

| Screen | Voice Command | Action |
|---|---|---|
| Login | "Login with voice" | Say email → say password → auto login |
| Search | "Search with voice" | Say source city → say destination → search |
| Bus List | "Select first bus" | Selects the first result |
| Bus List | "Select second bus" | Selects the second result |
| Seat Selection | "Seat five" | Selects seat #5 |
| Passenger | "Fill by voice" | Say name → age → gender → phone |
| Passenger | "Confirm by voice" | Voice confirmation to book |
| Floating Bot | "Search bus" | Navigate to search |
| Floating Bot | "My bookings" | Navigate to bookings |
| Floating Bot | "Help" | List available commands |

> **Note:** Voice features require Chrome or a Chromium-based browser. Safari and Firefox have limited support.

---

## 📡 API Reference

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/register` | Register user |
| GET | `/api/auth/user/{email}` | Get user by email |

### Buses
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/buses/search?source=X&destination=Y&date=Z` | Search buses |
| GET | `/api/buses/{bus_id}` | Get bus details |
| GET | `/api/buses/` | Get all buses |

### Bookings (CRUD)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/bookings/create` | **Create** booking |
| GET | `/api/bookings/user/{email}` | **Read** user bookings |
| GET | `/api/bookings/{id}` | **Read** single booking |
| DELETE | `/api/bookings/{id}` | **Delete/Cancel** booking |

### Seats
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/seats/{bus_id}/{date}` | **Read/Update** real-time availability |

### Ratings
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/ratings/` | Add or update rating |
| GET | `/api/ratings/{bus_id}` | Get bus ratings |

Full interactive docs at: **http://localhost:8000/docs**

---

## 🗄️ MongoDB Collections

### `users`
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "<sha256 hash>",
  "phone": "9876543210",
  "created_at": "2024-01-01T00:00:00"
}
```

### `buses`
```json
{
  "bus_name": "Royal Cruiser",
  "bus_number": "TN01AB1234",
  "operator": "Royal Travels",
  "source": "Chennai",
  "destination": "Bangalore",
  "departure_time": "21:00",
  "arrival_time": "05:00",
  "duration": "8h",
  "bus_type": "Sleeper",
  "facilities": ["AC", "WiFi", "Charging Point"],
  "price": 850,
  "total_seats": 40,
  "rating": 4.5,
  "rating_count": 120
}
```

### `bookings`
```json
{
  "pnr": "ABC1234XYZ",
  "bus_id": "<ObjectId>",
  "bus_name": "Royal Cruiser",
  "bus_number": "TN01AB1234",
  "seat_number": "5",
  "passenger": {
    "name": "John Doe",
    "age": 28,
    "gender": "male",
    "phone": "9876543210"
  },
  "travel_date": "2024-12-25",
  "source": "Chennai",
  "destination": "Bangalore",
  "departure_time": "21:00",
  "arrival_time": "05:00",
  "price": 850,
  "status": "confirmed",
  "user_email": "john@example.com",
  "booked_at": "2024-01-01T10:00:00"
}
```

### `ratings`
```json
{
  "bus_id": "<ObjectId>",
  "user_email": "john@example.com",
  "rating": 4.5,
  "comment": "Very comfortable journey!",
  "created_at": "2024-01-01T12:00:00"
}
```

---

## 🎨 Design System

- **Primary Color:** `#D84E55` (RedBus Red)
- **Background:** `#0F0F14` (Deep Dark)
- **Font Display:** Sora (headings)
- **Font Body:** DM Sans
- **Theme:** Dark mode, glassmorphism cards, gradient accents

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router 6, Axios |
| Styling | Custom CSS (design system), Google Fonts |
| Voice | Web Speech API (SpeechRecognition + SpeechSynthesis) |
| Backend | FastAPI (Python 3.11), Uvicorn |
| Database | MongoDB 7, Motor (async driver) |
| PDF | Browser Print API |
| Containerization | Docker, Docker Compose |

---

## 🐛 Troubleshooting

**Voice not working?**
- Use **Google Chrome** (Voice API has best support)
- Allow microphone permissions when prompted
- Speak clearly and at normal pace

**Cannot connect to backend?**
- Ensure MongoDB is running on port 27017
- Check backend is running on port 8000
- Verify `REACT_APP_API_URL` in frontend `.env`

**No buses found?**
- The database seeds automatically on first run
- Try routes: Chennai→Bangalore, Mumbai→Pune, Delhi→Agra

---

## 📄 License

MIT License — Free to use, modify, and distribute.

---

Built with ❤️ — VoiceBus AI Powered Bus Booking System
