from fastapi import APIRouter, Depends, HTTPException, status, Body
from bson import ObjectId
from datetime import datetime
from app.core.database import db
from app.core.security import require_role, get_password_hash
from app.schemas.user import UserCreate

router = APIRouter()


@router.get("/pending-restaurants")
def get_pending_restaurants(user=Depends(require_role("admin"))):
    pending_restaurants = list(db.restaurants.find({"status": "pending"}))

    # Convert ObjectId to string manually and handle all potential ObjectId fields
    for restaurant in pending_restaurants:
        # Process all fields that might contain ObjectId values
        for field in restaurant:
            if isinstance(restaurant[field], ObjectId):
                restaurant[field] = str(restaurant[field])
            # Handle nested dictionaries that might contain ObjectId values
            elif isinstance(restaurant[field], dict):
                for nested_field in restaurant[field]:
                    if isinstance(restaurant[field][nested_field], ObjectId):
                        restaurant[field][nested_field] = str(
                            restaurant[field][nested_field]
                        )

        # Ensure manager_id is properly handled
        if "manager_id" not in restaurant or not restaurant["manager_id"]:
            restaurant["manager_id"] = "unknown"

    return pending_restaurants


@router.get("/approved-restaurants")
def get_approved_restaurants(user=Depends(require_role("admin"))):
    approved_restaurants = list(db.restaurants.find({"status": "approved"}))

    # Convert ObjectId to string manually and handle all potential ObjectId fields
    for restaurant in approved_restaurants:
        # Process all fields that might contain ObjectId values
        for field in restaurant:
            if isinstance(restaurant[field], ObjectId):
                restaurant[field] = str(restaurant[field])
            # Handle nested dictionaries that might contain ObjectId values
            elif isinstance(restaurant[field], dict):
                for nested_field in restaurant[field]:
                    if isinstance(restaurant[field][nested_field], ObjectId):
                        restaurant[field][nested_field] = str(
                            restaurant[field][nested_field]
                        )

        # Ensure manager_id is properly handled
        if "manager_id" not in restaurant or not restaurant["manager_id"]:
            restaurant["manager_id"] = "unknown"

        # Handle approved_by field if it exists
        if (
            "approved_by" in restaurant
            and restaurant["approved_by"]
            and isinstance(restaurant["approved_by"], ObjectId)
        ):
            restaurant["approved_by"] = str(restaurant["approved_by"])

    return approved_restaurants


@router.get("/rejected-restaurants")
def get_rejected_restaurants(user=Depends(require_role("admin"))):
    rejected_restaurants = list(db.restaurants.find({"status": "rejected"}))

    # Convert ObjectId to string manually and handle all potential ObjectId fields
    for restaurant in rejected_restaurants:
        # Process all fields that might contain ObjectId values
        for field in restaurant:
            if isinstance(restaurant[field], ObjectId):
                restaurant[field] = str(restaurant[field])
            # Handle nested dictionaries that might contain ObjectId values
            elif isinstance(restaurant[field], dict):
                for nested_field in restaurant[field]:
                    if isinstance(restaurant[field][nested_field], ObjectId):
                        restaurant[field][nested_field] = str(
                            restaurant[field][nested_field]
                        )

        # Ensure manager_id is properly handled
        if "manager_id" not in restaurant or not restaurant["manager_id"]:
            restaurant["manager_id"] = "unknown"

        # Handle rejected_by field if it exists
        if (
            "rejected_by" in restaurant
            and restaurant["rejected_by"]
            and isinstance(restaurant["rejected_by"], ObjectId)
        ):
            restaurant["rejected_by"] = str(restaurant["rejected_by"])

    return rejected_restaurants


@router.get("/restaurant/{restaurant_id}")
def get_restaurant_details(restaurant_id: str, user=Depends(require_role("admin"))):
    restaurant = db.restaurants.find_one({"_id": ObjectId(restaurant_id)})

    if not restaurant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Restaurant not found"
        )

    # Convert ObjectId to string for JSON serialization
    restaurant["_id"] = str(restaurant["_id"])

    # Check if manager_id exists before converting
    if "manager_id" in restaurant and restaurant["manager_id"]:
        restaurant["manager_id"] = str(restaurant["manager_id"])
        # Get manager details
        try:
            manager = db.users.find_one({"_id": ObjectId(restaurant["manager_id"])})
            if manager:
                # Remove sensitive information
                manager.pop("password_hash", None)
                manager["_id"] = str(manager["_id"])
                restaurant["manager"] = manager
        except:
            # Handle invalid ObjectId or other errors
            restaurant["manager"] = {"_id": "unknown", "name": "Unknown Manager"}
    else:
        # Set a default value if manager_id is missing
        restaurant["manager_id"] = "unknown"
        restaurant["manager"] = {"_id": "unknown", "name": "Unknown Manager"}

    return restaurant


