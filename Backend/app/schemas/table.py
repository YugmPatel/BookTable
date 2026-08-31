from pydantic import BaseModel, Field
from typing import List, Optional, Dict
from datetime import datetime, date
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
                core_schema.str_schema(),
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

class TableCreate(BaseModel):
    table_number: int
    capacity: int  # Number of chairs
    section: Optional[str] = None  # e.g., "Indoor", "Outdoor", "Bar"
    
    model_config = {
        "json_schema_extra": {"example": {
            "table_number": 1,
            "capacity": 4,
            "section": "Indoor"
        }}
    }

class TableInDB(TableCreate):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    restaurant_id: str
    is_active: bool = True
    
    model_config = {
        "populate_by_name": True,
        "arbitrary_types_allowed": True,
        "json_encoders": {ObjectId: str}
    }

class TimeSlot(BaseModel):
    time: str  # Format: "HH:MM"
    is_available: bool = True

class DateAvailability(BaseModel):
    date: str  # ISO format: "YYYY-MM-DD"
    time_slots: List[TimeSlot]

class TableAvailabilityCreate(BaseModel):
    table_id: str
    availability: List[DateAvailability]
    
    model_config = {
        "json_schema_extra": {"example": {
            "table_id": "60d21b4667d0d8992e610c85",
            "availability": [
                {
                    "date": "2025-05-15",
                    "time_slots": [
                        {"time": "18:00", "is_available": True},
                        {"time": "19:00", "is_available": True},
                        {"time": "20:00", "is_available": False}
                    ]
                }
            ]
        }}
    }

class TableAvailabilityInDB(TableAvailabilityCreate):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    restaurant_id: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    model_config = {
        "populate_by_name": True,
        "arbitrary_types_allowed": True,
        "json_encoders": {ObjectId: str}
    }

class BulkAvailabilityCreate(BaseModel):
    restaurant_id: str
    start_date: str  # ISO format: "YYYY-MM-DD"
    end_date: str  # ISO format: "YYYY-MM-DD"
    time_slots: List[str]  # List of times in "HH:MM" format
    tables: Optional[List[str]] = None  # List of table IDs, if None, apply to all tables
    
    model_config = {
        "json_schema_extra": {"example": {
            "restaurant_id": "60d21b4667d0d8992e610c85",
            "start_date": "2025-06-01",
            "end_date": "2025-06-30",
            "time_slots": ["18:00", "19:00", "20:00", "21:00"],
            "tables": ["60d21b4667d0d8992e610c86", "60d21b4667d0d8992e610c87"]
        }}
    }
