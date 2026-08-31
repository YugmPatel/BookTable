from fastapi import APIRouter, Depends, HTTPException, status
from pymongo import UpdateOne
from app.core.database import db
from app.core.security import require_role
from app.schemas.table import (
    TableCreate, 
    TableInDB, 
    TableAvailabilityCreate,
    TableAvailabilityInDB,
    BulkAvailabilityCreate,
    DateAvailability,
    TimeSlot
)
from typing import List, Dict
from bson import ObjectId
from datetime import datetime, timedelta, date
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

@router.post("/restaurants/{restaurant_id}/tables", response_model=TableInDB)
async def create_table(
    restaurant_id: str,
    table: TableCreate,
    user: dict = Depends(require_role("manager"))
):
    """Create a new table for a restaurant"""
    try:
        # Convert user_id to string to avoid serialization issues
        user_id = str(user["_id"]) if isinstance(user["_id"], ObjectId) else user["_id"]
        
        # Verify restaurant belongs to manager
        restaurant = db.restaurants.find_one({"_id": ObjectId(restaurant_id), "manager_id": user["_id"]})
        if not restaurant:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, 
                detail="Restaurant not found or you don't have permission"
            )
        
        # Create table
        table_data = table.model_dump()
        table_data["restaurant_id"] = restaurant_id
        
        result = db.tables.insert_one(table_data)
        
        # Return created table
        created_table = db.tables.find_one({"_id": result.inserted_id})
        created_table["_id"] = str(created_table["_id"])
        
        return created_table
    except Exception as e:
        logger.error(f"Error creating table: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/restaurants/{restaurant_id}/tables", response_model=List[TableInDB])
async def get_restaurant_tables(
    restaurant_id: str,
    user: dict = Depends(require_role("manager"))
):
    """Get all tables for a restaurant"""
    try:
        # Convert user_id to string to avoid serialization issues
        user_id = str(user["_id"]) if isinstance(user["_id"], ObjectId) else user["_id"]
        
        # Verify restaurant belongs to manager
        restaurant = db.restaurants.find_one({"_id": ObjectId(restaurant_id), "manager_id": user["_id"]})
        if not restaurant:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, 
                detail="Restaurant not found or you don't have permission"
            )
        
        # Get tables
        tables = list(db.tables.find({"restaurant_id": restaurant_id}))
        
        # Convert ObjectId to string
        for table in tables:
            table["_id"] = str(table["_id"])
        
        return tables
    except Exception as e:
        logger.error(f"Error fetching tables: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/restaurants/{restaurant_id}/tables/{table_id}", response_model=TableInDB)
async def update_table(
    restaurant_id: str,
    table_id: str,
    table_update: TableCreate,
    user: dict = Depends(require_role("manager"))
):
    """Update a table"""
    try:
        # Convert user_id to string to avoid serialization issues
        user_id = str(user["_id"]) if isinstance(user["_id"], ObjectId) else user["_id"]
        
        # Verify restaurant belongs to manager
        restaurant = db.restaurants.find_one({"_id": ObjectId(restaurant_id), "manager_id": user["_id"]})
        if not restaurant:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, 
                detail="Restaurant not found or you don't have permission"
            )
        
        # Verify table belongs to restaurant
        existing_table = db.tables.find_one({"_id": ObjectId(table_id), "restaurant_id": restaurant_id})
        if not existing_table:
            raise HTTPException(status_code=404, detail="Table not found")
        
        # Update table
        update_data = table_update.model_dump()
        
        db.tables.update_one(
            {"_id": ObjectId(table_id)},
            {"$set": update_data}
        )
        
        # Return updated table
        updated_table = db.tables.find_one({"_id": ObjectId(table_id)})
        updated_table["_id"] = str(updated_table["_id"])
        
        return updated_table
    except Exception as e:
        logger.error(f"Error updating table: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/restaurants/{restaurant_id}/tables/{table_id}")
