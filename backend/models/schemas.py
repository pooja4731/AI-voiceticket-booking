from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime

class UserLogin(BaseModel):
    email: str
    password: str

class UserRegister(BaseModel):
    name: str
    email: str
    password: str
    phone: Optional[str] = None

class BusSearch(BaseModel):
    source: str
    destination: str
    date: str

class PassengerDetails(BaseModel):
    name: str
    age: int
    gender: str
    phone: str
    email: Optional[str] = None

class BookingCreate(BaseModel):
    bus_id: str
    seat_number: str
    passenger: PassengerDetails
    travel_date: str
    source: str
    destination: str
    price: float
    user_email: str

class SeatUpdate(BaseModel):
    bus_id: str
    seat_number: str
    travel_date: str
    status: str  # 'booked', 'available'

class RatingCreate(BaseModel):
    bus_id: str
    user_email: str
    rating: float
    comment: Optional[str] = None

class BookingCancel(BaseModel):
    booking_id: str
