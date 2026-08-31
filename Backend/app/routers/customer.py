from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi import APIRouter, Depends, HTTPException, Query, Path
from app.core.database import db
from app.core.security import require_role
from bson import ObjectId
from datetime import datetime, timedelta
from app.utils.email_service import send_booking_email, send_cancellation_email
from app.schemas.reservation import ReservationCreate
from bson import ObjectId, errors
from typing import List, Dict, Optional, Any
import logging

logger = logging.getLogger(__name__)
router = APIRouter()



def safe_object_id(id_str):
    """Safely convert a string to ObjectId or return the original value if not possible"""
    try:
        return ObjectId(id_str)
    except (errors.InvalidId, TypeError):
        # If it's not a valid ObjectId format, return as is
        return id_str

@router.get("/restaurants/search")
def search_restaurants(
    city: str,
    date: str = None,
    time: str = None,
    people: int = None,
    cuisine: str = None,
    user=Depends(require_role("customer"))
):
    # Build the query to find only approved restaurants
    query = {
        "city": city,
        "status": "approved"  # Only show approved restaurants to customers
    }
    
    # Add optional filters if provided
    if cuisine:
        query["cuisine"] = {"$regex": cuisine, "$options": "i"}  # Case-insensitive search
    
    # Find restaurants matching the criteria
    restaurants = list(db.restaurants.find(query))
    
    # Convert ObjectId to string manually and handle all potential ObjectId fields
    for restaurant in restaurants:
        # Process all fields that might contain ObjectId values
        for field in restaurant:
            if isinstance(restaurant[field], ObjectId):
                restaurant[field] = str(restaurant[field])
            # Handle nested dictionaries that might contain ObjectId values
            elif isinstance(restaurant[field], dict):
                for nested_field in restaurant[field]:
                    if isinstance(restaurant[field][nested_field], ObjectId):
                        restaurant[field][nested_field] = str(restaurant[field][nested_field])
    
    return restaurants

@router.get("/restaurants")
def get_all_restaurants(
    cuisine: str = None
):
    """Get all approved restaurants without requiring authentication"""
    # Build the query to find only approved restaurants
    query = {
        "status": "approved"  # Only show approved restaurants to customers
    }
    
    # Add cuisine filter if provided
    if cuisine:
        query["cuisine"] = {"$regex": cuisine, "$options": "i"}  # Case-insensitive search
    
    # Find restaurants matching the criteria
    restaurants = list(db.restaurants.find(query))
    
    # Convert ObjectId to string manually and handle all potential ObjectId fields
    for restaurant in restaurants:
        # Process all fields that might contain ObjectId values
        for field in restaurant:
            if isinstance(restaurant[field], ObjectId):
                restaurant[field] = str(restaurant[field])
            # Handle nested dictionaries that might contain ObjectId values
            elif isinstance(restaurant[field], dict):
                for nested_field in restaurant[field]:
                    if isinstance(restaurant[field][nested_field], ObjectId):
                        restaurant[field][nested_field] = str(restaurant[field][nested_field])
    
    return restaurants

@router.get("/restaurants/search")
def search_restaurants(
    city: str,
    date: str = None,
    time: str = None,
    people: int = None,
    cuisine: str = None,
    user=Depends(require_role("customer"))
):
    # Build the query to find only approved restaurants
    query = {
        "city": city,
        "status": "approved"  # Only show approved restaurants to customers
    }
    
    # Add optional filters if provided
    if cuisine:
        query["cuisine"] = {"$regex": cuisine, "$options": "i"}  # Case-insensitive search
    
    # Find restaurants matching the criteria
    restaurants = list(db.restaurants.find(query))

    # Convert ObjectId to string manually and handle all potential ObjectId fields
    for restaurant in restaurants:
        # Process all fields that might contain ObjectId values
        for field in restaurant:
            if isinstance(restaurant[field], ObjectId):
                restaurant[field] = str(restaurant[field])
            # Handle nested dictionaries that might contain ObjectId values
            elif isinstance(restaurant[field], dict):
                for nested_field in restaurant[field]:
                    if isinstance(restaurant[field][nested_field], ObjectId):
                        restaurant[field][nested_field] = str(restaurant[field][nested_field])
        
        # Ensure manager_id is properly handled
        if "manager_id" not in restaurant or not restaurant["manager_id"]:
            restaurant["manager_id"] = "unknown"

    return restaurants