async def delete_table(
    restaurant_id: str,
    table_id: str,
    user: dict = Depends(require_role("manager"))
):
    """Delete a table"""
    try:
        # Convert user_id to string to avoid serialization issues
        user_id = str(user["_id"]) if isinstance(user["_id"], ObjectId) else user["_id"]
        
        # Verify restaurant belongs to manager
        restaurant = db.restaurants.find_one({"_id": ObjectId(restaurant_id), "manager_id": user["_id"]})
        if not restaurant:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, 
                detail="Restaurant not found or you don't have permission"
            )
        
        # Verify table belongs to restaurant
        table = db.tables.find_one({"_id": ObjectId(table_id), "restaurant_id": restaurant_id})
        if not table:
            raise HTTPException(status_code=404, detail="Table not found")
        
        # Delete table
        db.tables.delete_one({"_id": ObjectId(table_id)})
        
        # Also delete any availability data for this table
        db.table_availability.delete_many({"table_id": table_id})
        
        return {"message": "Table deleted successfully"}
    except Exception as e:
        logger.error(f"Error deleting table: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/restaurants/{restaurant_id}/tables/{table_id}/availability")
async def set_table_availability(
    restaurant_id: str,
    table_id: str,
    availability: List[DateAvailability],
    user: dict = Depends(require_role("manager"))
):
    """Set availability for a specific table"""
    try:
        # Convert user_id to string to avoid serialization issues
        user_id = str(user["_id"]) if isinstance(user["_id"], ObjectId) else user["_id"]
        
        # Verify restaurant belongs to manager
        restaurant = db.restaurants.find_one({"_id": ObjectId(restaurant_id), "manager_id": user["_id"]})
        if not restaurant:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, 
                detail="Restaurant not found or you don't have permission"
            )
        
        # Verify table belongs to restaurant
        table = db.tables.find_one({"_id": ObjectId(table_id), "restaurant_id": restaurant_id})
        if not table:
            raise HTTPException(status_code=404, detail="Table not found")
        
        # Store availability
        for avail in availability:
            # Update or insert availability
            db.table_availability.update_one(
                {"table_id": table_id, "date": avail.date},
                {"$set": {
                    "restaurant_id": restaurant_id,
                    "time_slots": [slot.model_dump() for slot in avail.time_slots],
                    "updated_at": datetime.utcnow()
                }},
                upsert=True
            )
        
        return {"message": "Availability updated successfully"}
    except Exception as e:
        logger.error(f"Error setting table availability: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/restaurants/{restaurant_id}/tables/{table_id}/availability")
async def get_table_availability(
    restaurant_id: str,
    table_id: str,
    start_date: str,
    end_date: str,
    user: dict = Depends(require_role("manager"))
):
    """Get availability for a specific table for a date range"""
    try:
        # Convert user_id to string to avoid serialization issues
        user_id = str(user["_id"]) if isinstance(user["_id"], ObjectId) else user["_id"]
        
        # Verify restaurant belongs to manager
        restaurant = db.restaurants.find_one({"_id": ObjectId(restaurant_id), "manager_id": user["_id"]})
        if not restaurant:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, 
                detail="Restaurant not found or you don't have permission"
            )
        
        # Verify table belongs to restaurant
        table = db.tables.find_one({"_id": ObjectId(table_id), "restaurant_id": restaurant_id})
        if not table:
            raise HTTPException(status_code=404, detail="Table not found")
        
        # Get availability for date range
        availability = list(db.table_availability.find({
            "table_id": table_id,
            "date": {"$gte": start_date, "$lte": end_date}
        }))
        
        # Convert ObjectId to string
        for avail in availability:
            if "_id" in avail:
                avail["_id"] = str(avail["_id"])
        
        return availability
    except Exception as e:
        logger.error(f"Error getting table availability: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/restaurants/{restaurant_id}/bulk-availability")