@router.post("/restaurant/{restaurant_id}/approve")
def approve_restaurant(restaurant_id: str, user=Depends(require_role("admin"))):
    # Check if the restaurant exists
    restaurant = db.restaurants.find_one({"_id": ObjectId(restaurant_id)})
    if not restaurant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Restaurant not found"
        )

    # Update the restaurant status to approved
    result = db.restaurants.update_one(
        {"_id": ObjectId(restaurant_id)},
        {
            "$set": {
                "status": "approved",
                "approved_at": datetime.utcnow(),
                "approved_by": user["_id"],
            }
        },
    )

    if result.modified_count == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to approve restaurant",
        )

    # Send notification to the manager (could be implemented later)

    return {"message": "Restaurant approved successfully"}


@router.post("/restaurant/{restaurant_id}/reject")
def reject_restaurant(
    restaurant_id: str,
    rejection_reason: str = Body(..., embed=True),
    user=Depends(require_role("admin")),
):
    # Check if the restaurant exists
    restaurant = db.restaurants.find_one({"_id": ObjectId(restaurant_id)})
    if not restaurant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Restaurant not found"
        )

    # Update the restaurant status to rejected
    result = db.restaurants.update_one(
        {"_id": ObjectId(restaurant_id)},
        {
            "$set": {
                "status": "rejected",
                "rejected_at": datetime.utcnow(),
                "rejected_by": user["_id"],
                "rejection_reason": rejection_reason,
            }
        },
    )

    if result.modified_count == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to reject restaurant",
        )

    # Send notification to the manager (could be implemented later)

    return {"message": "Restaurant rejected successfully"}


@router.delete("/restaurant/{restaurant_id}")
def delete_restaurant(restaurant_id: str, user=Depends(require_role("admin"))):
    # Check if the restaurant exists
    restaurant = db.restaurants.find_one({"_id": ObjectId(restaurant_id)})
    if not restaurant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Restaurant not found"
        )

    # Delete the restaurant
    result = db.restaurants.delete_one({"_id": ObjectId(restaurant_id)})

    if result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to delete restaurant",
        )

    return {"message": "Restaurant deleted successfully"}


