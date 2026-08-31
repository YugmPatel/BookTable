from fastapi import APIRouter, Depends, HTTPException, Path, Query, Body, Request, status, File, UploadFile
from bson import ObjectId
from datetime import datetime
from app.core.database import db
from app.core.security import require_role, get_current_user
from app.schemas.restaurant import RestaurantCreate, RestaurantInDB, RestaurantUpdate
from typing import List
import uuid
import shutil
from pathlib import Path
import os
import logging
from typing import List, Optional

logger = logging.getLogger(__name__)

UPLOAD_DIR = "uploads/restaurants"

router = APIRouter()

@router.post("/restaurant", status_code=status.HTTP_201_CREATED)
async def create_restaurant(
    restaurant: RestaurantCreate,
    user: dict = Depends(require_role("manager"))
):
    try:
        restaurant_data = restaurant.dict()
        restaurant_data["manager_id"] = user["_id"]
        restaurant_data["photos"] = []
        restaurant_data["status"] = "pending"
        restaurant_data["created_at"] = datetime.utcnow()
        
        result = db.restaurants.insert_one(restaurant_data)
        restaurant_id = str(result.inserted_id)
        
        for file in restaurant.photos:
            if isinstance(file, UploadFile):
                file_ext = os.path.splitext(file.filename)[1]
                unique_name = f"{uuid.uuid4()}{file_ext}"
                
                restaurant_dir = Path(UPLOAD_DIR) / restaurant_id
                restaurant_dir.mkdir(parents=True, exist_ok=True)
                
                file_path = restaurant_dir / unique_name
                with open(file_path, "wb") as buffer:
                    shutil.copyfileobj(file.file, buffer)
                
                db_path = f"{restaurant_id}/{unique_name}"
                restaurant_data["photos"].append(db_path)
        
        db.restaurants.update_one(
            {"_id": ObjectId(restaurant_id)},
            {"$set": {"photos": restaurant_data["photos"]}}
        )
        
        return {"message": "Restaurant created and pending approval", "restaurant_id": restaurant_id}
    except Exception as e:
        logger.error(f"Error creating restaurant: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/restaurants", response_model=List[dict])
def get_manager_restaurants(user=Depends(require_role("manager"))):
    try:
        # Get all restaurants for the current manager
        print(f"Fetching all restaurants for manager ID: {user['_id']}")
        restaurants = list(db.restaurants.find({"manager_id": user["_id"]}))
        
        # Convert ObjectId to string for JSON serialization
        for restaurant in restaurants:
            restaurant["_id"] = str(restaurant["_id"])
            restaurant["manager_id"] = str(restaurant["manager_id"])
            if "approved_by" in restaurant and restaurant["approved_by"]:
                restaurant["approved_by"] = str(restaurant["approved_by"])
        
        print(f"Found {len(restaurants)} restaurants")
        return restaurants
    except Exception as e:
        logger.error(f"Error fetching manager restaurants: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/restaurants/manager/{manager_id}", response_model=List[dict])
def get_manager_restaurants_by_id(manager_id: str, user=Depends(require_role("manager"))):
    try:
        # Log the request for debugging
        print(f"Fetching all restaurants for manager ID: {manager_id}")
        print(f"Authenticated user ID: {user['_id']}")
        
        # For development, we'll be more permissive with manager IDs
        # In production, uncomment the check below
        
        # Ensure the manager is requesting their own restaurants
        # if str(user["_id"]) != manager_id:
        #     raise HTTPException(
        #         status_code=status.HTTP_403_FORBIDDEN,
        #         detail="You can only view restaurants for your own account"
        #     )
        
        # Get all restaurants for the specified manager
        query = {}
        
        # Use the authenticated user's ID for consistency
        query["manager_id"] = user["_id"]
        
        print(f"MongoDB query: {query}")
        restaurants = list(db.restaurants.find(query))
        print(f"Found {len(restaurants)} restaurants")
        
        # Convert ObjectId to string for JSON serialization
        for restaurant in restaurants:
            restaurant["_id"] = str(restaurant["_id"])
            restaurant["manager_id"] = str(restaurant["manager_id"])
            if "approved_by" in restaurant and restaurant["approved_by"]:
                restaurant["approved_by"] = str(restaurant["approved_by"])
        
        return restaurants
    except Exception as e:
        logger.error(f"Error fetching manager restaurants: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/restaurants/pending/{manager_id}", response_model=List[dict])
