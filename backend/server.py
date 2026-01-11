from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import bcrypt
import random
from fastapi import File, UploadFile
import aiofiles
from ai_agents import (
    health_ai_agent,
    edu_ai_agent,
    biz_ai_agent,
    creatix_ai_agent,
    cyber_ai_agent,
    media_ai_agent,
    voice_ai_agent,
    media_video_creation_agent
)
from omni_agents import (
    omni_governor_analyze_system,
    omni_governor_auto_improve,
    omni_governor_chat,
    admin_ai_agent,
    support_ai_agent
)


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'amartha-secret-key-change-in-production')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days

# Emergent LLM Key
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY', '')

# Create the main app
app = FastAPI(title="Amartha.io API")

# Create router with /api prefix
api_router = APIRouter(prefix="/api")

security = HTTPBearer()

# ==================== MODELS ====================

class UserRegister(BaseModel):
    email: EmailStr
    mobile: str
    password: str
    full_name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class AdminLogin(BaseModel):
    username: str
    password: str

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    mobile: str
    password_hash: str
    full_name: str
    role: str = "user"  # user or admin
    subscription_plan: str = "trial"  # trial, starter, pro, enterprise, lifetime
    trial_start: Optional[datetime] = None
    trial_end: Optional[datetime] = None
    subscription_start: Optional[datetime] = None
    subscription_end: Optional[datetime] = None
    modules_access: List[str] = []  # List of accessible modules
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TrialUsage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    module: str
    trial_used: bool = False
    percentage_shown: int = 25  # 25% output for trial
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Feedback(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    module: str
    rating: int  # 1-5
    comment: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class OTPRequest(BaseModel):
    mobile: str

class OTPVerify(BaseModel):
    mobile: str
    otp: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: dict

# ==================== HELPER FUNCTIONS ====================

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def verify_token(token: str) -> dict:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    payload = verify_token(token)
    user_id = payload.get("user_id")
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

async def get_current_admin(credentials: HTTPAuthorizationCredentials = Depends(security)):
    user = await get_current_user(credentials)
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user

# Store OTPs temporarily (in production, use Redis)
otp_store = {}

def generate_otp() -> str:
    return str(random.randint(100000, 999999))

# ==================== AUTH ROUTES ====================

@api_router.post("/auth/register", response_model=TokenResponse)
async def register_user(user_data: UserRegister):
    # Check if user exists
    existing = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    trial_start = datetime.now(timezone.utc)
    trial_end = trial_start + timedelta(days=1)  # 1 day trial
    
    user = User(
        email=user_data.email,
        mobile=user_data.mobile,
        password_hash=hash_password(user_data.password),
        full_name=user_data.full_name,
        role="user",
        subscription_plan="trial",
        trial_start=trial_start,
        trial_end=trial_end,
        modules_access=["healthos", "eduos", "bizos", "creatixos", "cyberos", "voiceos"]
    )
    
    user_dict = user.model_dump()
    user_dict['trial_start'] = user_dict['trial_start'].isoformat()
    user_dict['trial_end'] = user_dict['trial_end'].isoformat()
    user_dict['created_at'] = user_dict['created_at'].isoformat()
    user_dict['updated_at'] = user_dict['updated_at'].isoformat()
    if user_dict['subscription_start']:
        user_dict['subscription_start'] = user_dict['subscription_start'].isoformat()
    if user_dict['subscription_end']:
        user_dict['subscription_end'] = user_dict['subscription_end'].isoformat()
    
    await db.users.insert_one(user_dict)
    
    # Create token
    token = create_access_token({"user_id": user.id, "email": user.email, "role": user.role})
    
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "role": user.role,
            "subscription_plan": user.subscription_plan
        }
    }

@api_router.post("/auth/login", response_model=TokenResponse)
async def login_user(login_data: UserLogin):
    user = await db.users.find_one({"email": login_data.email}, {"_id": 0})
    if not user or not verify_password(login_data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_access_token({"user_id": user["id"], "email": user["email"], "role": user["role"]})
    
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user["id"],
            "email": user["email"],
            "full_name": user["full_name"],
            "role": user["role"],
            "subscription_plan": user["subscription_plan"]
        }
    }

