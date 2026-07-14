from fastapi import APIRouter, HTTPException
from database.connection import get_database
from models.schemas import RatingCreate
from bson import ObjectId
from datetime import datetime

router = APIRouter()

@router.post("/")
async def add_rating(rating: RatingCreate):
    db = get_database()
    
    # Check if user already rated this bus
    existing = await db.ratings.find_one({
        "bus_id": rating.bus_id,
        "user_email": rating.user_email
    })
    
    if existing:
        await db.ratings.update_one(
            {"_id": existing["_id"]},
            {"$set": {"rating": rating.rating, "comment": rating.comment, "updated_at": datetime.utcnow()}}
        )
    else:
        await db.ratings.insert_one({
            "bus_id": rating.bus_id,
            "user_email": rating.user_email,
            "rating": rating.rating,
            "comment": rating.comment,
            "created_at": datetime.utcnow()
        })
    
    # Update bus average rating
    cursor = db.ratings.find({"bus_id": rating.bus_id})
    ratings = []
    async for r in cursor:
        ratings.append(r["rating"])
    
    if ratings:
        avg_rating = sum(ratings) / len(ratings)
        await db.buses.update_one(
            {"_id": ObjectId(rating.bus_id)},
            {"$set": {"rating": round(avg_rating, 1), "rating_count": len(ratings)}}
        )
    
    return {"message": "Rating submitted successfully", "average_rating": round(sum(ratings)/len(ratings), 1) if ratings else rating.rating}

@router.get("/{bus_id}")
async def get_bus_ratings(bus_id: str):
    db = get_database()
    cursor = db.ratings.find({"bus_id": bus_id}).sort("created_at", -1)
    ratings = []
    async for r in cursor:
        ratings.append({
            "user_email": r.get("user_email", ""),
            "rating": r.get("rating", 0),
            "comment": r.get("comment", ""),
            "created_at": str(r.get("created_at", ""))
        })
    return {"ratings": ratings}