@router.get("/analytics")
def analytics(user=Depends(require_role("admin")), timeRange: str = "month"):
    from datetime import datetime, timedelta
    import calendar
    from collections import defaultdict

    today = datetime.utcnow()

    # Set time range based on parameter
    if timeRange == "week":
        start_date = today - timedelta(days=7)
        date_format = "%a"  # Day of week abbreviation
    elif timeRange == "year":
        start_date = today - timedelta(days=365)
        date_format = "%b %Y"  # Month Year
    else:  # Default to month
        start_date = today - timedelta(days=30)
        date_format = "%d %b"  # Day Month

    # User metrics
    total_users = db.users.count_documents({})
    new_users_this_month = db.users.count_documents(
        {"created_at": {"$gte": (today - timedelta(days=30)).isoformat()}}
    )

    # User roles distribution
    user_roles = {}
    for role in ["admin", "manager", "customer"]:
        user_roles[role] = db.users.count_documents({"role": role})

    # User growth over time
    user_growth = []
    if timeRange == "year":
        # Monthly growth for the year
        for i in range(12):
            month_start = today.replace(day=1) - timedelta(days=30 * i)
            month_end = month_start.replace(
                day=calendar.monthrange(month_start.year, month_start.month)[1]
            )
            month_label = month_start.strftime("%b %Y")

            # Count users created in this month
            month_users = db.users.count_documents(
                {
                    "created_at": {
                        "$gte": month_start.isoformat(),
                        "$lt": month_end.isoformat(),
                    }
                }
            )
            user_growth.append({"month": month_label, "users": month_users})
    else:
        # Daily or weekly growth
        days = 7 if timeRange == "week" else 30
        for i in range(days):
            day = today - timedelta(days=i)
            day_label = day.strftime(date_format)

            # Count users created on this day
            day_users = db.users.count_documents(
                {
                    "created_at": {
                        "$gte": day.replace(hour=0, minute=0, second=0).isoformat(),
                        "$lt": day.replace(hour=23, minute=59, second=59).isoformat(),
                    }
                }
            )
            user_growth.append({"month": day_label, "users": day_users})

    # Restaurant metrics
    total_restaurants = db.restaurants.count_documents({})
    approved_restaurants = db.restaurants.count_documents({"status": "approved"})
    pending_restaurants = db.restaurants.count_documents({"status": "pending"})

    # Restaurant distribution by city
    cities = defaultdict(int)
    for restaurant in db.restaurants.find({}, {"city": 1}):
        if "city" in restaurant and restaurant["city"]:
            cities[restaurant["city"]] += 1

    # Convert to list of objects for frontend
    restaurants_by_city = []
    for city, count in sorted(cities.items(), key=lambda x: x[1], reverse=True)[
        :5
    ]:  # Top 5 cities
        restaurants_by_city.append({"name": city, "value": count})

    # Restaurant distribution by cuisine
    cuisines = defaultdict(int)
    for restaurant in db.restaurants.find({}, {"cuisine": 1}):
        if "cuisine" in restaurant and restaurant["cuisine"]:
            cuisines[restaurant["cuisine"]] += 1

    # Convert to list of objects for frontend
    restaurants_by_cuisine = []
    for cuisine, count in sorted(cuisines.items(), key=lambda x: x[1], reverse=True)[
        :6
    ]:  # Top 6 cuisines
        restaurants_by_cuisine.append({"name": cuisine, "value": count})

    # Booking metrics
    total_bookings = db.bookings.count_documents({})
    bookings_this_month = db.bookings.count_documents(
        {"created_at": {"$gte": (today - timedelta(days=30))}}
    )

    # Booking status distribution
    booking_statuses = {}
    for status in ["confirmed", "cancelled", "completed"]:
        booking_statuses[status] = db.bookings.count_documents({"status": status})

    # Booking trends over time
    booking_trends = []
    if timeRange == "year":
        # Monthly trends for the year
        for i in range(12):
            month_start = today.replace(day=1) - timedelta(days=30 * i)
            month_end = month_start.replace(
                day=calendar.monthrange(month_start.year, month_start.month)[1]
            )
            month_label = month_start.strftime("%b %Y")

            # Count bookings created in this month
            month_bookings = db.bookings.count_documents(
                {"created_at": {"$gte": month_start, "$lt": month_end}}
            )
            booking_trends.append({"month": month_label, "bookings": month_bookings})
    else:
        # Daily or weekly trends
        days = 7 if timeRange == "week" else 30
        for i in range(days):
            day = today - timedelta(days=i)
            day_label = day.strftime(date_format)

            # Count bookings created on this day
            day_bookings = db.bookings.count_documents(
                {
                    "created_at": {
                        "$gte": day.replace(hour=0, minute=0, second=0),
                        "$lt": day.replace(hour=23, minute=59, second=59),
                    }
                }
            )
            booking_trends.append({"month": day_label, "bookings": day_bookings})

    # Revenue metrics (estimated based on bookings)
    avg_booking_value = 100  # Assume average booking value of $100
    estimated_total_revenue = total_bookings * avg_booking_value
    revenue_this_month = bookings_this_month * avg_booking_value

    # Revenue by restaurant
    restaurant_bookings = defaultdict(int)
    for booking in db.bookings.find({}, {"restaurant_id": 1}):
        if "restaurant_id" in booking and booking["restaurant_id"]:
            restaurant_id = booking["restaurant_id"]
            restaurant_bookings[str(restaurant_id)] += 1

    # Get top restaurants by bookings
    top_restaurants = []
    for restaurant_id, booking_count in sorted(
        restaurant_bookings.items(), key=lambda x: x[1], reverse=True
    )[
        :5
    ]:  # Top 5 restaurants
        try:
            restaurant = db.restaurants.find_one(
                {"_id": ObjectId(restaurant_id)}, {"name": 1}
            )
            if restaurant and "name" in restaurant:
                revenue = booking_count * avg_booking_value
                top_restaurants.append(
                    {
                        "name": restaurant["name"],
                        "bookings": booking_count,
                        "revenue": revenue,
                    }
                )
        except:
            continue  # Skip if restaurant not found or ID format issue

    # Revenue trends (based on booking trends)
    revenue_trends = []
    for trend in booking_trends:
        revenue_trends.append(
            {"month": trend["month"], "revenue": trend["bookings"] * avg_booking_value}
        )

    # Performance metrics
    # Average party size
    party_sizes = [
        booking.get("party_size", 0)
        for booking in db.bookings.find({}, {"party_size": 1})
    ]
    avg_party_size = sum(party_sizes) / len(party_sizes) if party_sizes else 0

    # Peak booking times
    booking_times = defaultdict(int)
    for booking in db.bookings.find({}, {"time": 1}):
        if "time" in booking and booking["time"]:
            booking_times[booking["time"]] += 1

    # Sort and get top booking times
    peak_times = {}
    for time, count in sorted(booking_times.items(), key=lambda x: x[1], reverse=True)[
        :4
    ]:  # Top 4 times
        peak_times[time] = count

    # Popular cuisines (based on bookings)
    cuisine_bookings = defaultdict(int)
    for booking in db.bookings.find({}, {"restaurant_id": 1}):
        if "restaurant_id" in booking and booking["restaurant_id"]:
            try:
                restaurant = db.restaurants.find_one(
                    {"_id": ObjectId(booking["restaurant_id"])}, {"cuisine": 1}
                )
                if restaurant and "cuisine" in restaurant and restaurant["cuisine"]:
                    cuisine_bookings[restaurant["cuisine"]] += 1
            except:
                continue  # Skip if restaurant not found or ID format issue

    # Convert to list of objects for frontend
    popular_cuisines = []
    for cuisine, count in sorted(
        cuisine_bookings.items(), key=lambda x: x[1], reverse=True
    )[
        :5
    ]:  # Top 5 cuisines
        popular_cuisines.append({"name": cuisine, "count": count})

    return {
        "userMetrics": {
            "totalUsers": total_users,
            "newUsersThisMonth": new_users_this_month,
            "usersByRole": user_roles,
            "userGrowth": user_growth,
        },
        "restaurantMetrics": {
            "totalRestaurants": total_restaurants,
            "approvedRestaurants": approved_restaurants,
            "pendingRestaurants": pending_restaurants,
            "restaurantsByCity": restaurants_by_city,
            "restaurantsByCuisine": restaurants_by_cuisine,
        },
        "bookingMetrics": {
            "totalBookings": total_bookings,
            "bookingsThisMonth": bookings_this_month,
            "bookingsByStatus": booking_statuses,
            "bookingTrends": booking_trends,
        },
        "revenueMetrics": {
            "estimatedTotalRevenue": estimated_total_revenue,
            "revenueThisMonth": revenue_this_month,
            "revenueByRestaurant": top_restaurants,
            "revenueTrends": revenue_trends,
        },
        "performanceMetrics": {
            "topPerformingRestaurants": top_restaurants,
            "averagePartySize": round(avg_party_size, 1),
            "peakBookingTimes": peak_times,
            "popularCuisines": popular_cuisines,
        },
        "reportGeneratedAt": today.isoformat(),
    }


