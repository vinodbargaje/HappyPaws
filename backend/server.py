from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr, field_validator
from typing import List, Optional, Literal
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
import razorpay
from enum import Enum

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'your-secret-key-change-in-production')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days

# Razorpay Configuration
RAZORPAY_KEY_ID = os.environ.get('RAZORPAY_KEY_ID', '')
RAZORPAY_KEY_SECRET = os.environ.get('RAZORPAY_KEY_SECRET', '')
razorpay_client = razorpay.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET)) if RAZORPAY_KEY_ID else None

# Security
security = HTTPBearer()

app = FastAPI()
api_router = APIRouter(prefix="/api")

# Enums and Constants
class UserRole(str, Enum):
    PET_OWNER = "pet_owner"
    PET_CAREGIVER = "pet_caregiver"
    ADMIN = "admin"

class PlanType(str, Enum):
    FREE = "free"
    PAID = "paid"

class EngagementStatus(str, Enum):
    PENDING = "pending"
    ACCEPTED = "accepted"
    DECLINED = "declined"
    COMPLETED = "completed"

PET_TYPES = ["Dog", "Cat", "Bird", "Fish", "Rabbit", "Reptile", "Other"]
SERVICES = [
    "Dog Walking",
    "Pet Sitting (Day)",
    "Pet Sitting (Overnight)",
    "Feeding & Watering",
    "Bathing & Grooming",
    "Basic Training",
    "Medication Administration",
    "Vet Visit Assistance",
    "Playtime & Exercise",
    "Pet Boarding",
    "Custom/Other Services"
]

# Models
class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    phone: str
    role: UserRole

class UserRegister(UserBase):
    password: str
    location: str
    
class PetOwnerRegister(UserRegister):
    role: Literal[UserRole.PET_OWNER] = UserRole.PET_OWNER
    pet_types: List[str]
    number_of_pets: int
    preferred_services: List[str]
    pincode: str
    area: str

class PetCaregiverRegister(UserRegister):
    role: Literal[UserRole.PET_CAREGIVER] = UserRole.PET_CAREGIVER
    experience_years: int
    services_offered: List[str]
    availability_days: List[str]
    availability_time_slots: List[str]
    service_radius: str
    certifications: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict

class EngagementCreate(BaseModel):
    caregiver_id: str
    services: List[str]
    preferred_date: Optional[str] = None
    notes: Optional[str] = None

class EngagementUpdate(BaseModel):
    status: EngagementStatus

class RatingCreate(BaseModel):
    caregiver_id: str
    engagement_id: str
    rating: int = Field(..., ge=1, le=5)
    review: Optional[str] = None

class PaymentOrderCreate(BaseModel):
    amount: int
    plan_type: PlanType = PlanType.PAID