@api_router.post("/auth/send-otp")
async def send_otp(otp_request: OTPRequest):
    # Generate OTP
    otp = generate_otp()
    otp_store[otp_request.mobile] = {"otp": otp, "expires": datetime.now(timezone.utc) + timedelta(minutes=10)}
    
    # In production, send SMS via Twilio/MSG91
    # For now, return OTP (DEVELOPMENT ONLY)
    logging.info(f"OTP for {otp_request.mobile}: {otp}")
    
    return {"message": "OTP sent successfully", "otp": otp}  # Remove otp in production

@api_router.post("/auth/verify-otp")
async def verify_otp(otp_verify: OTPVerify):
    stored = otp_store.get(otp_verify.mobile)
    if not stored:
        raise HTTPException(status_code=400, detail="OTP not found or expired")
    
    if stored["expires"] < datetime.now(timezone.utc):
        del otp_store[otp_verify.mobile]
        raise HTTPException(status_code=400, detail="OTP expired")
    
    if stored["otp"] != otp_verify.otp:
        raise HTTPException(status_code=400, detail="Invalid OTP")
    
    # OTP verified
    del otp_store[otp_verify.mobile]
    return {"message": "OTP verified successfully", "verified": True}

@api_router.post("/admin/login", response_model=TokenResponse)
async def admin_login(login_data: AdminLogin):
    # Check for admin user (username: admin, password stored in DB)
    admin = await db.users.find_one({"email": login_data.username, "role": "admin"}, {"_id": 0})
    
    if not admin:
        # Create default admin if doesn't exist (FIRST TIME SETUP)
        if login_data.username == "admin@amartha.io" and login_data.password == "Admin@123":
            admin_user = User(
                email="admin@amartha.io",
                mobile="0000000000",
                password_hash=hash_password("Admin@123"),
                full_name="Amartha Admin",
                role="admin",
                subscription_plan="lifetime",
                modules_access=["healthos", "eduos", "bizos", "creatixos", "cyberos", "voiceos"]
            )
            
            admin_dict = admin_user.model_dump()
            admin_dict['created_at'] = admin_dict['created_at'].isoformat()
            admin_dict['updated_at'] = admin_dict['updated_at'].isoformat()
            if admin_dict['trial_start']:
                admin_dict['trial_start'] = admin_dict['trial_start'].isoformat()
            if admin_dict['trial_end']:
                admin_dict['trial_end'] = admin_dict['trial_end'].isoformat()
            if admin_dict['subscription_start']:
                admin_dict['subscription_start'] = admin_dict['subscription_start'].isoformat()
            if admin_dict['subscription_end']:
                admin_dict['subscription_end'] = admin_dict['subscription_end'].isoformat()
            
            await db.users.insert_one(admin_dict)
            admin = admin_dict
        else:
            raise HTTPException(status_code=401, detail="Invalid admin credentials")
    else:
        if not verify_password(login_data.password, admin["password_hash"]):
            raise HTTPException(status_code=401, detail="Invalid admin credentials")
    
    token = create_access_token({"user_id": admin["id"], "email": admin["email"], "role": "admin"})
    
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": admin["id"],
            "email": admin["email"],
            "full_name": admin["full_name"],
            "role": "admin",
            "subscription_plan": "lifetime"
        }
    }

# ==================== USER ROUTES ====================

@api_router.get("/user/profile")
async def get_profile(current_user: dict = Depends(get_current_user)):
    return current_user

@api_router.get("/user/subscription")
async def get_subscription(current_user: dict = Depends(get_current_user)):
    trial_active = False
    if current_user.get("trial_end"):
        trial_end = datetime.fromisoformat(current_user["trial_end"])
        trial_active = datetime.now(timezone.utc) < trial_end
    
    return {
        "subscription_plan": current_user.get("subscription_plan"),
        "trial_active": trial_active,
        "trial_end": current_user.get("trial_end"),
        "modules_access": current_user.get("modules_access", [])
    }

