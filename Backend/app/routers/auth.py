from fastapi import APIRouter, HTTPException, Request, Depends, Response
from fastapi.responses import RedirectResponse
from app.schemas.user import UserCreate, UserLogin
from app.core.security import get_password_hash, verify_password, create_access_token
from app.core.database import db
from datetime import datetime
import os
from typing import Optional

# Google OAuth configuration
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")
GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET")
GOOGLE_REDIRECT_URI = os.getenv("GOOGLE_REDIRECT_URI", "http://localhost:5173/auth/google/callback")
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")


router = APIRouter()

@router.get("/auth/google")
async def google_login():
    """Redirect to Google OAuth login page"""
    if not GOOGLE_CLIENT_ID:
        raise HTTPException(status_code=500, detail="Google OAuth is not configured")

    # Google OAuth authorization URL
    auth_url = f"https://accounts.google.com/o/oauth2/auth?response_type=code&client_id={GOOGLE_CLIENT_ID}&redirect_uri={GOOGLE_REDIRECT_URI}&scope=openid%20email%20profile&access_type=offline"
    return RedirectResponse(url=auth_url)

@router.get("/auth/google/callback")
async def google_callback(code: str, request: Request):
    """Handle Google OAuth callback"""
    if not GOOGLE_CLIENT_ID or not GOOGLE_CLIENT_SECRET:
        raise HTTPException(status_code=500, detail="Google OAuth is not configured")

    try:
        # Exchange code for token
        token_url = "https://oauth2.googleapis.com/token"
        payload = {
            "code": code,
            "client_id": GOOGLE_CLIENT_ID,
            "client_secret": GOOGLE_CLIENT_SECRET,
            "redirect_uri": GOOGLE_REDIRECT_URI,
            "grant_type": "authorization_code"
        }
        
        # Use httpx or requests to make the token request
        import httpx
        async with httpx.AsyncClient() as client:
            response = await client.post(token_url, data=payload)
            token_data = response.json()
            
            if "error" in token_data:
                raise HTTPException(status_code=400, detail=f"Google OAuth error: {token_data['error']}")
            
            # Get user info from Google
            user_info_url = "https://www.googleapis.com/oauth2/v2/userinfo"
            headers = {"Authorization": f"Bearer {token_data['access_token']}"}
            user_response = await client.get(user_info_url, headers=headers)
            user_info = user_response.json()
            
            # Check if user exists in our database
            existing_user = db.users.find_one({"email": user_info["email"]})
            
            if not existing_user:
                # Create new user
                new_user = {
                    "email": user_info["email"],
                    "name": user_info.get("name", user_info["email"]),
                    "password": get_password_hash(f"Google_{user_info['id']}"),  # Generate secure password
                    "role": "customer",  # Default role
                    "phone": "",  # Default empty phone
                    "created_at": datetime.utcnow().isoformat() + "+00:00",
                    "google_id": user_info["id"]
                }
                db.users.insert_one(new_user)
                user_role = "customer"
            else:
                user_role = existing_user["role"]
            
            # Create JWT token
            token = create_access_token({"sub": user_info["email"], "role": user_role})
            
            # Redirect to frontend with token
            redirect_url = f"{FRONTEND_URL}/auth-callback?token={token}&role={user_role}&name={user_info.get('name', '')}&email={user_info['email']}"
            return RedirectResponse(url=redirect_url)
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error during Google authentication: {str(e)}")

@router.post("/register")
def register(user: UserCreate):
    # Prevent admin registration
    if user.role == "admin":
        raise HTTPException(status_code=403, detail="Admin registration is not allowed")
        
    if db.users.find_one({"email": user.email}):
        raise HTTPException(status_code=400, detail="Email already exists")
    
    # Password is already validated by Pydantic model
    # If we get here, it means password meets our requirements
    
    user_dict = user.dict()
    user_dict["password"] = get_password_hash(user.password)
    
    # Add creation timestamp
    user_dict["created_at"] = datetime.utcnow().isoformat() + "+00:00"
    
    db.users.insert_one(user_dict)
    
    # Create token with role information
    token = create_access_token({"sub": user.email, "role": user.role})
    
    # Return token and role information
    return {
        "message": "User registered successfully",
        "access_token": token,
        "token_type": "bearer",
        "role": user.role
    }

@router.post("/login")
def login(user: UserLogin):
    existing = db.users.find_one({"email": user.email})
    if not existing or not verify_password(user.password, existing["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_access_token({"sub": existing["email"], "role": existing["role"]})
    print(f"Generated token: {token}")
    
    # Return token and role information
    return {
        "access_token": token, 
        "token_type": "bearer",
        "role": existing["role"]
    }