class PaymentVerify(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str

# Utility Functions
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def decode_token(token: str) -> dict:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    payload = decode_token(token)
    user_id = payload.get("user_id")
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

# Authentication Routes
@api_router.post("/auth/register/pet-owner", response_model=TokenResponse)
async def register_pet_owner(data: PetOwnerRegister):
    existing = await db.users.find_one({"email": data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "email": data.email,
        "password": hash_password(data.password),
        "full_name": data.full_name,
        "phone": data.phone,
        "role": UserRole.PET_OWNER,
        "location": data.location,
        "plan": PlanType.FREE,
        "engagement_count": 0,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "pet_types": data.pet_types,
        "number_of_pets": data.number_of_pets,
        "preferred_services": data.preferred_services,
        "pincode": data.pincode,
        "area": data.area
    }
    # Insert with _id handling
    doc_to_insert = user_doc.copy()
    await db.users.insert_one(doc_to_insert)
    
    token = create_access_token({"user_id": user_id, "role": UserRole.PET_OWNER})
    # Return clean user data without password
    return_user = {k: v for k, v in user_doc.items() if k != "password"}
    return {"access_token": token, "user": return_user}

@api_router.post("/auth/register/pet-caregiver", response_model=TokenResponse)
async def register_pet_caregiver(data: PetCaregiverRegister):
    existing = await db.users.find_one({"email": data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "email": data.email,
        "password": hash_password(data.password),
        "full_name": data.full_name,
        "phone": data.phone,
        "role": UserRole.PET_CAREGIVER,
        "location": data.location,
        "plan": PlanType.FREE,
        "engagement_count": 0,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "experience_years": data.experience_years,
        "services_offered": data.services_offered,
        "availability_days": data.availability_days,
        "availability_time_slots": data.availability_time_slots,
        "service_radius": data.service_radius,
        "certifications": data.certifications,
        "rating": 0.0,
        "total_reviews": 0
    }
    # Insert with _id handling
    doc_to_insert = user_doc.copy()
    await db.users.insert_one(doc_to_insert)
    
    token = create_access_token({"user_id": user_id, "role": UserRole.PET_CAREGIVER})
    # Return clean user data without password
    return_user = {k: v for k, v in user_doc.items() if k != "password"}
    return {"access_token": token, "user": return_user}

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(data: UserLogin):
    user = await db.users.find_one({"email": data.email}, {"_id": 0})
    if not user or not verify_password(data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_access_token({"user_id": user["id"], "role": user["role"]})
    # Return clean user data without password
    return_user = {k: v for k, v in user.items() if k != "password"}
    return {"access_token": token, "user": return_user}

@api_router.get("/auth/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    return current_user

# Pet Caregiver Routes
@api_router.get("/pet-caregivers")
async def get_caregivers(
    service: Optional[str] = None,
    location: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    query = {"role": UserRole.PET_CAREGIVER}
    if service:
        query["services_offered"] = service
    if location:
        query["location"] = {"$regex": location, "$options": "i"}
    
    caregivers = await db.users.find(query, {"_id": 0, "password": 0}).to_list(100)
    return caregivers

@api_router.get("/pet-caregivers/{caregiver_id}")
async def get_caregiver(caregiver_id: str, current_user: dict = Depends(get_current_user)):
    caregiver = await db.users.find_one({"id": caregiver_id, "role": UserRole.PET_CAREGIVER}, {"_id": 0, "password": 0})
    if not caregiver:
        raise HTTPException(status_code=404, detail="Caregiver not found")
    
    # Get ratings
    ratings = await db.ratings.find({"caregiver_id": caregiver_id}, {"_id": 0}).to_list(100)
    caregiver["ratings"] = ratings
    return caregiver

# Engagement Routes
@api_router.post("/engagements")
async def create_engagement(data: EngagementCreate, current_user: dict = Depends(get_current_user)):
    if current_user["role"] != UserRole.PET_OWNER:
        raise HTTPException(status_code=403, detail="Only pet owners can create engagements")
    
    # Check engagement limit for free plan
    if current_user["plan"] == PlanType.FREE and current_user["engagement_count"] >= 2:
        raise HTTPException(
            status_code=402,
            detail="Free plan limit reached. Please upgrade to paid plan."
        )
    
    engagement_id = str(uuid.uuid4())
    engagement_doc = {
        "id": engagement_id,
        "owner_id": current_user["id"],
        "owner_name": current_user["full_name"],
        "caregiver_id": data.caregiver_id,
        "services": data.services,
        "preferred_date": data.preferred_date,
        "notes": data.notes,
        "status": EngagementStatus.PENDING,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    # Insert with _id handling
    doc_to_insert = engagement_doc.copy()
    await db.engagements.insert_one(doc_to_insert)
    
    # Increment engagement count
    await db.users.update_one(
        {"id": current_user["id"]},
        {"$inc": {"engagement_count": 1}}
    )
    
    return {"message": "Engagement request created", "engagement": engagement_doc}

@api_router.get("/engagements")
async def get_engagements(current_user: dict = Depends(get_current_user)):
    if current_user["role"] == UserRole.PET_OWNER:
        query = {"owner_id": current_user["id"]}
    else:
        query = {"caregiver_id": current_user["id"]}
    
    engagements = await db.engagements.find(query, {"_id": 0}).to_list(100)
    
    # Populate caregiver/owner info
    for eng in engagements:
        if current_user["role"] == UserRole.PET_OWNER:
            caregiver = await db.users.find_one({"id": eng["caregiver_id"]}, {"_id": 0, "password": 0})
            eng["caregiver"] = caregiver
        else:
            owner = await db.users.find_one({"id": eng["owner_id"]}, {"_id": 0, "password": 0})
            eng["owner"] = owner
    
    return engagements

@api_router.put("/engagements/{engagement_id}")
async def update_engagement(
    engagement_id: str,
    data: EngagementUpdate,
    current_user: dict = Depends(get_current_user)
):
    engagement = await db.engagements.find_one({"id": engagement_id}, {"_id": 0})
    if not engagement:
        raise HTTPException(status_code=404, detail="Engagement not found")
    
    # Only caregiver can accept/decline
    if current_user["role"] == UserRole.PET_CAREGIVER and engagement["caregiver_id"] == current_user["id"]:
        if data.status == EngagementStatus.ACCEPTED:
            # Check caregiver's engagement limit
            if current_user["plan"] == PlanType.FREE and current_user["engagement_count"] >= 2:
                raise HTTPException(
                    status_code=402,
                    detail="Free plan limit reached. Please upgrade to paid plan."
                )
            await db.users.update_one(
                {"id": current_user["id"]},
                {"$inc": {"engagement_count": 1}}
            )
    
    await db.engagements.update_one(
        {"id": engagement_id},
        {"$set": {"status": data.status, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    return {"message": "Engagement updated"}

# Rating Routes
@api_router.post("/ratings")
async def create_rating(data: RatingCreate, current_user: dict = Depends(get_current_user)):
    if current_user["role"] != UserRole.PET_OWNER:
        raise HTTPException(status_code=403, detail="Only pet owners can rate caregivers")
    
    # Check if engagement exists and is completed
    engagement = await db.engagements.find_one({
        "id": data.engagement_id,
        "owner_id": current_user["id"],
        "status": EngagementStatus.COMPLETED
    }, {"_id": 0})
    if not engagement:
        raise HTTPException(status_code=404, detail="Completed engagement not found")
    
    # Check if already rated
    existing = await db.ratings.find_one({
        "engagement_id": data.engagement_id,
        "owner_id": current_user["id"]
    }, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Already rated this engagement")
    
    rating_id = str(uuid.uuid4())
    rating_doc = {
        "id": rating_id,
        "caregiver_id": data.caregiver_id,
        "engagement_id": data.engagement_id,
        "owner_id": current_user["id"],
        "owner_name": current_user["full_name"],
        "rating": data.rating,
        "review": data.review,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    # Insert with _id handling
    doc_to_insert = rating_doc.copy()
    await db.ratings.insert_one(doc_to_insert)
    
    # Update caregiver's average rating
    pipeline = [
        {"$match": {"caregiver_id": data.caregiver_id}},
        {"$group": {"_id": None, "avg_rating": {"$avg": "$rating"}, "count": {"$sum": 1}}}
    ]
    result = await db.ratings.aggregate(pipeline).to_list(1)
    if result:
        await db.users.update_one(
            {"id": data.caregiver_id},
            {"$set": {"rating": round(result[0]["avg_rating"], 1), "total_reviews": result[0]["count"]}}
        )
    
    return {"message": "Rating submitted", "rating": rating_doc}

@api_router.get("/ratings/{caregiver_id}")
async def get_ratings(caregiver_id: str):
    ratings = await db.ratings.find({"caregiver_id": caregiver_id}, {"_id": 0}).to_list(100)
    return ratings

# Payment Routes
@api_router.post("/payment/create-order")
async def create_payment_order(data: PaymentOrderCreate, current_user: dict = Depends(get_current_user)):
    if not razorpay_client:
        raise HTTPException(status_code=503, detail="Payment service not configured")
    
    order_data = {
        "amount": data.amount,
        "currency": "INR",
        "payment_capture": 1
    }
    razorpay_order = razorpay_client.order.create(order_data)
    
    # Save order to DB
    order_doc = {
        "id": str(uuid.uuid4()),
        "user_id": current_user["id"],
        "razorpay_order_id": razorpay_order["id"],
        "amount": data.amount,
        "plan_type": data.plan_type,
        "status": "created",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    # Insert with _id handling
    doc_to_insert = order_doc.copy()
    await db.payments.insert_one(doc_to_insert)
    
    return {
        "order_id": razorpay_order["id"],
        "amount": razorpay_order["amount"],
        "currency": razorpay_order["currency"],
        "key_id": RAZORPAY_KEY_ID
    }

@api_router.post("/payment/verify")
async def verify_payment(data: PaymentVerify, current_user: dict = Depends(get_current_user)):
    if not razorpay_client:
        raise HTTPException(status_code=503, detail="Payment service not configured")
    
    try:
        razorpay_client.utility.verify_payment_signature({
            'razorpay_order_id': data.razorpay_order_id,
            'razorpay_payment_id': data.razorpay_payment_id,
            'razorpay_signature': data.razorpay_signature
        })
        
        # Update payment status
        await db.payments.update_one(
            {"razorpay_order_id": data.razorpay_order_id},
            {"$set": {
                "status": "completed",
                "razorpay_payment_id": data.razorpay_payment_id,
                "completed_at": datetime.now(timezone.utc).isoformat()
            }}
        )
        
        # Upgrade user plan
        await db.users.update_one(
            {"id": current_user["id"]},
            {"$set": {"plan": PlanType.PAID}}
        )
        
        return {"message": "Payment verified and plan upgraded", "status": "success"}
    except Exception as e:
        raise HTTPException(status_code=400, detail="Payment verification failed")

@api_router.get("/payment/status")
async def get_payment_status(current_user: dict = Depends(get_current_user)):
    payments = await db.payments.find({"user_id": current_user["id"]}, {"_id": 0}).to_list(100)
    return payments

# Admin Routes
@api_router.post("/admin/seed")
async def seed_admin():
    """Create admin user if not exists"""
    admin_email = os.environ.get('ADMIN_EMAIL', 'admin@petconnect.com')
    admin_password = os.environ.get('ADMIN_PASSWORD', 'admin123')
    
    existing = await db.users.find_one({"email": admin_email}, {"_id": 0})
    if existing:
        return {"message": "Admin already exists"}
    
    admin_id = str(uuid.uuid4())
    admin_doc = {
        "id": admin_id,
        "email": admin_email,
        "password": hash_password(admin_password),
        "full_name": "Admin",
        "phone": "0000000000",
        "role": UserRole.ADMIN,
        "location": "Headquarters",
        "plan": PlanType.PAID,
        "engagement_count": 0,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    doc_to_insert = admin_doc.copy()
    await db.users.insert_one(doc_to_insert)
    
    return {"message": "Admin user created successfully", "email": admin_email}

@api_router.get("/admin/users")
async def get_all_users(current_user: dict = Depends(get_current_user)):
    if current_user["role"] != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    users = await db.users.find({}, {"_id": 0, "password": 0}).to_list(1000)
    return users

@api_router.get("/admin/stats")
async def get_stats(current_user: dict = Depends(get_current_user)):
    if current_user["role"] != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    total_users = await db.users.count_documents({})
    pet_owners = await db.users.count_documents({"role": UserRole.PET_OWNER})
    pet_caregivers = await db.users.count_documents({"role": UserRole.PET_CAREGIVER})
    free_users = await db.users.count_documents({"plan": PlanType.FREE})
    paid_users = await db.users.count_documents({"plan": PlanType.PAID})
    total_engagements = await db.engagements.count_documents({})
    total_ratings = await db.ratings.count_documents({})
    
    return {
        "total_users": total_users,
        "pet_owners": pet_owners,
        "pet_caregivers": pet_caregivers,
        "free_users": free_users,
        "paid_users": paid_users,
        "total_engagements": total_engagements,
        "total_ratings": total_ratings
    }

@api_router.get("/admin/payments")
async def get_all_payments(current_user: dict = Depends(get_current_user)):
    if current_user["role"] != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    payments = await db.payments.find({}, {"_id": 0}).to_list(1000)
    return payments

class SuspendUserRequest(BaseModel):
    suspended: bool

@api_router.put("/admin/users/{user_id}/suspend")
async def suspend_user(user_id: str, data: SuspendUserRequest, current_user: dict = Depends(get_current_user)):
    if current_user["role"] != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    result = await db.users.update_one(
        {"id": user_id},
        {"$set": {"suspended": data.suspended}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {"message": f"User {'suspended' if data.suspended else 'activated'} successfully"}

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()