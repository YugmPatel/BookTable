from pydantic import BaseModel, Field
from typing import Dict, List, Literal, Optional
from datetime import datetime
from bson import ObjectId

class PyObjectId(ObjectId):
    @classmethod
    def __get_pydantic_core_schema__(
        cls, _source_type, _handler
    ):
        from pydantic_core import core_schema
        
        return core_schema.union_schema([
            core_schema.is_instance_schema(ObjectId),
            core_schema.chain_schema([
                core_schema.str_schema(),  # Corrected from string_schema() to str_schema()
                core_schema.no_info_plain_validator_function(cls.validate),
            ])
        ])
    
    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid ObjectId")
        return ObjectId(v)
    
    @classmethod
    def __get_pydantic_json_schema__(cls, _schema, field_schema):
        field_schema.update(type="string")


class Address(BaseModel):
    street: str
    city: str
    state: Optional[str] = None
    zip: Optional[str] = None
    
    model_config = {
        "json_schema_extra": {"example": {
            "street": "123 Main St",
            "city": "San Jose",
            "state": "CA",
            "zip": "95112"
        }}
    }


class RestaurantBase(BaseModel):
    name: str
    address: str
    city: str
    photos: List[str] = Field(default_factory=list, description="List of image URLs/paths")
    latitude: float
    longitude: float
    phone: str
    email: Optional[str] = None
    cuisine: str
    description: Optional[str] = None
    opening_hours: str
    closing_hours: str
    table_config: str


class RestaurantCreate(RestaurantBase):
    manager_id: str
    
    model_config = {
        "json_schema_extra": {"example": {
            "name": "Italian Restaurant",
            "address": "123 Main St",
            "city": "San Jose",
            "latitude": 37.3382,
            "longitude": -121.8863,
            "phone": "(123) 456-7890",
            "email": "contact@italianrestaurant.com",
            "cuisine": "Italian",
            "description": "Authentic Italian cuisine",
            "opening_hours": "09:00",
            "closing_hours": "22:00",
            "table_config": "mixed",
            "manager_id": "60d21b4667d0d8992e610c85"
        }}
    }


class RestaurantInDB(RestaurantBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    manager_id: PyObjectId
    status: Literal["pending", "approved", "rejected"] = "pending"
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    model_config = {
        "populate_by_name": True,
        "arbitrary_types_allowed": True,
        "json_encoders": {ObjectId: str}
    }


class RestaurantUpdate(BaseModel):
    name: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    cuisine: Optional[str] = None
    description: Optional[str] = None
    opening_hours: Optional[str] = None
    closing_hours: Optional[str] = None
    table_config: Optional[str] = None
    
    model_config = {
        "json_schema_extra": {"example": {
            "name": "Updated Italian Restaurant",
            "description": "Updated description",
            "opening_hours": "10:00",
            "closing_hours": "23:00"
        }}
    }


class RestaurantApproval(BaseModel):
    status: Literal["approved", "rejected"]
    rejection_reason: Optional[str] = None
    
    model_config = {
        "json_schema_extra": {"example": {
            "status": "approved"
        }}
    }
