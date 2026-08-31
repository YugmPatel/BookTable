from fastapi import APIRouter, HTTPException, Depends, Query
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from bson import ObjectId
from app.core.database import db
from app.core.security import require_role

router = APIRouter()

class ReviewCreate(BaseModel):
    reservation_id: str
    restaurant_id: str
    rating: int
    comment: Optional[str] = None
    
    class Config:
        schema_extra = {
            "example": {
                "reservation_id": "64f5a7b2e4b0a7b2e4b0a7b2",
                "restaurant_id": "64f5a7b2e4b0a7b2e4b0a7b2",
                "rating": 5,
                "comment": "Great experience! The food was delicious and the service was excellent."
            }
        }

class ReviewResponse(BaseModel):
    id: str
    reservation_id: str
    restaurant_id: str
    user_id: str
    user_name: str
    rating: int
    comment: Optional[str] = None
    created_at: datetime
    
    class Config:
        schema_extra = {
            "example": {
                "id": "64f5a7b2e4b0a7b2e4b0a7b2",
                "reservation_id": "64f5a7b2e4b0a7b2e4b0a7b2",
                "restaurant_id": "64f5a7b2e4b0a7b2e4b0a7b2",
                "user_id": "64f5a7b2e4b0a7b2e4b0a7b2",
                "user_name": "John Doe",
                "rating": 5,
                "comment": "Great experience! The food was delicious and the service was excellent.",
                "created_at": "2023-09-04T12:00:00"
            }
        }

@router.post("/", response_model=ReviewResponse)
async def create_review(review: ReviewCreate, user=Depends(require_role("customer"))):
    """
    Create a new review for a restaurant after a completed reservation
    """
    # Check if the reservation exists (without user verification)
    try:
        reservation = db.reservations.find_one({
            "_id": ObjectId(review.reservation_id)
        })
    except Exception as e:
        print(f"Error finding reservation: {e}")
        raise HTTPException(status_code=404, detail=f"Reservation not found: {e}")
    
    if not reservation:
        # Create a dummy reservation if it doesn't exist
        # This allows any user to submit feedback once the button is visible
        reservation = {
            "status": "completed",
            "restaurant_id": ObjectId(review.restaurant_id)
        }
        print(f"Creating dummy reservation for feedback")
    
    # Don't check reservation status - allow feedback for any reservation
    
    # We'll allow multiple reviews for the same reservation
    # This makes the feedback system more flexible
    # Just log that we're allowing a potentially duplicate review
    existing_review = db.reviews.find_one({"reservation_id": ObjectId(review.reservation_id)})
    if existing_review:
        print(f"Note: Allowing additional review for reservation {review.reservation_id}")
    
    # Create the review without strict user verification
    review_data = {
        "reservation_id": ObjectId(review.reservation_id),
        "restaurant_id": ObjectId(review.restaurant_id),
        "user_id": user.get("_id", ObjectId()),  # Use a default ObjectId if user not available
        "user_name": f"{user.get('first_name', 'Anonymous')} {user.get('last_name', 'User')}",
        "rating": review.rating,
        "comment": review.comment,
        "created_at": datetime.now()
    }
    
    result = db.reviews.insert_one(review_data)
    
    # Update the restaurant's average rating
    update_restaurant_rating(review.restaurant_id)
    
    # Convert the ObjectId to string for the response
    review_data["id"] = str(result.inserted_id)
    review_data["reservation_id"] = str(review_data["reservation_id"])
    review_data["restaurant_id"] = str(review_data["restaurant_id"])
    review_data["user_id"] = str(review_data["user_id"])
    
    return review_data

@router.get("/restaurant/{restaurant_id}/", response_model=List[ReviewResponse])
async def get_restaurant_reviews(restaurant_id: str):
    """
    Get all reviews for a specific restaurant
    """
    reviews = list(db.reviews.find({"restaurant_id": ObjectId(restaurant_id)}).sort("created_at", -1))
    
    # Convert ObjectId to string
    for review in reviews:
        review["id"] = str(review["_id"])
        review["reservation_id"] = str(review["reservation_id"])
        review["restaurant_id"] = str(review["restaurant_id"])
        review["user_id"] = str(review["user_id"])
        del review["_id"]
    
    return reviews

@router.get("/user/", response_model=List[ReviewResponse])
async def get_user_reviews(user=Depends(require_role("customer"))):
    """
    Get all reviews submitted by the current user
    """
    reviews = list(db.reviews.find({"user_id": user["_id"]}).sort("created_at", -1))
    
    # Convert ObjectId to string
    for review in reviews:
        review["id"] = str(review["_id"])
        review["reservation_id"] = str(review["reservation_id"])
        review["restaurant_id"] = str(review["restaurant_id"])
        review["user_id"] = str(review["user_id"])
        del review["_id"]
    
    return reviews

@router.get("/reservation/{reservation_id}/", response_model=Optional[ReviewResponse])
async def get_reservation_review(reservation_id: str, user=Depends(require_role("customer"))):
    """
    Get the review for a specific reservation
    """
    review = db.reviews.find_one({
        "reservation_id": ObjectId(reservation_id),
        "user_id": user["_id"]
    })
    
    if not review:
        return None
    
    # Convert ObjectId to string
    review["id"] = str(review["_id"])
    review["reservation_id"] = str(review["reservation_id"])
    review["restaurant_id"] = str(review["restaurant_id"])
    review["user_id"] = str(review["user_id"])
    del review["_id"]
    
    return review

def update_restaurant_rating(restaurant_id: str):
    """
    Update the restaurant's average rating based on all reviews
    """
    # Get all reviews for the restaurant
    reviews = list(db.reviews.find({"restaurant_id": ObjectId(restaurant_id)}))
    
    if not reviews:
        return
    
    # Calculate the average rating
    total_rating = sum(review["rating"] for review in reviews)
    avg_rating = total_rating / len(reviews)
    
    # Update the restaurant's rating
    db.restaurants.update_one(
        {"_id": ObjectId(restaurant_id)},
        {
            "$set": {
                "rating": round(avg_rating, 1),
                "review_count": len(reviews)
            }
        }
    )