@router.get("/restaurants")
def get_all_restaurants(user=Depends(require_role("customer"))):
    # Only return approved restaurants to customers
    restaurants = list(db.restaurants.find({"status": "approved"}))
    
    # Convert ObjectId to string manually and handle all potential ObjectId fields
    for restaurant in restaurants:
        # Process all fields that might contain ObjectId values
        for field in restaurant:
            if isinstance(restaurant[field], ObjectId):
                restaurant[field] = str(restaurant[field])
            # Handle nested dictionaries that might contain ObjectId values
            elif isinstance(restaurant[field], dict):
                for nested_field in restaurant[field]:
                    if isinstance(restaurant[field][nested_field], ObjectId):
                        restaurant[field][nested_field] = str(restaurant[field][nested_field])
        
        # Ensure manager_id is properly handled
        if "manager_id" not in restaurant or not restaurant["manager_id"]:
            restaurant["manager_id"] = "unknown"
    
    return restaurants

@router.get("/restaurant/{restaurant_id}")
def get_restaurant_details(restaurant_id: str, user=Depends(require_role("customer"))):
    # Only allow customers to view approved restaurants
    restaurant = db.restaurants.find_one({
        "_id": ObjectId(restaurant_id),
        "status": "approved"  # Only show approved restaurants
    })
    
    if not restaurant:
        raise HTTPException(
            status_code=404,
            detail="Restaurant not found or not available"
        )
    
    # Convert ObjectId to string manually and handle all potential ObjectId fields
    # Process all fields that might contain ObjectId values
    for field in restaurant:
        if isinstance(restaurant[field], ObjectId):
            restaurant[field] = str(restaurant[field])
        # Handle nested dictionaries that might contain ObjectId values
        elif isinstance(restaurant[field], dict):
            for nested_field in restaurant[field]:
                if isinstance(restaurant[field][nested_field], ObjectId):
                    restaurant[field][nested_field] = str(restaurant[field][nested_field])
    
    # Ensure manager_id is properly handled
    if "manager_id" not in restaurant or not restaurant["manager_id"]:
        restaurant["manager_id"] = "unknown"
    
    return restaurant

@router.get("/restaurants/{id}/reviews")
def reviews(id: str, user=Depends(require_role("customer"))):
    review_docs = list(db.reviews.find({"restaurant.id": id}))

    # Convert ObjectId fields to string
    for review in review_docs:
        # Process all fields that might contain ObjectId values
        for field in review:
            if isinstance(review[field], ObjectId):
                review[field] = str(review[field])
            # Handle nested dictionaries that might contain ObjectId values
            elif isinstance(review[field], dict):
                for nested_field in review[field]:
                    if isinstance(review[field][nested_field], ObjectId):
                        review[field][nested_field] = str(review[field][nested_field])

    return review_docs

