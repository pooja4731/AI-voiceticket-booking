from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import auth, buses, bookings, seats, ratings
from database.connection import connect_to_mongo, close_mongo_connection

app = FastAPI(title="AI Voice Bus Booking System", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    await connect_to_mongo()

@app.on_event("shutdown")
async def shutdown_event():
    await close_mongo_connection()

app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(buses.router, prefix="/api/buses", tags=["Buses"])
app.include_router(bookings.router, prefix="/api/bookings", tags=["Bookings"])
app.include_router(seats.router, prefix="/api/seats", tags=["Seats"])
app.include_router(ratings.router, prefix="/api/ratings", tags=["Ratings"])

@app.get("/")
async def root():
    return {"message": "AI Voice Bus Booking System API"}

@app.get("/health")
async def health():
    return {"status": "healthy"}
