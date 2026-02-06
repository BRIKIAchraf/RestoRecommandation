from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timedelta
from passlib.context import CryptContext
from jose import JWTError, jwt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Auth Config
SECRET_KEY = "your-secret-key-keep-it-safe" # In prod, use env var
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 3000

# Password Hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/auth/login")

# App Setup
app = FastAPI()
api_router = APIRouter(prefix="/api")

# --- UTILS ---
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    user = await db.users.find_one({"email": email})
    if user is None:
        raise credentials_exception
    return user

# --- MODELS ---

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    full_name: str
    password_hash: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

class UserCreate(BaseModel):
    email: EmailStr
    full_name: str
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    full_name: str

class Token(BaseModel):
    access_token: str
    token_type: str

class HealthLog(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    hydration_ml: int = 0
    sleep_hours: float = 0
    weight_kg: float = 0
    mood: Optional[str] = None
    steps: int = 0
    date: datetime = Field(default_factory=datetime.utcnow)

class HealthLogCreate(BaseModel):
    hydration_ml: Optional[int] = 0
    sleep_hours: Optional[float] = 0
    weight_kg: Optional[float] = 0
    steps: Optional[int] = 0

class Transaction(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    amount: float
    category: str # Food, Transport, Housing, etc.
    description: str
    type: str = "expense" # or "income"
    date: datetime = Field(default_factory=datetime.utcnow)

class TransactionCreate(BaseModel):
    amount: float
    category: str
    description: str
    type: str = "expense"

class GhostKitchen(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    owner_id: str
    name: str
    cuisine_type: str
    is_active: bool = True
    menu_items: List[dict] = [] # Simplified menu for MVP

class GhostKitchenCreate(BaseModel):
    name: str
    cuisine_type: str


# --- ROUTES: AUTH ---

@api_router.post("/auth/register", response_model=Token)
async def register(user: UserCreate):
    existing_user = await db.users.find_one({"email": user.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = get_password_hash(user.password)
    user_obj = User(
        email=user.email,
        full_name=user.full_name,
        password_hash=hashed_password
    )
    await db.users.insert_one(user_obj.dict())
    
    access_token = create_access_token(data={"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer"}

@api_router.post("/auth/login", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    user = await db.users.find_one({"email": form_data.username})
    if not user or not verify_password(form_data.password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token = create_access_token(data={"sub": user["email"]})
    return {"access_token": access_token, "token_type": "bearer"}

@api_router.get("/users/me", response_model=UserResponse)
async def read_users_me(current_user: User = Depends(get_current_user)):
    return UserResponse(**current_user)

# --- ROUTES: HEALTH ---

@api_router.post("/health/log", response_model=HealthLog)
async def create_health_log(log: HealthLogCreate, current_user: User = Depends(get_current_user)):
    # Check if log exists for today
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    existing_log = await db.health_logs.find_one({
        "user_id": current_user["id"],
        "date": {"$gte": today_start}
    })

    if existing_log:
        # Update existing
        update_data = {k: v for k, v in log.dict().items() if v is not None and v != 0}
        if not update_data:
             return HealthLog(**existing_log)
             
        # Increment hydration/steps, overwrite others
        inc_data = {}
        set_data = {}
        
        if "hydration_ml" in update_data:
            inc_data["hydration_ml"] = update_data["hydration_ml"]
        if "steps" in update_data:
            inc_data["steps"] = update_data["steps"]
        
        if "weight_kg" in update_data:
            set_data["weight_kg"] = update_data["weight_kg"]
        if "sleep_hours" in update_data:
            set_data["sleep_hours"] = update_data["sleep_hours"]
            
        update_query = {}
        if inc_data: update_query["$inc"] = inc_data
        if set_data: update_query["$set"] = set_data
        
        if update_query:
            await db.health_logs.update_one({"_id": existing_log["_id"]}, update_query)
            
        updated_log = await db.health_logs.find_one({"_id": existing_log["_id"]})
        return HealthLog(**updated_log)
    else:
        # Create new
        new_log = HealthLog(**log.dict(), user_id=current_user["id"])
        await db.health_logs.insert_one(new_log.dict())
        return new_log

@api_router.get("/health/today", response_model=HealthLog)
async def get_today_health(current_user: User = Depends(get_current_user)):
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    log = await db.health_logs.find_one({
        "user_id": current_user["id"],
        "date": {"$gte": today_start}
    })
    if log:
        return HealthLog(**log)
    # Return empty log if none exists
    return HealthLog(user_id=current_user["id"])

# --- ROUTES: BUDGET ---

@api_router.post("/budget/transaction", response_model=Transaction)
async def add_transaction(tx: TransactionCreate, current_user: User = Depends(get_current_user)):
    transaction = Transaction(**tx.dict(), user_id=current_user["id"])
    await db.transactions.insert_one(transaction.dict())
    return transaction

@api_router.get("/budget/summary")
async def get_budget_summary(current_user: User = Depends(get_current_user)):
    pipeline = [
        {"$match": {"user_id": current_user["id"]}},
        {"$group": {
            "_id": "$type",
            "total": {"$sum": "$amount"}
        }}
    ]
    cursor = db.transactions.aggregate(pipeline)
    summary = {doc["_id"]: doc["total"] for doc in await cursor.to_list(None)}
    
    # Get recent transactions
    recent = await db.transactions.find({"user_id": current_user["id"]}).sort("date", -1).limit(5).to_list(None)
    
    return {
        "summary": summary,
        "recent": [Transaction(**tx) for tx in recent]
    }

# --- ROUTES: GHOST KITCHEN (PRO) ---

@api_router.post("/kitchen/create", response_model=GhostKitchen)
async def create_kitchen(kitchen: GhostKitchenCreate, current_user: User = Depends(get_current_user)):
    new_kitchen = GhostKitchen(**kitchen.dict(), owner_id=current_user["id"])
    await db.kitchens.insert_one(new_kitchen.dict())
    return new_kitchen

@api_router.get("/kitchen/my")
async def get_my_kitchens(current_user: User = Depends(get_current_user)):
    kitchens = await db.kitchens.find({"owner_id": current_user["id"]}).to_list(None)
    return [GhostKitchen(**k) for k in kitchens]

# --- EXISTING ROUTES (Public/Mock) ---
# Keeping get_recommendations public for now, or could protect it.
# Let's keep it public for UX flow simplicity or protect it if needed. 
# We'll leave it public for this MVP stage to avoid breaking "try without login" if we wanted that, 
# but usually we want login first. Let's assume login is required for everything for now.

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

@api_router.get("/recommendations")
async def get_recommendations(emotion: Optional[str] = None):
    if not emotion:
        return MOCK_DISHES
    
    filtered = [
        item for item in MOCK_DISHES 
        if emotion in item["emotions"] 
        or (emotion == 'sadness' and ('Comfort' in item['tags'] or 'Indulgence' in item['tags']))
        or (emotion == 'energy' and ('Protein' in item['tags'] or 'Healthy' in item['tags']))
    ]
    return filtered

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO)
