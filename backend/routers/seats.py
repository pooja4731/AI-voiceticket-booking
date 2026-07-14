from fastapi import APIRouter, HTTPException
from database.connection import get_database
from models.schemas import SeatUpdate
from bson import ObjectId

router = APIRouter()

@router.get("/{bus_id}/{travel_date}")
async def get_seat_availability(bus_id: str, travel_date: str):
    db = get_database()
    
    # Get bus total seats
    try:
        bus = await db.buses.find_one({"_id": ObjectId(bus_id)})
    except:
        raise HTTPException(status_code=400, detail="Invalid bus ID")
    
    if not bus:
        raise HTTPException(status_code=404, detail="Bus not found")
    
    total_seats = bus.get("total_seats", 40)
    bus_type = bus.get("bus_type", "Seating")
    
    # Get booked seats for this bus and date
    booked_cursor = db.bookings.find({
        "bus_id": bus_id,
        "travel_date": travel_date,
        "status": {"$ne": "cancelled"}
    })
    
    booked_seats = []
    async for booking in booked_cursor:
        booked_seats.append(booking.get("seat_number", ""))
    
    # Generate seat layout
    seats = []
    for i in range(1, total_seats + 1):
        seat_num = str(i)
        seats.append({
            "seat_number": seat_num,
            "status": "booked" if seat_num in booked_seats else "available",
            "type": bus_type
        })
    
    return {
        "bus_id": bus_id,
        "travel_date": travel_date,
        "total_seats": total_seats,
        "bus_type": bus_type,
        "booked_seats": booked_seats,
        "seats": seats
    }

@router.post("/update")
async def update_seat_status(seat_update: SeatUpdate):
    db = get_database()
    # Seat status is managed through bookings, this is a utility endpoint
    return {"message": "Seat status managed through bookings", "data": seat_update}