async def set_bulk_availability(
    restaurant_id: str,
    bulk_config: BulkAvailabilityCreate,
    user: dict = Depends(require_role("manager"))
):
    """Set availability for multiple tables and dates at once"""
    try:
        # Log the incoming request for debugging
        logger.info(f"Bulk availability request for restaurant {restaurant_id}: {bulk_config.model_dump()}")
        
        # Convert user_id to string to avoid serialization issues
        user_id = str(user["_id"]) if isinstance(user["_id"], ObjectId) else user["_id"]
        
        # Verify restaurant belongs to manager
        restaurant = db.restaurants.find_one({"_id": ObjectId(restaurant_id), "manager_id": user["_id"]})
        if not restaurant:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, 
                detail="Restaurant not found or you don't have permission"
            )
        
        # Get tables to update
        table_query = {"restaurant_id": restaurant_id}
        if bulk_config.tables and len(bulk_config.tables) > 0:
            try:
                table_query["_id"] = {"$in": [ObjectId(tid) for tid in bulk_config.tables]}
            except Exception as e:
                logger.error(f"Error converting table IDs to ObjectId: {str(e)}")
                raise HTTPException(status_code=400, detail=f"Invalid table ID format: {str(e)}")
        
        tables = list(db.tables.find(table_query))
        if not tables:
            raise HTTPException(status_code=404, detail="No tables found for the given criteria")
        
        # Convert ObjectIds to strings in tables
        for table in tables:
            if "_id" in table:
                table["_id"] = str(table["_id"])
        
        # Parse dates
        try:
            start = datetime.strptime(bulk_config.start_date, "%Y-%m-%d").date()
            end = datetime.strptime(bulk_config.end_date, "%Y-%m-%d").date()
            
            # Validate date range
            if end < start:
                raise HTTPException(status_code=400, detail="End date must be after start date")
                
            # Limit the date range to prevent excessive operations
            if (end - start).days > 90:
                raise HTTPException(status_code=400, detail="Date range cannot exceed 90 days")
                
        except ValueError as e:
            logger.error(f"Date parsing error: {str(e)}")
            raise HTTPException(status_code=400, detail=f"Invalid date format. Use YYYY-MM-DD: {str(e)}")
        
        # Generate all dates in range
        delta = end - start
        dates = [(start + timedelta(days=i)).isoformat() for i in range(delta.days + 1)]
        
        # Validate time slots
        if not bulk_config.time_slots or len(bulk_config.time_slots) == 0:
            raise HTTPException(status_code=400, detail="At least one time slot must be provided")
            
        # Create time slots
        time_slots = [{"time": t, "available": True} for t in bulk_config.time_slots]
        
        # Update availability for all tables and dates
        operations = []
        for table in tables:
            table_id = table["_id"]
            for date_str in dates:
                operations.append(
                    UpdateOne(
                        {"table_id": table_id, "date": date_str},
                        {
                            "$set": {
                                "restaurant_id": restaurant_id,
                                "time_slots": time_slots,
                                "updated_at": datetime.utcnow()
                            }
                        },
                        upsert=True
                    )
                )
        
        # Execute bulk operation if there are operations
        if operations:
            try:
                result = db.table_availability.bulk_write(operations)
                logger.info(f"Bulk write result: {result.bulk_api_result}")
            except Exception as e:
                logger.error(f"Error during bulk write operation: {str(e)}")
                raise HTTPException(status_code=500, detail=f"Database error during bulk write: {str(e)}")
        else:
            logger.warning("No operations to execute in bulk availability update")
            return {
                "message": "No operations to execute",
                "tables_updated": 0,
                "dates_updated": 0
            }
        
        return {
            "message": "Bulk availability set successfully",
            "tables_updated": len(tables),
            "dates_updated": len(dates)
        }
    except HTTPException as he:
        # Re-raise HTTP exceptions as they already have the proper format
        raise he
    except Exception as e:
        logger.error(f"Error setting bulk availability: {str(e)}")
        # Provide a more user-friendly error message
        raise HTTPException(status_code=500, detail=f"Failed to set bulk availability: {str(e)}")