# User Management Endpoints
@router.get("/users")
def get_users(user=Depends(require_role("admin"))):
    """Get all users in the system"""
    users = list(db.users.find({}))

    # Convert ObjectId to string
    for user in users:
        if "_id" in user:
            user["_id"] = str(user["_id"])
        # Remove password from response
        if "password" in user:
            del user["password"]

    return users


@router.get("/users/{user_id}")
def get_user(user_id: str, current_user=Depends(require_role("admin"))):
    """Get a specific user by ID"""
    try:
        user_obj_id = ObjectId(user_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid user ID format")

    user = db.users.find_one({"_id": user_obj_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Convert ObjectId to string
    user["_id"] = str(user["_id"])
    # Remove password from response
    if "password" in user:
        del user["password"]

    return user


@router.post("/users")
def create_user(user_data: UserCreate, current_user=Depends(require_role("admin"))):
    """Create a new user (admin can create any type of user)"""
    # Check if email already exists
    if db.users.find_one({"email": user_data.email}):
        raise HTTPException(status_code=400, detail="Email already exists")

    # Create user dict
    user_dict = user_data.dict()
    # Hash the password
    user_dict["password"] = get_password_hash(user_data.password)
    # Add creation timestamp
    user_dict["created_at"] = datetime.utcnow().isoformat() + "+00:00"

    # Insert user into database
    result = db.users.insert_one(user_dict)

    # Return the created user without password
    created_user = db.users.find_one({"_id": result.inserted_id})
    created_user["_id"] = str(created_user["_id"])
    del created_user["password"]

    return created_user


@router.put("/users/{user_id}")
def update_user(
    user_id: str,
    user_data: dict = Body(...),
    current_user=Depends(require_role("admin")),
):
    """Update a user's information"""
    try:
        user_obj_id = ObjectId(user_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid user ID format")

    # Check if user exists
    existing_user = db.users.find_one({"_id": user_obj_id})
    if not existing_user:
        raise HTTPException(status_code=404, detail="User not found")

    # Prepare update data
    update_data = {}

    # Only update fields that are provided
    if "firstName" in user_data or "lastName" in user_data:
        # Get the current name parts if available
        current_first = ""
        current_last = ""

        if "name" in existing_user and existing_user["name"]:
            name_parts = existing_user["name"].split(" ", 1)
            current_first = name_parts[0] if name_parts else ""
            current_last = name_parts[1] if len(name_parts) > 1 else ""

        # Use provided values or fallback to current values
        first_name = user_data.get("firstName", current_first).strip()
        last_name = user_data.get("lastName", current_last).strip()

        # Construct the full name
        update_data["name"] = (first_name + " " + last_name).strip()

        # Log the name update for debugging
        print(
            f"Updating name from '{existing_user.get('name', '')}' to '{update_data['name']}'"
        )

    if "email" in user_data:
        # Check if new email already exists for another user
        if user_data["email"] != existing_user.get("email") and db.users.find_one(
            {"email": user_data["email"]}
        ):
            raise HTTPException(status_code=400, detail="Email already exists")
        update_data["email"] = user_data["email"]

    if "phone" in user_data:
        update_data["phone"] = user_data["phone"]

    if "role" in user_data:
        update_data["role"] = user_data["role"]

    if "password" in user_data and user_data["password"]:
        update_data["password"] = get_password_hash(user_data["password"])

    if "status" in user_data:
        update_data["status"] = user_data["status"]

    # Update user in database
    if update_data:
        db.users.update_one({"_id": user_obj_id}, {"$set": update_data})
        print(f"User {user_id} updated with data: {update_data}")
    else:
        print(f"No update data provided for user {user_id}")

    # Return the updated user
    updated_user = db.users.find_one({"_id": user_obj_id})
    if not updated_user:
        raise HTTPException(status_code=404, detail="User not found after update")

    updated_user["_id"] = str(updated_user["_id"])

    # Remove sensitive fields from response
    if "password" in updated_user:
        del updated_user["password"]
    if "password_hash" in updated_user:
        del updated_user["password_hash"]

    return updated_user


@router.delete("/users/{user_id}")
def delete_user(user_id: str, current_user=Depends(require_role("admin"))):
    """Delete a user"""
    try:
        user_obj_id = ObjectId(user_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid user ID format")

    # Check if user exists
    user = db.users.find_one({"_id": user_obj_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Delete user
    db.users.delete_one({"_id": user_obj_id})

    return {"message": "User deleted successfully"}


@router.patch("/users/{user_id}/status")
def update_user_status(
    user_id: str,
    status_data: dict = Body(...),
    current_user=Depends(require_role("admin")),
):
    """Update a user's status (active/inactive)"""
    try:
        user_obj_id = ObjectId(user_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid user ID format")

    # Check if user exists
    user = db.users.find_one({"_id": user_obj_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Update status
    if "status" not in status_data:
        raise HTTPException(status_code=400, detail="Status field is required")

    new_status = status_data["status"]
    if new_status not in ["active", "inactive"]:
        raise HTTPException(
            status_code=400, detail="Status must be 'active' or 'inactive'"
        )

    db.users.update_one({"_id": user_obj_id}, {"$set": {"status": new_status}})

    # Return the updated user
    updated_user = db.users.find_one({"_id": user_obj_id})
    updated_user["_id"] = str(updated_user["_id"])
    # Remove password from response
    if "password" in updated_user:
        del updated_user["password"]

    return updated_user