@api_router.get("/modules/check-access/{module}")
async def check_module_access(module: str, current_user: dict = Depends(get_current_user)):
    modules = current_user.get("modules_access", [])
    has_access = module.lower() in [m.lower() for m in modules]
    
    # Check trial status
    is_trial = current_user.get("subscription_plan") == "trial"
    trial_active = False
    if current_user.get("trial_end"):
        trial_end = datetime.fromisoformat(current_user["trial_end"])
        trial_active = datetime.now(timezone.utc) < trial_end
    
    return {
        "has_access": has_access,
        "is_trial": is_trial and trial_active,
        "subscription_plan": current_user.get("subscription_plan")
    }

@api_router.post("/feedback/submit")
async def submit_feedback(feedback_data: dict, current_user: dict = Depends(get_current_user)):
    feedback = Feedback(
        user_id=current_user["id"],
        module=feedback_data.get("module"),
        rating=feedback_data.get("rating"),
        comment=feedback_data.get("comment")
    )
    
    feedback_dict = feedback.model_dump()
    feedback_dict['created_at'] = feedback_dict['created_at'].isoformat()
    
    await db.feedback.insert_one(feedback_dict)
    
    return {"message": "Feedback submitted successfully", "id": feedback.id}

# ==================== ADMIN ROUTES ====================

@api_router.get("/admin/users")
async def get_all_users(current_admin: dict = Depends(get_current_admin)):
    users = await db.users.find({"role": "user"}, {"_id": 0, "password_hash": 0}).to_list(1000)
    return {"users": users, "total": len(users)}

@api_router.get("/admin/analytics")
async def get_analytics(current_admin: dict = Depends(get_current_admin)):
    total_users = await db.users.count_documents({"role": "user"})
    trial_users = await db.users.count_documents({"subscription_plan": "trial"})
    paid_users = await db.users.count_documents({"subscription_plan": {"$ne": "trial"}})
    
    feedback_count = await db.feedback.count_documents({})
    
    return {
        "total_users": total_users,
        "trial_users": trial_users,
        "paid_users": paid_users,
        "total_feedback": feedback_count
    }


# ==================== OMNI-GOVERNOR ROUTES ====================