@router.get("/restaurants/{restaurant_id}/availability")
async def get_restaurant_availability(
    restaurant_id: str,
    date: str,
    user: dict = Depends(require_role("manager"))
):
    """Get availability for all tables in a restaurant for a specific date"""
    try:
        # Convert user_id to string to avoid serialization issues
        user_id = str(user["_id"]) if isinstance(user["_id"], ObjectId) else user["_id"]
        
        # Verify restaurant belongs to manager
        restaurant = db.restaurants.find_one({"_id": ObjectId(restaurant_id), "manager_id": user["_id"]})
        if not restaurant:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, 
                detail="Restaurant not found or you don't have permission"
            )
        
        # Get all tables for restaurant
        tables = list(db.tables.find({"restaurant_id": restaurant_id}))
        
        # Convert ObjectIds to strings in tables
        for table in tables:
            if "_id" in table:
                table["_id"] = str(table["_id"])
        
        table_ids = [table["_id"] for table in tables]
        
        # Get availability for date
        availability = list(db.table_availability.find({
            "restaurant_id": restaurant_id,
            "table_id": {"$in": table_ids},
            "date": date
        }))
        
        # Convert ObjectId to string
        for avail in availability:
            if "_id" in avail:
                avail["_id"] = str(avail["_id"])
        
        # Create a map of table_id to availability
        availability_map = {avail["table_id"]: avail for avail in availability}
        
        # Create result with table info and availability
        result = []
        for table in tables:
            table_id = table["_id"]
            table_data = {
                "table_id": table_id,
                "table_number": table["table_number"],
                "capacity": table["capacity"],
                "section": table.get("section"),
                "availability": availability_map.get(table_id, {}).get("time_slots", [])
            }
            result.append(table_data)
        
        return result
    except Exception as e:
        logger.error(f"Error getting restaurant availability: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/restaurants/{restaurant_id}/tables/available")
async def get_available_tables(
    restaurant_id: str,
    date: str,
    party_size: int,
):
    """Get available tables for a restaurant based on date and party size"""
    try:
        # Verify restaurant exists
        restaurant = db.restaurants.find_one({"_id": ObjectId(restaurant_id)})
        if not restaurant:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, 
                detail="Restaurant not found"
            )
        
        # Get all tables that can accommodate the party size
        tables = list(db.tables.find({
            "restaurant_id": restaurant_id,
            "capacity": {"$gte": party_size}
        }))
        
        # Convert ObjectIds to strings in tables
        for table in tables:
            if "_id" in table:
                table["_id"] = str(table["_id"])
        
        if not tables:
            return []
        
        table_ids = [table["_id"] for table in tables]
        
        # Get availability for date
        availability = list(db.table_availability.find({
            "restaurant_id": restaurant_id,
            "table_id": {"$in": table_ids},
            "date": date
        }))
        
        # Convert ObjectId to string
        for avail in availability:
            if "_id" in avail:
                avail["_id"] = str(avail["_id"])
        
        # Create a map of table_id to availability
        availability_map = {avail["table_id"]: avail for avail in availability}
        
        # Create result with table info and availability
        available_tables = []
        for table in tables:
            table_id = table["_id"]
            avail_data = availability_map.get(table_id, {})
            time_slots = avail_data.get("time_slots", [])
            
            # Check if table has any available time slots
            has_available_slots = any(slot.get("available", False) for slot in time_slots)
            
            # If no availability data exists or there are available slots, include the table
            if not avail_data or has_available_slots:
                table_data = {
                    "_id": table_id,
                    "table_number": table["table_number"],
                    "capacity": table["capacity"],
                    "section": table.get("section", ""),
                    "time_slots": time_slots
                }
                available_tables.append(table_data)
        
        return available_tables
    except Exception as e:
        logger.error(f"Error getting available tables: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
