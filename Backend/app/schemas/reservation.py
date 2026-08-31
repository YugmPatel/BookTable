from pydantic import BaseModel
from typing import Optional
from pydantic import BaseModel

class ReservationCreate(BaseModel):
    restaurant_id: str
    table_id: str  # Added table_id field
    date: str
    time: str
    party_size: int
    first_name: str
    last_name: str
    phone: str
    email: str
    comments: Optional[str] = None
