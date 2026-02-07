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
    role: str = "client" # "client" or "business"
    created_at: datetime = Field(default_factory=datetime.utcnow)

class UserCreate(BaseModel):
    email: EmailStr
    full_name: str
    password: str
    role: str = "client"

class UserResponse(BaseModel):
    id: str
    email: str
    full_name: str
    role: str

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
    category: str 
    description: str
    type: str = "expense"
    date: datetime = Field(default_factory=datetime.utcnow)

class TransactionCreate(BaseModel):
    amount: float
    category: str
    description: str
    type: str = "expense"

class MenuItem(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    price: float
    description: Optional[str] = None
    calories: int = 0
    image: Optional[str] = None
    tags: List[str] = [] # Vegan, Spicy, etc.
    emotions: List[str] = [] # energy, calm, etc.

class GhostKitchen(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    owner_id: str
    name: str
    cuisine_type: str
    is_active: bool = True
    menu_items: List[MenuItem] = []

class GhostKitchenCreate(BaseModel):
    name: str
    cuisine_type: str

class MenuItemCreate(BaseModel):
    name: str
    price: float
    description: Optional[str] = None
    calories: int
    tags: List[str] = []
    emotions: List[str] = []

class OrderItem(BaseModel):
    menu_item_id: str
    name: str
    price: float
    quantity: int

class Order(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    customer_id: str
    kitchen_id: str # Ideally we group by kitchen, for MVP single kitchen order or separate orders
    items: List[OrderItem]
    total_amount: float
    status: str = "pending" # pending, confirmed, cooking, ready, delivered
    created_at: datetime = Field(default_factory=datetime.utcnow)

class OrderCreate(BaseModel):
    kitchen_id: str
    items: List[OrderItem]

class OrderStatusUpdate(BaseModel):
    status: str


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
        password_hash=hashed_password,
        role=user.role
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
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    existing_log = await db.health_logs.find_one({
        "user_id": current_user["id"],
        "date": {"$gte": today_start}
    })

    if existing_log:
        update_data = {k: v for k, v in log.dict().items() if v is not None and v != 0}
        if not update_data:
             return HealthLog(**existing_log)
             
        inc_data = {}
        set_data = {}
        if "hydration_ml" in update_data: inc_data["hydration_ml"] = update_data["hydration_ml"]
        if "steps" in update_data: inc_data["steps"] = update_data["steps"]
        if "weight_kg" in update_data: set_data["weight_kg"] = update_data["weight_kg"]
        if "sleep_hours" in update_data: set_data["sleep_hours"] = update_data["sleep_hours"]
            
        update_query = {}
        if inc_data: update_query["$inc"] = inc_data
        if set_data: update_query["$set"] = set_data
        
        if update_query:
            await db.health_logs.update_one({"_id": existing_log["_id"]}, update_query)
        updated_log = await db.health_logs.find_one({"_id": existing_log["_id"]})
        return HealthLog(**updated_log)
    else:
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
    if log: return HealthLog(**log)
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
        {"$group": {"_id": "$type", "total": {"$sum": "$amount"}}}
    ]
    cursor = db.transactions.aggregate(pipeline)
    summary = {doc["_id"]: doc["total"] for doc in await cursor.to_list(None)}
    recent = await db.transactions.find({"user_id": current_user["id"]}).sort("date", -1).limit(5).to_list(None)
    return {"summary": summary, "recent": [Transaction(**tx) for tx in recent]}

# --- ROUTES: GHOST KITCHEN (PRO) ---

@api_router.post("/kitchen/create", response_model=GhostKitchen)
async def create_kitchen(kitchen: GhostKitchenCreate, current_user: User = Depends(get_current_user)):
    if current_user["role"] != "business":
        raise HTTPException(status_code=403, detail="Only business accounts can create kitchens")
        
    new_kitchen = GhostKitchen(**kitchen.dict(), owner_id=current_user["id"])
    await db.kitchens.insert_one(new_kitchen.dict())
    return new_kitchen

@api_router.get("/kitchen/my")
async def get_my_kitchens(current_user: User = Depends(get_current_user)):
    kitchens = await db.kitchens.find({"owner_id": current_user["id"]}).to_list(None)
    return [GhostKitchen(**k) for k in kitchens]

@api_router.post("/kitchen/{kitchen_id}/menu", response_model=GhostKitchen)
async def add_menu_item(kitchen_id: str, item: MenuItemCreate, current_user: User = Depends(get_current_user)):
    kitchen = await db.kitchens.find_one({"id": kitchen_id, "owner_id": current_user["id"]})
    if not kitchen:
        raise HTTPException(status_code=404, detail="Kitchen not found")
    
    new_item = MenuItem(**item.dict())
    if not new_item.image:
        new_item.image = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=60"

    await db.kitchens.update_one(
        {"id": kitchen_id},
        {"$push": {"menu_items": new_item.dict()}}
    )
    
    updated = await db.kitchens.find_one({"id": kitchen_id})
    return GhostKitchen(**updated)

# --- ROUTES: ORDERS (New) ---

@api_router.post("/orders", response_model=Order)
async def create_order(order: OrderCreate, current_user: User = Depends(get_current_user)):
    total = sum(item.price * item.quantity for item in order.items)
    new_order = Order(
        customer_id=current_user["id"],
        kitchen_id=order.kitchen_id,
        items=order.items,
        total_amount=total
    )
    await db.orders.insert_one(new_order.dict())
    return new_order

@api_router.get("/orders/my", response_model=List[Order])
async def get_my_orders(current_user: User = Depends(get_current_user)):
    # Orders placed by client
    orders = await db.orders.find({"customer_id": current_user["id"]}).sort("created_at", -1).to_list(100)
    return [Order(**o) for o in orders]

@api_router.get("/orders/business", response_model=List[Order])
async def get_business_orders(current_user: User = Depends(get_current_user)):
    if current_user["role"] != "business":
         raise HTTPException(status_code=403, detail="Access denied")
    
    # Get all kitchens owned by user
    kitchens = await db.kitchens.find({"owner_id": current_user["id"]}).to_list(None)
    kitchen_ids = [k["id"] for k in kitchens]
    
    orders = await db.orders.find({"kitchen_id": {"$in": kitchen_ids}}).sort("created_at", -1).to_list(100)
    return [Order(**o) for o in orders]

@api_router.patch("/orders/{order_id}/status", response_model=Order)
async def update_order_status(order_id: str, status_update: OrderStatusUpdate, current_user: User = Depends(get_current_user)):
    order = await db.orders.find_one({"id": order_id})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    # Verify ownership of kitchen associated with order
    kitchen = await db.kitchens.find_one({"id": order["kitchen_id"], "owner_id": current_user["id"]})
    if not kitchen:
        raise HTTPException(status_code=403, detail="Not authorized to manage this order")
        
    await db.orders.update_one({"id": order_id}, {"$set": {"status": status_update.status}})
    updated = await db.orders.find_one({"id": order_id})
    return Order(**updated)


# --- RECOMMENDATIONS ---

MOCK_DISHES = [
    {
        "id": "1", "name": "Avocado Toast (Mock)", "restaurant": "Green Cafe", "price": 12.50,
        "calories": 450, "image": "https://images.unsplash.com/photo-1525351484163-7529414395d8?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=60",
        "tags": ["Healthy", "Breakfast"], "emotions": ["focus", "energy"], "rating": 4.8, "time": "15-20 min"
    }
]

@api_router.get("/recommendations")
async def get_recommendations(emotion: Optional[str] = None):
    pipeline = [
        {"$unwind": "$menu_items"},
        {"$project": {
            "id": "$menu_items.id",
            "name": "$menu_items.name",
            "restaurant": "$name",
            "restaurant_id": "$id", # Added for ordering linkage
            "price": "$menu_items.price",
            "calories": "$menu_items.calories",
            "image": "$menu_items.image",
            "tags": "$menu_items.tags",
            "emotions": "$menu_items.emotions",
            "rating": {"$literal": 4.5},
            "time": {"$literal": "20-30 min"}
        }}
    ]
    
    cursor = db.kitchens.aggregate(pipeline)
    real_dishes = await cursor.to_list(100)
    
    all_dishes = real_dishes if real_dishes else MOCK_DISHES

    if not emotion:
        return all_dishes
    
    filtered = [
        item for item in all_dishes 
        if emotion in item.get("emotions", [])
        or (emotion == 'sadness' and ('Comfort' in item.get('tags', []) or 'Indulgence' in item.get('tags', [])))
        or (emotion == 'energy' and ('Protein' in item.get('tags', []) or 'Healthy' in item.get('tags', [])))
        or (emotion == 'calm' and ('Vegan' in item.get('tags', []) or 'Healthy' in item.get('tags', [])))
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

@api_router.patch("/users/migrate")
async def migrate_users():
    await db.users.update_many(
        {"role": {"$exists": False}},
        {"$set": {"role": "client"}}
    )
    return {"status": "migrated"}

@api_router.patch("/users/migrate")
async def migrate_users():
    await db.users.update_many(
        {"role": {"$exists": False}},
        {"$set": {"role": "client"}}
    )
    return {"status": "migrated"}
