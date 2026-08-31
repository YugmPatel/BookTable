from typing import List, Dict, Literal, Optional
from datetime import datetime
from bson import ObjectId

class UserModel:
    _id: ObjectId
    name: str
    email: str
    password_hash: str
    phone: str
    role: Literal["customer", "manager", "admin"]
    created_at: datetime

class AddressModel:
    street: str
    city: str
    state: str
    zip: str

class RestaurantModel:
    _id: ObjectId
    name: str
    manager_id: ObjectId
    address: AddressModel
    contact_info: str
    cuisine: str
    price_range: str
    description: str
    photos: List[str]
    hours: Dict[str, List[str]]
    table_config: Dict[str, int]
    status: Literal["pending", "approved", "removed"]
    created_at: datetime

class BookingModel:
    _id: ObjectId
    restaurant_id: ObjectId
    user_id: ObjectId
    date: str
    time: str
    party_size: int
    status: Literal["confirmed", "cancelled"]
    confirmation_sent: bool
    created_at: datetime

class ReviewModel:
    _id: ObjectId
    restaurant_id: ObjectId
    user_id: ObjectId
    rating: int
    comment: str
    created_at: datetime