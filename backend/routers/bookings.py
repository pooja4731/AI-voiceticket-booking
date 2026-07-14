from fastapi import APIRouter, HTTPException
from database.connection import get_database
from models.schemas import BookingCreate, BookingCancel
from bson import ObjectId
from datetime import datetime
import random
import string

router = APIRouter()

def generate_pnr():
    return ''.join(random.choices(string.ascii_uppercase + string.digits, k=10))

def booking_serializer(booking) -> dict:
    return {
        "id": str(booking["_id"]),
        "pnr": booking.get("pnr", ""),
        "bus_id": booking.get("bus_id", ""),
        "bus_name": booking.get("bus_name", ""),
        "bus_number": booking.get("bus_number", ""),
        "seat_number": booking.get("seat_number", ""),
        "passenger": booking.get("passenger", {}),
        "travel_date": booking.get("travel_date", ""),
        "source": booking.get("source", ""),
        "destination": booking.get("destination", ""),
        "departure_time": booking.get("departure_time", ""),
        "arrival_time": booking.get("arrival_time", ""),
        "price": booking.get("price", 0),
        "status": booking.get("status", "confirmed"),
        "user_email": booking.get("user_email", ""),
        "booked_at": str(booking.get("booked_at", "")),
    }

@router.post("/create")
async def create_booking(booking: BookingCreate):
    db = get_database()
    
    # Check if seat already booked
    existing = await db.bookings.find_one({
        "bus_id": booking.bus_id,
        "seat_number": booking.seat_number,
        "travel_date": booking.travel_date,
        "status": {"$ne": "cancelled"}
    })
    
    if existing:
        raise HTTPException(status_code=400, detail="Seat already booked")
    
    # Get bus details
    try:
        bus = await db.buses.find_one({"_id": ObjectId(booking.bus_id)})
    except:
        raise HTTPException(status_code=400, detail="Invalid bus ID")
    
    if not bus:
        raise HTTPException(status_code=404, detail="Bus not found")
    
    booking_doc = {
        "pnr": generate_pnr(),
        "bus_id": booking.bus_id,
        "bus_name": bus.get("bus_name", ""),
        "bus_number": bus.get("bus_number", ""),
        "bus_type": bus.get("bus_type", ""),
        "seat_number": booking.seat_number,
        "passenger": booking.passenger.dict(),
        "travel_date": booking.travel_date,
        "source": booking.source,
        "destination": booking.destination,
        "departure_time": bus.get("departure_time", ""),
        "arrival_time": bus.get("arrival_time", ""),
        "price": booking.price,
        "status": "confirmed",
        "user_email": booking.user_email,
        "booked_at": datetime.utcnow()
    }
    
    result = await db.bookings.insert_one(booking_doc)
    booking_doc["_id"] = result.inserted_id
    
    return {
        "message": "Booking confirmed successfully",
        "booking": booking_serializer(booking_doc)
    }

@router.get("/user/{email}")
async def get_user_bookings(email: str):
    db = get_database()
    cursor = db.bookings.find({"user_email": email}).sort("booked_at", -1)
    bookings = []
    async for booking in cursor:
        bookings.append(booking_serializer(booking))
    return {"bookings": bookings}

@router.get("/{booking_id}")
async def get_booking(booking_id: str):
    db = get_database()
    try:
        booking = await db.bookings.find_one({"_id": ObjectId(booking_id)})
    except:
        raise HTTPException(status_code=400, detail="Invalid booking ID")
    
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    return booking_serializer(booking)

@router.delete("/{booking_id}")
async def cancel_booking(booking_id: str):
    db = get_database()
    try:
        result = await db.bookings.update_one(
            {"_id": ObjectId(booking_id)},
            {"$set": {"status": "cancelled", "cancelled_at": datetime.utcnow()}}
        )
    except:
        raise HTTPException(status_code=400, detail="Invalid booking ID")
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    return {"message": "Booking cancelled successfully"}