def get_pending_restaurants(manager_id: str, user=Depends(require_role("manager"))):
    try:
        # Log the request for debugging
        print(f"Fetching pending restaurants for manager ID: {manager_id}")
        print(f"Authenticated user ID: {user['_id']}")
        
        # For development, we'll be more permissive with manager IDs
        # In production, uncomment the check below
        
        # Ensure the manager is requesting their own pending restaurants
        # if str(user["_id"]) != manager_id:
        #     raise HTTPException(
        #         status_code=status.HTTP_403_FORBIDDEN,
        #         detail="You can only view pending restaurants for your own account"
        #     )
        
        # Get all pending restaurants for the specified manager
        query = {
            "status": "pending"
        }
        
        # Use the authenticated user's ID for consistency
        query["manager_id"] = user["_id"]
        
        print(f"MongoDB query: {query}")
        restaurants = list(db.restaurants.find(query))
        print(f"Found {len(restaurants)} pending restaurants")
        
        # Convert ObjectId to string for JSON serialization
        for restaurant in restaurants:
            restaurant["_id"] = str(restaurant["_id"])
            restaurant["manager_id"] = str(restaurant["manager_id"])
            # Format the date for frontend display
            if "created_at" in restaurant:
                restaurant["created_at"] = restaurant["created_at"].strftime("%Y-%m-%d")
        
        return restaurants
    except Exception as e:
        # Log the error for debugging
        print(f"Error fetching pending restaurants: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch pending restaurants: {str(e)}"
        )

@router.get("/restaurant/{restaurant_id}")
@router.get("/restaurants/{restaurant_id}")  # Adding plural endpoint to match frontend
def get_restaurant(restaurant_id: str, user=Depends(require_role("manager"))):
    try:
        # Convert user_id to string to avoid serialization issues
        user_id = str(user["_id"]) if isinstance(user["_id"], ObjectId) else user["_id"]
        
        # Try to convert the restaurant_id to ObjectId
        try:
            restaurant_obj_id = ObjectId(restaurant_id)
        except Exception as e:
            logger.error(f"Invalid restaurant ID format: {restaurant_id}. Error: {str(e)}")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid restaurant ID format: {restaurant_id}"
            )
        
        # Get a specific restaurant for the current manager
        restaurant = db.restaurants.find_one({
            "_id": restaurant_obj_id,
            "manager_id": user["_id"]
        })
        
        if not restaurant:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Restaurant not found or you don't have permission to access it"
            )
        
        # Convert ObjectId to string for JSON serialization
        restaurant["_id"] = str(restaurant["_id"])
        restaurant["manager_id"] = str(restaurant["manager_id"])
        if "approved_by" in restaurant and restaurant["approved_by"]:
            restaurant["approved_by"] = str(restaurant["approved_by"])
        
        return restaurant
    except HTTPException:
        # Re-raise HTTP exceptions
        raise
    except Exception as e:
        logger.error(f"Error fetching restaurant: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch restaurant: {str(e)}"
        )

@router.put("/restaurant/{restaurant_id}")
@router.put("/restaurants/{restaurant_id}")  # Adding plural endpoint to match frontend
def update_restaurant(restaurant_id: str, restaurant_update: RestaurantUpdate, user=Depends(require_role("manager"))):
    try:
        # Convert user_id to string to avoid serialization issues
        user_id = str(user["_id"]) if isinstance(user["_id"], ObjectId) else user["_id"]
        
        # Try to convert the restaurant_id to ObjectId
        try:
            restaurant_obj_id = ObjectId(restaurant_id)
        except Exception as e:
            logger.error(f"Invalid restaurant ID format: {restaurant_id}. Error: {str(e)}")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid restaurant ID format: {restaurant_id}"
            )
        
        # Check if the restaurant exists and belongs to the current manager
        existing_restaurant = db.restaurants.find_one({
            "_id": restaurant_obj_id,
            "manager_id": user["_id"]
        })
        
        if not existing_restaurant:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Restaurant not found or you don't have permission to update it"
            )
        
        # If the restaurant is already approved, updating it will set it back to pending
        update_data = {k: v for k, v in restaurant_update.dict().items() if v is not None}
        
        # Add updated timestamp and set status to pending
        update_data["updated_at"] = datetime.utcnow()
        update_data["status"] = "pending"
        
        # Update the restaurant
        db.restaurants.update_one(
            {"_id": restaurant_obj_id},
            {"$set": update_data}
        )
        
        return {"message": "Restaurant updated and pending re-approval"}
    except HTTPException:
        # Re-raise HTTP exceptions
        raise
    except Exception as e:
        logger.error(f"Error updating restaurant: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update restaurant: {str(e)}"
        )

