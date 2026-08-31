from fastapi import APIRouter, Depends, HTTPException, Query, Path, status
from app.core.database import db
from app.core.security import require_role
from bson import ObjectId
from datetime import datetime, timedelta
from typing import List, Dict, Optional
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

@router.get("/restaurants/{restaurant_id}/availability")
async def get_restaurant_time_slots(
    restaurant_id: str,
    date: str,
    party_size: int = Query(2, ge=1),
    user=Depends(require_role("customer"))
):
    """
    Get real-time availability of time slots for a specific restaurant and date
    """
    try:
        # Validate restaurant_id
        if not ObjectId.is_valid(restaurant_id):
            raise HTTPException(status_code=400, detail="Invalid restaurant ID format")
        
        # Check if restaurant exists and is approved
        restaurant = db.restaurants.find_one({
            "_id": ObjectId(restaurant_id),
            "status": "approved"
        })
        
        if not restaurant:
            raise HTTPException(status_code=404, detail="Restaurant not found or not approved")
        
        # Parse date string to datetime
        try:
            selected_date = datetime.strptime(date, "%Y-%m-%d").date()
            today = datetime.now().date()
            
            # Don't allow booking in the past
            if selected_date < today:
                raise HTTPException(status_code=400, detail="Cannot check availability for past dates")
            
            # Don't allow booking more than 30 days in advance
            if selected_date > today + timedelta(days=30):
                raise HTTPException(status_code=400, detail="Cannot check availability more than 30 days in advance")
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid date format. Use YYYY-MM-DD")
        
        # Get restaurant opening and closing hours
        opening_hours = restaurant.get("opening_hours", "09:00")
        closing_hours = restaurant.get("closing_hours", "22:00")
        
        # Generate all possible time slots based on restaurant hours
        # Assuming 30-minute intervals
        time_slots = []
        try:
            start_hour, start_minute = map(int, opening_hours.split(':'))
            end_hour, end_minute = map(int, closing_hours.split(':'))
            
            start_time = datetime.combine(selected_date, datetime.min.time().replace(hour=start_hour, minute=start_minute))
            end_time = datetime.combine(selected_date, datetime.min.time().replace(hour=end_hour, minute=end_minute))
            
            # Don't allow booking for time slots that have already passed today
            current_time = datetime.now()
            if selected_date == today and start_time < current_time:
                start_time = current_time.replace(minute=(current_time.minute // 30) * 30 + 30, second=0, microsecond=0)
            
            # Generate time slots in 30-minute intervals
            current = start_time
            while current < end_time:
                time_slots.append(current.strftime("%H:%M"))
                current += timedelta(minutes=30)
        except Exception as e:
            logger.error(f"Error generating time slots: {str(e)}")
            # Fallback to default time slots if there's an error parsing hours
            time_slots = [f"{h:02d}:{m:02d}" for h in range(9, 22) for m in (0, 30)]
        
        # Get tables that can accommodate the party size
        tables = list(db.tables.find({
            "restaurant_id": restaurant_id,
            "capacity": {"$gte": party_size}
        }))
        
        if not tables:
            # If no tables match the capacity, return all slots as unavailable
            return [{
                "time": slot,
                "available": False
            } for slot in time_slots]
        
        table_ids = [str(table["_id"]) for table in tables]
        
        # Get existing reservations for this date
        # Convert restaurant_id to ObjectId if it's a valid format
        restaurant_id_query = restaurant_id
        if ObjectId.is_valid(restaurant_id):
            restaurant_id_query = ObjectId(restaurant_id)
            
        reservations = list(db.bookings.find({
            "$or": [
                {"restaurant_id": restaurant_id_query},
                {"restaurant_id": str(restaurant_id_query)}
            ],
            "date": date,
            "status": {"$in": ["confirmed", "pending"]}
        }))
        
        # Log the number of reservations found for debugging
        logger.info(f"Found {len(reservations)} reservations for restaurant {restaurant_id} on {date}")
        for res in reservations:
            logger.info(f"Reservation: time={res.get('time')}, table={res.get('table_id')}, status={res.get('status')}")
        
        
        # Create a dictionary to track which time slots are already booked
        # We'll track both the count of bookings and which tables are booked
        booked_slots = {}
        booked_tables = {}
        
        for reservation in reservations:
            time = reservation.get("time")
            table_id = reservation.get("table_id")
            
            if time in time_slots:
                # Track count of bookings per time slot
                if time not in booked_slots:
                    booked_slots[time] = 0
                    booked_tables[time] = set()
                
                booked_slots[time] += 1
                
                # Track which tables are booked at this time
                if table_id:
                    # Convert ObjectId to string if needed
                    if isinstance(table_id, ObjectId):
                        table_id = str(table_id)
                    booked_tables[time].add(table_id)
        
        # Count how many tables are available for each time slot
        available_tables_count = {}
        available_table_ids = {}
        
        for slot in time_slots:
            # Get the set of tables already booked for this time slot
            booked_table_ids = booked_tables.get(slot, set())
            
            # Find tables that are not booked at this time and can accommodate the party size
            available_for_slot = []
            for table in tables:
                table_id_str = str(table["_id"])
                
                # Check if this table is already booked for this time slot
                is_booked = False
                
                # Check both string and ObjectId formats of the table ID
                if table_id_str in booked_table_ids:
                    is_booked = True
                    logger.info(f"Table {table_id_str} is already booked for time {slot}")
                
                # Only add the table if it's not already booked
                if not is_booked:
                    available_for_slot.append(table_id_str)
                    logger.info(f"Table {table_id_str} is available for time {slot}")
            
            # Store the count and IDs of available tables
            available_tables_count[slot] = len(available_for_slot)
            available_table_ids[slot] = available_for_slot
        
        # Format the response
        result = []
        for slot in time_slots:
            # A time slot is only available if there's at least one table available that can accommodate the party size
            is_available = available_tables_count.get(slot, 0) > 0
            
            # If there are no tables at all that can accommodate the party size, mark as unavailable
            if len(tables) == 0:
                is_available = False
                
            result.append({
                "time": slot,
                "available": is_available,
                "available_tables": available_table_ids.get(slot, [])
            })
        
        return result
    except Exception as e:
        logger.error(f"Error getting restaurant time slots: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to retrieve time slots: {str(e)}")