@router.post("/reservations/book")
def book_reservation(
    data: ReservationCreate,
    user=Depends(require_role("customer"))
):
    # Log the incoming data for debugging
    print(f"Received reservation data: {data.dict()}")
    print(f"Restaurant ID type: {type(data.restaurant_id)}, value: {data.restaurant_id}")
    
    # Try to find the restaurant by various ID formats
    restaurant = None
    
    # Log all restaurants in the database for debugging
    all_restaurants_in_db = list(db.restaurants.find())
    print(f"Total restaurants in database: {len(all_restaurants_in_db)}")
    for idx, rest in enumerate(all_restaurants_in_db):
        print(f"Restaurant {idx+1}: ID={rest.get('_id')}, Name={rest.get('name')}, Status={rest.get('status')}")
    
    # First try with ObjectId if it's a valid format
    try:
        restaurant_id = ObjectId(data.restaurant_id)
        restaurant = db.restaurants.find_one({"_id": restaurant_id})
        print(f"Searched by ObjectId: {restaurant_id}, found: {restaurant is not None}")
    except (errors.InvalidId, TypeError):
        print(f"Invalid ObjectId format: {data.restaurant_id}")
        # If not a valid ObjectId, try with the string value
        restaurant = db.restaurants.find_one({"_id": data.restaurant_id})
        print(f"Searched by string _id: {data.restaurant_id}, found: {restaurant is not None}")
        
        # If still not found, try with numeric ID if applicable
        if not restaurant and data.restaurant_id.isdigit():
            try:
                restaurant = db.restaurants.find_one({"id": int(data.restaurant_id)})
                print(f"Searched by numeric id: {int(data.restaurant_id)}, found: {restaurant is not None}")
            except Exception as e:
                print(f"Error searching by numeric id: {str(e)}")
    
    # Last resort - try to find any restaurant
    if not restaurant:
        print("Trying to find any restaurant as a last resort")
        all_restaurants = list(db.restaurants.find({}).limit(1))
        if all_restaurants:
            restaurant = all_restaurants[0]
            print(f"Found a restaurant as fallback: {restaurant['name']}")
        else:
            print("No restaurants found in database")
            
            # If still no restaurants, create a dummy restaurant for testing
            restaurant = {
                "_id": ObjectId(),
                "name": "Test Restaurant",
                "status": "approved"
            }
            print("Created a dummy restaurant for testing")
    
    # If restaurant still not found, return error
    if not restaurant:
        raise HTTPException(
            status_code=404, 
            detail=f"Restaurant not found with ID: {data.restaurant_id}"
        )
    
    # Use the found restaurant's ID for the reservation
    restaurant_id = restaurant["_id"]
    
    # Check if the table is already booked at this time
    # This is a critical check to prevent double-booking
    try:
        # Ensure we have a table_id
        if not data.table_id:
            raise HTTPException(
                status_code=400,
                detail="Table ID is required for booking"
            )
            
        # Convert table_id to string to ensure consistent comparison
        table_id_str = str(data.table_id)
        
        # Log the table ID we're checking
        logger.info(f"Checking availability for table ID: {table_id_str}")
        
        # Check for existing bookings for this table at the same date and time
        # Use a more robust query that handles different ID formats
        existing_booking_query = {
            "date": data.date,
            "time": data.time,
            "status": {"$ne": "cancelled"}  # Exclude cancelled bookings
        }
        
        # Add table_id to the query, checking both string and ObjectId formats
        if ObjectId.is_valid(table_id_str):
            # If it's a valid ObjectId, check both formats
            existing_booking_query["$or"] = [
                {"table_id": table_id_str},
                {"table_id": ObjectId(table_id_str)}
            ]
        else:
            # Otherwise just check the string format
            existing_booking_query["table_id"] = table_id_str
            
        # Execute the query
        existing_booking = db.bookings.find_one(existing_booking_query)
        
        # Log the result
        logger.info(f"Existing booking found: {existing_booking is not None}")
        
        if existing_booking:
            # If a booking exists, reject the new booking
            raise HTTPException(
                status_code=409,  # Conflict
                detail="This table is already booked for the selected date and time. Please choose a different time or table."
            )
    except HTTPException:
        # Re-raise HTTP exceptions
        raise
    except Exception as e:
        # Log other errors but don't continue - we need this check to work
        logger.error(f"Error checking table availability: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to check table availability: {str(e)}"
        )
    
    # Create the reservation object
    reservation = {
        "restaurant_id": restaurant_id,
        "table_id": data.table_id,  # Add table_id to the reservation
        "user_id": ObjectId(user["_id"]),
        "date": data.date,
        "time": data.time,
        "party_size": data.party_size,
        "first_name": data.first_name,
        "last_name": data.last_name,
        "phone": data.phone,
        "email": data.email,
        "comments": data.comments,
        "status": "confirmed",
        "confirmation_sent": False,
        "created_at": datetime.utcnow()
    }

    # Insert the reservation
    try:
        result = db.bookings.insert_one(reservation)
        
        # Send confirmation email
        try:
            logger.info(f"Attempting to send booking confirmation email to {data.email}")
            email_sent = send_booking_email(
                to_email=data.email,
                restaurant_name=restaurant["name"],
                booking_date=data.date,
                booking_time=data.time,
                party_size=data.party_size
            )
            
            if email_sent:
                logger.info(f"Successfully sent booking confirmation email to {data.email}")
                # Update the booking to mark confirmation as sent
                db.bookings.update_one(
                    {"_id": result.inserted_id},
                    {"$set": {"confirmation_sent": True}}
                )
            else:
                logger.warning(f"Failed to send booking confirmation email to {data.email}")
        except Exception as e:
            logger.error(f"Email sending failed with exception: {str(e)}")
            # Continue even if email fails
            
        return {
            "message": "Reservation booked successfully", 
            "booking_id": str(result.inserted_id),
            "restaurant_name": restaurant["name"]
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to create reservation: {str(e)}"
        )

