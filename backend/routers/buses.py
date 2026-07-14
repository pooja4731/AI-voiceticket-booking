from fastapi import APIRouter, HTTPException, Query
from database.connection import get_database
from models.schemas import BusSearch
from bson import ObjectId
from typing import Optional

router = APIRouter()

def bus_serializer(bus) -> dict:
    return {
        "id": str(bus["_id"]),
        "bus_name": bus.get("bus_name", ""),
        "bus_number": bus.get("bus_number", ""),
        "operator": bus.get("operator", ""),
        "source": bus.get("source", ""),
        "destination": bus.get("destination", ""),
        "departure_time": bus.get("departure_time", ""),
        "arrival_time": bus.get("arrival_time", ""),
        "duration": bus.get("duration", ""),
        "bus_type": bus.get("bus_type", ""),
        "facilities": bus.get("facilities", []),
        "price": bus.get("price", 0),
        "total_seats": bus.get("total_seats", 40),
        "rating": bus.get("rating", 0),
        "rating_count": bus.get("rating_count", 0),
    }

@router.post("/search")
async def search_buses(search: BusSearch):
    db = get_database()
    query = {
        "source": {"$regex": search.source, "$options": "i"},
        "destination": {"$regex": search.destination, "$options": "i"}
    }
    cursor = db.buses.find(query)
    buses = []
    async for bus in cursor:
        buses.append(bus_serializer(bus))
    return {"buses": buses, "count": len(buses), "date": search.date}

@router.get("/search")
async def search_buses_get(
    source: str = Query(...),
    destination: str = Query(...),
    date: str = Query(...)
):
    db = get_database()
    query = {
        "source": {"$regex": source, "$options": "i"},
        "destination": {"$regex": destination, "$options": "i"}
    }
    cursor = db.buses.find(query)
    buses = []
    async for bus in cursor:
        buses.append(bus_serializer(bus))
    return {"buses": buses, "count": len(buses), "date": date}

@router.get("/{bus_id}")
async def get_bus(bus_id: str):
    db = get_database()
    try:
        bus = await db.buses.find_one({"_id": ObjectId(bus_id)})
    except:
        raise HTTPException(status_code=400, detail="Invalid bus ID")
    if not bus:
        raise HTTPException(status_code=404, detail="Bus not found")
    return bus_serializer(bus)

@router.get("/")
async def get_all_buses():
    db = get_database()
    cursor = db.buses.find({})
    buses = []
    async for bus in cursor:
        buses.append(bus_serializer(bus))
    return {"buses": buses}
