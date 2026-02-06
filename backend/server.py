from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timedelta

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Define Models
class DailyLog(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str = "user_123" # Hardcoded for MVP
    emotion: Optional[str] = None
    energy_level: Optional[str] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class DailyLogCreate(BaseModel):
    emotion: Optional[str] = None
    energy_level: Optional[str] = None

class FoodRecommendation(BaseModel):
    id: str
    name: str
    restaurant: str
    price: float
    calories: int
    image: str
    tags: List[str]
    emotions: List[str]
    rating: float
    time: str

# Mock Data for Recommendations (Moved to backend logic)
MOCK_DISHES = [
    {
        "id": "1", "name": "Avocado Toast & Poached Egg", "restaurant": "Green Cafe", "price": 12.50,
        "calories": 450, "image": "https://images.unsplash.com/photo-1525351484163-7529414395d8?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=60",
        "tags": ["Healthy", "Breakfast", "Vegetarian"], "emotions": ["focus", "energy"], "rating": 4.8, "time": "15-20 min"
    },
    {
        "id": "2", "name": "Spicy Miso Ramen", "restaurant": "Tokyo Noodle House", "price": 16.00,
        "calories": 680, "image": "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=60",
        "tags": ["Spicy", "Warm", "Comfort"], "emotions": ["sadness", "calm"], "rating": 4.9, "time": "25-35 min"
    },
    {
        "id": "3", "name": "Quinoa Buddha Bowl", "restaurant": "Fresh Roots", "price": 14.00,
        "calories": 520, "image": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=60",
        "tags": ["Vegan", "Gluten-Free", "Organic"], "emotions": ["calm", "love"], "rating": 4.7, "time": "20-30 min"
    },
     {
        "id": "4", "name": "Double Cheeseburger", "restaurant": "Burger Joint", "price": 10.50,
        "calories": 850, "image": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=60",
        "tags": ["Meat", "Indulgence"], "emotions": ["sadness", "stress"], "rating": 4.5, "time": "15-25 min"
    },
    {
        "id": "5", "name": "Salmon Poke Bowl", "restaurant": "Aloha Poke", "price": 18.00,
        "calories": 550, "image": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=60",
        "tags": ["Seafood", "Fresh", "Protein"], "emotions": ["energy", "focus"], "rating": 4.6, "time": "10-20 min"
    }
]

# Routes
@api_router.get("/")
async def root():
    return {"message": "Vivora AI Backend Running"}

@api_router.post("/log", response_model=DailyLog)
async def create_log(input: DailyLogCreate):
    log_dict = input.dict()
    log_dict["user_id"] = "user_123"
    log_obj = DailyLog(**log_dict)
    
    # Check if a log already exists for today, if so, update it (simplified logic)
    # For MVP, just insert a new one
    await db.daily_logs.insert_one(log_obj.dict())
    return log_obj

@api_router.get("/log/latest", response_model=Optional[DailyLog])
async def get_latest_log():
    log = await db.daily_logs.find_one(
        {"user_id": "user_123"},
        sort=[("timestamp", -1)]
    )
    if log:
        return DailyLog(**log)
    return None

@api_router.get("/recommendations", response_model=List[FoodRecommendation])
async def get_recommendations(emotion: Optional[str] = None):
    if not emotion:
        return [FoodRecommendation(**item) for item in MOCK_DISHES]
    
    # Filter based on emotion
    filtered = [
        item for item in MOCK_DISHES 
        if emotion in item["emotions"] 
        # Fallback logic: if sad, show comfort (Spicy/Warm/Indulgence)
        or (emotion == 'sadness' and ('Comfort' in item['tags'] or 'Indulgence' in item['tags']))
        # If energy, show healthy/protein
        or (emotion == 'energy' and ('Protein' in item['tags'] or 'Healthy' in item['tags']))
    ]
    
    # Remove duplicates
    seen = set()
    unique_filtered = []
    for item in filtered:
        if item['id'] not in seen:
            unique_filtered.append(item)
            seen.add(item['id'])

    return [FoodRecommendation(**item) for item in unique_filtered]

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