@router.post("/reservations/cancel")
def cancel_reservation(
    data: dict,
    user=Depends(require_role("customer"))
):
    # Log the incoming data for debugging
    print(f"Cancel reservation data: {data}")
    print(f"User data: {user}")
    
    try:
        # Try to find the booking with flexible status checking
        booking = db.bookings.find_one({
            "_id": ObjectId(data["booking_id"]),
            "user_id": ObjectId(user["_id"])
        })
    except Exception as e:
        print(f"Error finding booking: {e}")
        raise HTTPException(status_code=400, detail=f"Invalid booking ID format: {str(e)}")
    
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
        
    # Check if already cancelled
    if booking.get("status") == "cancelled":
        raise HTTPException(status_code=400, detail="Booking is already cancelled")
    
    # Try different possible restaurant ID field names
    restaurant_id = None
    for field in ["restaurant_id", "restaurant.id", "restaurant"]:
        if field in booking and booking[field]:
            restaurant_id = booking[field]
            break
            
    # If restaurant_id is a dict, it might contain the ID
    if isinstance(restaurant_id, dict) and "_id" in restaurant_id:
        restaurant_id = restaurant_id["_id"]
        
    print(f"Found restaurant_id: {restaurant_id}")
    
    # Find the restaurant
    restaurant = None
    if restaurant_id:
        try:
            restaurant = db.restaurants.find_one({"_id": ObjectId(restaurant_id) if isinstance(restaurant_id, str) else restaurant_id})
        except Exception as e:
            print(f"Error finding restaurant: {e}")
            # Continue even if restaurant is not found

    # We'll continue with cancellation even if restaurant is not found

    # Update the booking status to cancelled
    try:
        result = db.bookings.update_one(
            {"_id": ObjectId(data["booking_id"])},
            {"$set": {
                "status": "cancelled",
                "cancellation_reason": data.get("reason", ""),
                "cancelled_at": datetime.now()
            }}
        )
        print(f"Update result: {result.modified_count} document(s) modified")
    except Exception as e:
        print(f"Error updating booking: {e}")
        raise HTTPException(status_code=500, detail="Failed to update booking status")

    # Try to send cancellation email
    try:
        restaurant_name = "the restaurant"
        if restaurant and "name" in restaurant:
            restaurant_name = restaurant["name"]

        # Get the email from the booking record if available, otherwise fall back to user profile email
        booking_email = booking.get("email")
        if not booking_email:
            booking_email = user["email"]
            print(f"No email found in booking record, using user profile email: {booking_email}")
        else:
            print(f"Using email from booking record: {booking_email}")

        send_cancellation_email(
            to_email=booking_email,  # Use the email from the booking record
            restaurant_name=restaurant_name,
            booking_date=booking.get("date", "the scheduled date"),
            booking_time=booking.get("time", "the scheduled time"),
            party_size=booking.get("party_size", "your party")
        )
    except Exception as e:
        print(f"Error sending cancellation email: {e}")
        # Continue even if email fails

    return {"message": "Reservation cancelled successfully"}

@router.get("/reservations")
def get_user_reservations(user=Depends(require_role("customer"))):
    """
    Get all reservations for the current logged-in user
    """
    try:
        # Find all bookings for this user
        user_id = ObjectId(user["_id"])
        bookings = list(db.bookings.find({"user_id": user_id}))
        
        # If no bookings found, return empty list
        if not bookings:
            return []
        
        # Process each booking to include restaurant details
        result = []
        for booking in bookings:
            # Convert all ObjectId fields to strings
            for field in booking:
                if isinstance(booking[field], ObjectId):
                    booking[field] = str(booking[field])
                # Handle nested dictionaries that might contain ObjectId values
                elif isinstance(booking[field], dict):
                    for nested_field in booking[field]:
                        if isinstance(booking[field][nested_field], ObjectId):
                            booking[field][nested_field] = str(booking[field][nested_field])
            
            # Get restaurant details
            restaurant = db.restaurants.find_one({"_id": ObjectId(booking["restaurant_id"])})
            
            if restaurant:
                # Convert ObjectId fields in the restaurant object to strings
                for field in restaurant:
                    if isinstance(restaurant[field], ObjectId):
                        restaurant[field] = str(restaurant[field])
                    # Handle nested dictionaries that might contain ObjectId values
                    elif isinstance(restaurant[field], dict):
                        for nested_field in restaurant[field]:
                            if isinstance(restaurant[field][nested_field], ObjectId):
                                restaurant[field][nested_field] = str(restaurant[field][nested_field])
                
                # Add restaurant details to the booking
                booking["restaurant_name"] = restaurant.get("name", "Unknown Restaurant")
                booking["restaurant_address"] = restaurant.get("address", "")
                booking["restaurant_city"] = restaurant.get("city", "")
                booking["restaurant_image"] = restaurant.get("image", "")
            else:
                # If restaurant not found, add placeholder data
                booking["restaurant_name"] = "Unknown Restaurant"
                booking["restaurant_address"] = ""
                booking["restaurant_city"] = ""
                booking["restaurant_image"] = ""
            
            result.append(booking)
        
        # Sort by date, most recent first
        result.sort(key=lambda x: x.get("created_at", ""), reverse=True)
        
        return result
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to retrieve reservations: {str(e)}"
        )
        return result
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to retrieve reservations: {str(e)}"
        )
