# app/schemas/user.py

from pydantic import BaseModel, Field, EmailStr, validator
import re

class UserCreate(BaseModel):
    name: str = Field(..., min_length=6)
    email: EmailStr
    password: str = Field(..., min_length=8)
    phone: str
    role: str  # "customer", "manager", or "admin"
    
    @validator('password')
    def validate_password(cls, v):
        if len(v) < 8:
            raise ValueError('Password must be at least 8 characters')
        if not re.search(r'[A-Za-z]', v):
            raise ValueError('Password must contain at least one letter')
        if not re.search(r'\d', v):
            raise ValueError('Password must contain at least one number')
        if not re.search(r'[@$!%*?&]', v):
            raise ValueError('Password must contain at least one special character (@$!%*?&)')
        return v

class UserLogin(BaseModel):
    email: EmailStr
    password: str