@api_router.get("/omni/system-analysis")
async def omni_system_analysis(current_admin: dict = Depends(get_current_admin)):
    """OMNI-GOVERNOR: Analyze entire system"""
    
    # Get all feedback
    feedback_list = await db.feedback.find({}, {"_id": 0}).to_list(1000)
    
    # Get module performance stats
    module_performance = {}
    for module in ["healthos", "eduos", "bizos", "creatixos", "cyberos", "voiceos"]:
        module_feedback = [f for f in feedback_list if f.get("module") == module]
        if module_feedback:
            avg_rating = sum(f.get("rating", 0) for f in module_feedback) / len(module_feedback)
            module_performance[module] = {
                "total_feedback": len(module_feedback),
                "avg_rating": round(avg_rating, 2),
                "usage_count": await db.module_outputs.count_documents({"module": module})
            }
    
    # Get user stats
    user_stats = {
        "total_users": await db.users.count_documents({"role": "user"}),
        "trial_users": await db.users.count_documents({"subscription_plan": "trial"}),
        "paid_users": await db.users.count_documents({"subscription_plan": {"$ne": "trial"}})
    }
    
    # Run OMNI analysis
    analysis = await omni_governor_analyze_system(feedback_list, module_performance, user_stats)
    
    # Save analysis
    analysis_record = {
        "id": str(uuid.uuid4()),
        "analysis": analysis,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.omni_analyses.insert_one(analysis_record)
    
    return {"success": True, "analysis": analysis}


@api_router.post("/omni/auto-improve")
async def omni_auto_improve(
    module_name: str,
    issue_description: str,
    current_admin: dict = Depends(get_current_admin)
):
    """OMNI-GOVERNOR: Get improvement suggestions for a module"""
    
    # Get recent feedback for this module
    feedback_samples = await db.feedback.find(
        {"module": module_name},
        {"_id": 0}
    ).sort("created_at", -1).limit(20).to_list(20)
    
    improvement_plan = await omni_governor_auto_improve(module_name, issue_description, feedback_samples)
    
    return {"success": True, "improvement_plan": improvement_plan}


@api_router.post("/omni/chat")
async def omni_chat(
    query: str,
    current_analysis: Optional[dict] = None,
    current_admin: dict = Depends(get_current_admin)
):
    """OMNI-GOVERNOR: Chat interface with predictions"""
    
    response = await omni_governor_chat(query, current_analysis)
    
    # Save conversation
    chat_record = {
        "id": str(uuid.uuid4()),
        "admin_id": current_admin["id"],
        "query": query,
        "response": response,
        "chat_type": "omni",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.omni_chats.insert_one(chat_record)
    
    return {"success": True, "response": response}


# ==================== ADMIN AI AGENT ROUTES ====================

@api_router.post("/admin/ai-chat")
async def admin_ai_chat(
    query: str,
    current_admin: dict = Depends(get_current_admin)
):
    """Admin Super AI Agent: Chat interface"""
    
    # Get system context for AI
    context = {
        "total_users": await db.users.count_documents({"role": "user"}),
        "trial_users": await db.users.count_documents({"subscription_plan": "trial"}),
        "paid_users": await db.users.count_documents({"subscription_plan": {"$ne": "trial"}}),
        "total_feedback": await db.feedback.count_documents({})
    }
    
    response = await admin_ai_agent(query, context)
    
    # Save conversation
    chat_record = {
        "id": str(uuid.uuid4()),
        "admin_id": current_admin["id"],
        "query": query,
        "response": response,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.admin_chats.insert_one(chat_record)
    
    return {"success": True, "response": response}


@api_router.get("/admin/ai-chat/history")
async def get_admin_chat_history(current_admin: dict = Depends(get_current_admin)):
    """Get admin AI chat history"""
    
    history = await db.admin_chats.find(
        {"admin_id": current_admin["id"]},
        {"_id": 0}
    ).sort("created_at", -1).limit(50).to_list(50)
    
    return {"success": True, "history": history}


# ==================== SUPPORT AI ROUTES ====================

@api_router.post("/support/query")
async def support_query(query: str, language: str = "en"):
    """Public support endpoint (no auth required)"""
    
    response = await support_ai_agent(query, language)
    
    # Save support ticket
    ticket_record = {
        "id": str(uuid.uuid4()),
        "query": query,
        "language": language,
        "response": response,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.support_tickets.insert_one(ticket_record)
    
    return {"success": True, "response": response}


@api_router.get("/admin/support-tickets")
async def get_support_tickets(current_admin: dict = Depends(get_current_admin)):
    """Admin: View all support tickets"""
    
    tickets = await db.support_tickets.find({}, {"_id": 0}).sort("created_at", -1).limit(100).to_list(100)
    
    return {"success": True, "tickets": tickets, "total": len(tickets)}

@api_router.get("/admin/feedback")
async def get_all_feedback(current_admin: dict = Depends(get_current_admin)):
    feedback_list = await db.feedback.find({}, {"_id": 0}).to_list(1000)
    return {"feedback": feedback_list, "total": len(feedback_list)}

# ==================== HEALTH CHECK ====================

@api_router.get("/")
async def root():
    return {"message": "Amartha.io API - World's First Self-Evolving AI OS", "status": "active"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "service": "amartha-api"}


# ==================== MODULE ROUTES ====================

# Helper: Check if user's trial output should be limited
async def check_trial_status(current_user: dict) -> bool:
    """Returns True if user is on active trial"""
    if current_user.get("subscription_plan") != "trial":
        return False
    
    trial_end = current_user.get("trial_end")
    if not trial_end:
        return False
    
    trial_end_dt = datetime.fromisoformat(trial_end)
    return datetime.now(timezone.utc) < trial_end_dt

# ==================== HEALTH OS ====================

@api_router.post("/healthos/upload-report")
async def healthos_upload_report(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    """HealthOS: Upload health report (PDF/Image)"""
    
    # Save file temporarily
    file_path = f"/tmp/{uuid.uuid4()}_{file.filename}"
    
    try:
        async with aiofiles.open(file_path, 'wb') as out_file:
            content = await file.read()
            await out_file.write(content)
        
        # Extract text from file (basic implementation)
        import os
        file_ext = os.path.splitext(file.filename)[1].lower()
        
        if file_ext == '.pdf':
            # For PDF, we'll use a simple text extraction
            # In production, use PyPDF2 or pdfplumber
            report_text = f"PDF Report uploaded: {file.filename}. Please describe your health concerns and test results in the text field."
        else:
            # For images, we'd use OCR (Tesseract) in production
            report_text = f"Image uploaded: {file.filename}. Please describe your health report details in the text field."
        
        return {"success": True, "report_text": report_text, "filename": file.filename}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"File upload failed: {str(e)}")
    finally:
        # Cleanup
        if os.path.exists(file_path):
            os.remove(file_path)

@api_router.post("/healthos/analyze")
async def healthos_analyze(
    report_text: str,
    age: Optional[int] = None,
    weight: Optional[str] = None,
    height: Optional[str] = None,
    gender: Optional[str] = None,
    medical_conditions: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    """HealthOS: Analyze health report and generate personalized plan"""
    
    is_trial = await check_trial_status(current_user)
    
    user_profile = {
        "name": current_user.get("full_name"),
        "age": age,
        "weight": weight,
        "height": height,
        "gender": gender,
        "medical_conditions": medical_conditions
    }
    
    result = await health_ai_agent(report_text, user_profile, is_trial)
    
    # Save to database
    analysis_record = {
        "id": str(uuid.uuid4()),
        "user_id": current_user["id"],
        "module": "healthos",
        "input_data": {"report_text": report_text[:200], "profile": user_profile},
        "output_data": result,
        "is_trial": is_trial,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.module_outputs.insert_one(analysis_record)
    
    return {"success": True, "data": result, "is_trial": is_trial}

# ==================== EDU OS ====================

@api_router.post("/eduos/create-syllabus")
async def eduos_create_syllabus(
    subject: str,
    student_type: Optional[str] = None,
    grade_class: Optional[str] = None,
    stream: Optional[str] = None,
    study_preference: Optional[str] = None,
    level: str = "beginner",
    learning_goals: str = "",
    current_user: dict = Depends(get_current_user)
):
    """EduOS: Create personalized learning syllabus with student verification"""
    
    is_trial = await check_trial_status(current_user)
    
    # Enhanced prompt with student verification
    student_context = f"""
Student Profile:
- Type: {student_type or 'General'}
- Grade/Class: {grade_class or 'Not specified'}
- Stream/Field: {stream or 'General'}
- Study Focus: {study_preference or 'Mixed'}
"""
    
    result = await edu_ai_agent(
        subject=subject, 
        level=level, 
        learning_goals=f"{student_context}\n\nGoals: {learning_goals}",
        is_trial=is_trial
    )
    
    # Save to database
    syllabus_record = {
        "id": str(uuid.uuid4()),
        "user_id": current_user["id"],
        "module": "eduos",
        "input_data": {
            "subject": subject,
            "student_type": student_type,
            "grade_class": grade_class,
            "stream": stream,
            "study_preference": study_preference,
            "level": level,
            "goals": learning_goals
        },
        "output_data": result,
        "is_trial": is_trial,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.module_outputs.insert_one(syllabus_record)
    
    return {"success": True, "data": result, "is_trial": is_trial}

# ==================== BIZ OS ====================

@api_router.post("/bizos/generate-strategy")
async def bizos_generate_strategy(
    business_type: str,
    problem_description: str,
    goals: str,
    current_user: dict = Depends(get_current_user)
):
    """BizOS: Generate comprehensive business strategy"""
    
    is_trial = await check_trial_status(current_user)
    
    result = await biz_ai_agent(business_type, problem_description, goals, is_trial)
    
    # Save to database
    strategy_record = {
        "id": str(uuid.uuid4()),
        "user_id": current_user["id"],
        "module": "bizos",
        "input_data": {"business_type": business_type, "problem": problem_description, "goals": goals},
        "output_data": result,
        "is_trial": is_trial,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.module_outputs.insert_one(strategy_record)
    
    return {"success": True, "data": result, "is_trial": is_trial}

# ==================== CREATIX OS ====================

@api_router.post("/creatixos/generate")
async def creatixos_generate(
    content_type: str,
    description: str,
    style: str,
    current_user: dict = Depends(get_current_user)
):
    """CreatixOS: Generate creative content"""
    
    is_trial = await check_trial_status(current_user)
    
    result = await creatix_ai_agent(content_type, description, style, is_trial)
    
    # Save to database
    creative_record = {
        "id": str(uuid.uuid4()),
        "user_id": current_user["id"],
        "module": "creatixos",
        "input_data": {"content_type": content_type, "description": description, "style": style},
        "output_data": result,
        "is_trial": is_trial,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.module_outputs.insert_one(creative_record)
    
    return {"success": True, "data": result, "is_trial": is_trial}

# ==================== CYBER OS ====================

@api_router.post("/cyberos/scan")
async def cyberos_scan(
    scan_target: str,
    scan_type: str,
    current_user: dict = Depends(get_current_user)
):
    """CyberOS: Security scan and analysis"""
    
    is_trial = await check_trial_status(current_user)
    
    result = await cyber_ai_agent(scan_target, scan_type, is_trial)
    
    # Save to database
    scan_record = {
        "id": str(uuid.uuid4()),
        "user_id": current_user["id"],
        "module": "cyberos",
        "input_data": {"scan_target": scan_target, "scan_type": scan_type},
        "output_data": result,
        "is_trial": is_trial,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.module_outputs.insert_one(scan_record)
    
    return {"success": True, "data": result, "is_trial": is_trial}

# ==================== VOICE OS ====================

@api_router.post("/voiceos/generate-script")
async def voiceos_generate_script(
    call_purpose: str,
    call_script_base: str,
    customer_info: dict,
    current_user: dict = Depends(get_current_user)
):
    """VoiceOS: Generate AI call script"""
    
    is_trial = await check_trial_status(current_user)
    
    result = await voice_ai_agent(call_purpose, call_script_base, customer_info, is_trial)
    
    # Save to database
    voice_record = {
        "id": str(uuid.uuid4()),
        "user_id": current_user["id"],
        "module": "voiceos",
        "input_data": {"purpose": call_purpose, "customer": customer_info},
        "output_data": result,
        "is_trial": is_trial,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.module_outputs.insert_one(voice_record)
    
    return {"success": True, "data": result, "is_trial": is_trial}

# ==================== MEDIA OS ====================

@api_router.post("/mediaos/create-video")
async def mediaos_create_video(
    video_script: str,
    video_style: str,
    video_length: str,
    target_audience: str,
    background_music: str,
    current_user: dict = Depends(get_current_user)
):
    """MediaOS: Complete video creation from script"""
    
    is_trial = await check_trial_status(current_user)
    
    result = await media_video_creation_agent(
        video_script, video_style, video_length, 
        target_audience, background_music, is_trial
    )
    
    # Save to database
    media_record = {
        "id": str(uuid.uuid4()),
        "user_id": current_user["id"],
        "module": "mediaos",
        "input_data": {
            "script": video_script[:200],
            "style": video_style,
            "length": video_length,
            "audience": target_audience,
            "music": background_music
        },
        "output_data": result,
        "is_trial": is_trial,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.module_outputs.insert_one(media_record)
    
    return {"success": True, "data": result, "is_trial": is_trial}

@api_router.post("/mediaos/optimize-youtube")
async def mediaos_optimize_youtube(
    video_title: str,
    video_description: str,
    target_audience: str,
    current_user: dict = Depends(get_current_user)
):
    """MediaOS: YouTube video optimization"""
    
    is_trial = await check_trial_status(current_user)
    
    result = await media_ai_agent(video_title, video_description, target_audience, is_trial)
    
    # Save to database
    media_record = {
        "id": str(uuid.uuid4()),
        "user_id": current_user["id"],
        "module": "mediaos",
        "input_data": {"title": video_title, "description": video_description, "audience": target_audience},
        "output_data": result,
        "is_trial": is_trial,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.module_outputs.insert_one(media_record)
    
    return {"success": True, "data": result, "is_trial": is_trial}

# Get user's module history
@api_router.get("/modules/{module_name}/history")
async def get_module_history(module_name: str, current_user: dict = Depends(get_current_user)):
    """Get user's history for a specific module"""
    
    history = await db.module_outputs.find(
        {"user_id": current_user["id"], "module": module_name},
        {"_id": 0}
    ).sort("created_at", -1).limit(10).to_list(10)
    
    return {"success": True, "history": history, "count": len(history)}


# Include router in app
app.include_router(api_router)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