@router.delete("/restaurant/{restaurant_id}")
@router.delete("/restaurants/{restaurant_id}")  # Adding plural endpoint to match frontend
def delete_restaurant(restaurant_id: str, user=Depends(require_role("manager"))):
    try:
        # Convert user_id to string to avoid serialization issues
        user_id = str(user["_id"]) if isinstance(user["_id"], ObjectId) else user["_id"]
        
        # Try to convert the restaurant_id to ObjectId
        try:
            restaurant_obj_id = ObjectId(restaurant_id)
        except Exception as e:
            logger.error(f"Invalid restaurant ID format: {restaurant_id}. Error: {str(e)}")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid restaurant ID format: {restaurant_id}"
            )
        
        # Check if the restaurant exists and belongs to the current manager
        result = db.restaurants.delete_one({
            "_id": restaurant_obj_id,
            "manager_id": user["_id"]
        })
        
        if result.deleted_count == 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Restaurant not found or you don't have permission to delete it"
            )
        
        return {"message": "Restaurant deleted successfully"}
    except HTTPException:
        # Re-raise HTTP exceptions
        raise
    except Exception as e:
        logger.error(f"Error deleting restaurant: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete restaurant: {str(e)}"
        )

@router.post("/upload-image")
async def upload_image(
    file: UploadFile = File(...),
    user=Depends(require_role("manager"))
):
    try:
        upload_dir = Path(UPLOAD_DIR)
        upload_dir.mkdir(parents=True, exist_ok=True)
        
        file_ext = os.path.splitext(file.filename)[1]
        unique_name = f"{uuid.uuid4()}{file_ext}"
        
        file_path = upload_dir / unique_name
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        return {"filePath": str(file_path)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")


@router.post("/restaurant/{restaurant_id}/upload-photos")
async def upload_restaurant_photos(
    restaurant_id: str,
    photos: List[UploadFile] = File(...),
    user=Depends(require_role("manager"))
):
    try:
        # Check if the restaurant exists and belongs to the current manager
        restaurant = db.restaurants.find_one({
            "_id": ObjectId(restaurant_id),
            "manager_id": user["_id"]
        })
        
        if not restaurant:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Restaurant not found or you don't have permission to update it"
            )
        
        # Create directory for restaurant photos if it doesn't exist
        restaurant_dir = Path(UPLOAD_DIR) / restaurant_id
        restaurant_dir.mkdir(parents=True, exist_ok=True)
        
        uploaded_photo_paths = []
        
        # Process each uploaded photo
        for photo in photos:
            # Generate a unique filename
            file_ext = os.path.splitext(photo.filename)[1]
            unique_name = f"{uuid.uuid4()}{file_ext}"
            
            # Save the file
            file_path = restaurant_dir / unique_name
            with open(file_path, "wb") as buffer:
                shutil.copyfileobj(photo.file, buffer)
            
            # Store the relative path in the database
            db_path = f"{restaurant_id}/{unique_name}"
            uploaded_photo_paths.append(db_path)
        
        # Update the restaurant document with the new photo paths
        current_photos = restaurant.get("photos", [])
        updated_photos = current_photos + uploaded_photo_paths
        
        db.restaurants.update_one(
            {"_id": ObjectId(restaurant_id)},
            {"$set": {"photos": updated_photos}}
        )
        
        return {
            "message": f"Successfully uploaded {len(uploaded_photo_paths)} photos",
            "photo_paths": uploaded_photo_paths
        }
    except Exception as e:
        logger.error(f"Error uploading photos for restaurant {restaurant_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/bookings", response_model=List[dict])
def get_manager_bookings(request: Request, user=Depends(require_role("manager"))):
    """
    Get all bookings for restaurants managed by the current manager
    """
    try:
        # Get all restaurants for this manager
        manager_restaurants = list(db.restaurants.find({"manager_id": user["_id"]}))
        
        if not manager_restaurants:
            return []
        
        # Extract restaurant IDs
        restaurant_ids = [restaurant["_id"] for restaurant in manager_restaurants]
        
        # Find all bookings for these restaurants
        # Build the query to exclude cancelled bookings by default
        query = {
            "restaurant_id": {"$in": restaurant_ids},
            "status": {"$ne": "cancelled"} # Exclude cancelled bookings by default
        }
            
        # Get bookings based on the query
        bookings = list(db.bookings.find(query))
        
        # Convert ObjectId to string for JSON serialization
        for booking in bookings:
            booking["_id"] = str(booking["_id"])
            booking["restaurant_id"] = str(booking["restaurant_id"])
            booking["user_id"] = str(booking["user_id"])
            
            # Add restaurant name to each booking
            restaurant = next((r for r in manager_restaurants if r["_id"] == ObjectId(booking["restaurant_id"])), None)
            if restaurant:
                booking["restaurant_name"] = restaurant.get("name", "Unknown Restaurant")
            else:
                booking["restaurant_name"] = "Unknown Restaurant"
        
        # Sort by date, most recent first
        bookings.sort(key=lambda x: x.get("created_at", ""), reverse=True)
        
        return bookings
    except Exception as e:
        logger.error(f"Error fetching manager bookings: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
