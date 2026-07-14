from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import ASCENDING
import os

MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
DATABASE_NAME = "bus_booking_db"

class Database:
    client: AsyncIOMotorClient = None
    db = None

db_instance = Database()

async def connect_to_mongo():
    db_instance.client = AsyncIOMotorClient(MONGODB_URL)
    db_instance.db = db_instance.client[DATABASE_NAME]
    await seed_sample_data()
    print(f"Connected to MongoDB at {MONGODB_URL}")

async def close_mongo_connection():
    if db_instance.client:
        db_instance.client.close()

def get_database():
    return db_instance.db

async def seed_sample_data():
    db = db_instance.db
    buses_count = await db.buses.count_documents({})
    if buses_count == 0:
        buses = [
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
                "facilities": ["AC", "WiFi", "Charging Point", "Blanket", "Water Bottle"],
                "price": 850,
                "total_seats": 40,
                "rating": 4.5,
                "rating_count": 120,
                "travels_date": "flexible"
            },
            {
                "bus_name": "Express Comfort",
                "bus_number": "KA05CD5678",
                "operator": "Comfort Travels",
                "source": "Chennai",
                "destination": "Bangalore",
                "departure_time": "22:30",
                "arrival_time": "06:30",
                "duration": "8h",
                "bus_type": "Seating",
                "facilities": ["AC", "WiFi", "Charging Point"],
                "price": 550,
                "total_seats": 45,
                "rating": 4.2,
                "rating_count": 85,
                "travels_date": "flexible"
            },
            {
                "bus_name": "Night Rider",
                "bus_number": "AP09EF9012",
                "operator": "Night Riders Pvt Ltd",
                "source": "Chennai",
                "destination": "Hyderabad",
                "departure_time": "20:00",
                "arrival_time": "07:00",
                "duration": "11h",
                "bus_type": "Sleeper",
                "facilities": ["AC", "WiFi", "Charging Point", "Blanket", "Pillow", "Water Bottle"],
                "price": 1200,
                "total_seats": 36,
                "rating": 4.7,
                "rating_count": 200,
                "travels_date": "flexible"
            },
            {
                "bus_name": "Metro Express",
                "bus_number": "MH12GH3456",
                "operator": "Metro Travels",
                "source": "Mumbai",
                "destination": "Pune",
                "departure_time": "07:00",
                "arrival_time": "10:30",
                "duration": "3.5h",
                "bus_type": "Seating",
                "facilities": ["AC", "WiFi"],
                "price": 350,
                "total_seats": 50,
                "rating": 4.0,
                "rating_count": 150,
                "travels_date": "flexible"
            },
            {
                "bus_name": "Premium Sleeper",
                "bus_number": "TN07IJ7890",
                "operator": "Premium Travels",
                "source": "Chennai",
                "destination": "Coimbatore",
                "departure_time": "22:00",
                "arrival_time": "05:00",
                "duration": "7h",
                "bus_type": "Sleeper",
                "facilities": ["AC", "WiFi", "Charging Point", "Blanket", "Snacks"],
                "price": 950,
                "total_seats": 32,
                "rating": 4.8,
                "rating_count": 95,
                "travels_date": "flexible"
            },
            {
                "bus_name": "City Link",
                "bus_number": "DL08KL2345",
                "operator": "City Travels",
                "source": "Delhi",
                "destination": "Agra",
                "departure_time": "06:00",
                "arrival_time": "10:00",
                "duration": "4h",
                "bus_type": "Seating",
                "facilities": ["AC", "Charging Point"],
                "price": 400,
                "total_seats": 48,
                "rating": 3.9,
                "rating_count": 60,
                "travels_date": "flexible"
            }
        ]
        await db.buses.insert_many(buses)
        print("Sample buses seeded")
