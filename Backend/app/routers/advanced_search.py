from fastapi import APIRouter, Depends, HTTPException, Query
from app.core.database import db
from app.core.security import require_role
from bson import ObjectId
from datetime import datetime, timedelta
from typing import List, Dict, Optional, Any
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

@router.get("/restaurants")
async def advanced_search_restaurants(
    date: str = Query(None),
    time: str = Query(None),
    party_size: int = Query(None, ge=1),
    location: str = Query(None),
    cuisine: str = Query(None)
):
    """
    Advanced search for restaurants with available tables for a specific number of people at a given time
    """
    try:
        # Start with all approved restaurants
        query = {"status": "approved"}
        
        # Add cuisine filter if provided
        if cuisine:
            query["cuisine"] = {"$regex": cuisine, "$options": "i"}
        
        # Add location filter if provided
        if location:
            location_query = {
                "$or": [
                    {"city": {"$regex": location, "$options": "i"}},
                    {"address": {"$regex": location, "$options": "i"}},
                    {"state": {"$regex": location, "$options": "i"}},
                    {"zip_code": {"$regex": location, "$options": "i"}}
                ]
            }
            query.update(location_query)
        
        # Get all restaurants that match the basic criteria
        restaurants = list(db.restaurants.find(query))
        
        # If date, time, and party_size are provided, filter by availability
        if date and time and party_size:
            # Parse date string to datetime
            try:
                selected_date = datetime.strptime(date, "%Y-%m-%d").date()
                today = datetime.now().date()
                
                # Don't allow searching in the past
                if selected_date < today:
                    raise HTTPException(status_code=400, detail="Cannot search for availability in past dates")
            except ValueError:
                raise HTTPException(status_code=400, detail="Invalid date format. Use YYYY-MM-DD")
            
            # Get all restaurant IDs
            restaurant_ids = [str(restaurant["_id"]) for restaurant in restaurants]
            
            # Filter restaurants with available tables
            available_restaurants = []
            
            for restaurant in restaurants:
                restaurant_id = str(restaurant["_id"])
                
                # Get tables that can accommodate the party size
                tables = list(db.tables.find({
                    "restaurant_id": restaurant_id,
                    "capacity": {"$gte": party_size}
                }))
                
                if not tables:
                    continue  # Skip if no tables can accommodate the party size
                
                table_ids = [str(table["_id"]) for table in tables]
                
                # Get existing reservations for this date and time
                reservations = list(db.bookings.find({
                    "restaurant_id": restaurant_id,
                    "date": date,
                    "time": time,
                    "status": {"$in": ["confirmed", "pending"]}
                }))
                
                # Count how many tables are already booked
                booked_table_count = len(reservations)
                
                # If there are more tables than bookings, the restaurant has availability
                if len(tables) > booked_table_count:
                    # Format the restaurant object
                    formatted_restaurant = format_restaurant(restaurant)
                    
                    # Add availability information
                    formatted_restaurant["available_tables"] = len(tables) - booked_table_count
                    formatted_restaurant["total_tables"] = len(tables)
                    
                    available_restaurants.append(formatted_restaurant)
            
            return available_restaurants
        
        # If not filtering by availability, return all matching restaurants
        return [format_restaurant(restaurant) for restaurant in restaurants]
    
    except Exception as e:
        logger.error(f"Error in advanced search: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to perform advanced search: {str(e)}")

# Helper function to format restaurant data
def format_restaurant(restaurant):
    """Format restaurant data for API response"""
    # Process restaurant images
    images = []
    
    # Check if restaurant has photos array
    if restaurant.get("photos") and isinstance(restaurant["photos"], list) and restaurant["photos"]:
        # Map each photo path to a full URL
        images = [f"http://localhost:8000/uploads/restaurants/{photo}" if not photo.startswith('http') else photo 
                 for photo in restaurant["photos"]]
    # If no photos, check if there's a single image property
    elif restaurant.get("image"):
        if restaurant["image"].startswith('http'):
            images = [restaurant["image"]]
        else:
            images = [f"http://localhost:8000/uploads/restaurants/{restaurant['image']}"]
    
    # If still no images, use a default
    if not images:
        images = ['https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1470&auto=format&fit=crop']
    
    return {
        "id": str(restaurant["_id"]),
        "_id": str(restaurant["_id"]),
        "name": restaurant.get("name", "Restaurant Name"),
        "images": images,
        "image": images[0],
        "cuisine": restaurant.get("cuisine", "Various"),
        "rating": restaurant.get("rating", 4.5),
        "reviewCount": restaurant.get("review_count", 100),
        "priceRange": restaurant.get("price_range", "$$"),
        "address": restaurant.get("address", "Address unavailable"),
        "city": restaurant.get("city", ""),
        "state": restaurant.get("state", ""),
        "zip_code": restaurant.get("zip_code", ""),
        "openingHours": f"{restaurant.get('opening_hours', '9:00')} - {restaurant.get('closing_hours', '21:00')}",
        "isOpen": True,  # This would need to be calculated based on current time
        "tags": restaurant.get("tags", ["Restaurant"]),
        "featured": restaurant.get("featured", False),
        "bookedToday": restaurant.get("booked_today", 0)
    }
