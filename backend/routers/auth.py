from fastapi import APIRouter, HTTPException
from database.connection import get_database
from models.schemas import UserLogin, UserRegister
import hashlib
from datetime import datetime

router = APIRouter()

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

@router.post("/register")
async def register(user: UserRegister):
    db = get_database()
    existing = await db.users.find_one({"email": user.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_doc = {
        "name": user.name,
        "email": user.email,
        "password": hash_password(user.password),
        "phone": user.phone,
        "created_at": datetime.utcnow()
    }
    result = await db.users.insert_one(user_doc)
    return {"message": "User registered successfully", "user_id": str(result.inserted_id)}

@router.post("/login")
async def login(user: UserLogin):
    db = get_database()
    db_user = await db.users.find_one({"email": user.email})
    
    if not db_user:
        # Auto-register for demo purposes
        user_doc = {
            "name": user.email.split("@")[0],
            "email": user.email,
            "password": hash_password(user.password),
            "phone": "",
            "created_at": datetime.utcnow()
        }
        result = await db.users.insert_one(user_doc)
        return {
            "message": "Login successful",
            "user": {
                "id": str(result.inserted_id),
                "name": user_doc["name"],
                "email": user.email
            }
        }
    
    if db_user["password"] != hash_password(user.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    return {
        "message": "Login successful",
        "user": {
            "id": str(db_user["_id"]),
            "name": db_user.get("name", "User"),
            "email": db_user["email"]
        }
    }

@router.get("/user/{email}")
async def get_user(email: str):
    db = get_database()
    user = await db.users.find_one({"email": email})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {
        "id": str(user["_id"]),
        "name": user.get("name", ""),
        "email": user["email"],
        "phone": user.get("phone", "")
    }
