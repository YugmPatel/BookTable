"""
Script to generate dummy reservations from April 20th to today.
Run this script from the Backend directory with:
python scripts/generate_dummy_reservations.py
"""

import sys
import os
from datetime import datetime, timedelta
import random
from bson import ObjectId
from pymongo import MongoClient
import faker  # pip install faker

# Add the parent directory to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

# Import the database connection
from app.core.database import db

# Create a Faker instance for generating realistic data
fake = faker.Faker()

# Configuration
RESTAURANT_ID = "681fd994b2e0ab54a082a312"  # Your restaurant ID
START_DATE = "2025-05-11"  # May 11th
END_DATE = "2025-05-20"    # May 20th
NUM_RESERVATIONS_PER_DAY = 10  # Number of reservations to generate per day
TIME_SLOTS = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00"]
PARTY_SIZES = [1, 2, 2, 2, 3, 3, 4, 4, 4, 5, 6, 8]  # Weighted towards common party sizes
STATUS_OPTIONS = ["confirmed", "cancelled"]
STATUS_WEIGHTS = [0.8, 0.2]  # Weighted probabilities

# Masala Pizza restaurant tables
TABLES = [
    {"table_id": "68200ff097add3542ea0a73e", "table_number": 1, "capacity": 4, "section": "Indoor"},
    {"table_id": "68200ff097add3542ea0a73f", "table_number": 2, "capacity": 8, "section": "Outdoor"},
    {"table_id": "68200ff097add3542ea0a740", "table_number": 3, "capacity": 8, "section": "Indoor"},
    {"table_id": "68200ff097add3542ea0a741", "table_number": 4, "capacity": 12, "section": "Outdoor"}
]

def generate_dummy_reservations():
    """Generate dummy reservations from START_DATE to END_DATE"""
    print(f"Generating dummy reservations from {START_DATE} to {END_DATE}")
    
    # Convert string dates to datetime objects
    start_date = datetime.strptime(START_DATE, "%Y-%m-%d")
    end_date = datetime.strptime(END_DATE, "%Y-%m-%d")
    
    # Get the restaurant to ensure it exists
    try:
        restaurant = db.restaurants.find_one({"_id": ObjectId(RESTAURANT_ID)})
        if not restaurant:
            print(f"Restaurant with ID {RESTAURANT_ID} not found. Please check the ID.")
            return
        print(f"Found restaurant: {restaurant['name']}")
    except Exception as e:
        print(f"Error finding restaurant: {str(e)}")
        return
    
    # Use real customer users from the database
    real_customers = list(db.users.find({"role": "customer"}))
    if not real_customers:
        print("No customer users found in the database. Please create some customers first.")
        return
    
    print(f"Found {len(real_customers)} customer users in the database.")
    
    # Extract customer data for reservations
    customer_data = []
    for customer in real_customers:
        # Safely extract first and last name
        name_parts = customer["name"].split()
        first_name = name_parts[0] if name_parts else customer["name"]
        last_name = " ".join(name_parts[1:]) if len(name_parts) > 1 else ""
        
        customer_data.append({
            "user_id": customer["_id"],
            "first_name": first_name,
            "last_name": last_name,
            "email": customer["email"],
            "phone": customer["phone"]
        })
    
    print(f"Prepared {len(customer_data)} customer records for reservations.")
    
    # Generate reservations for each day
    current_date = start_date
    total_reservations = 0
    
    while current_date <= end_date:
        date_str = current_date.strftime("%Y-%m-%d")
        
        # Generate random reservations for this day
        daily_reservations = []
        
        # Track which tables are already booked for each time slot
        booked_tables = {time_slot: [] for time_slot in TIME_SLOTS}
        
        # Generate a certain number of reservations for this day
        for _ in range(NUM_RESERVATIONS_PER_DAY):
            # Select a random time slot
            time_slot = random.choice(TIME_SLOTS)
            
            # Select a random real customer
            customer = random.choice(customer_data)
            
            # Use real customer data
            user_id = customer["user_id"]
            first_name = customer["first_name"]
            last_name = customer["last_name"]
            email = customer["email"]
            phone = customer["phone"]
            
            # Generate a random party size
            party_size = random.choice(PARTY_SIZES)
            
            # Find an appropriate table for this party size that isn't already booked for this time slot
            available_tables = [table for table in TABLES 
                              if table["capacity"] >= party_size and 
                              table["table_id"] not in booked_tables[time_slot]]
            
            # If no tables available for this time slot, skip this reservation
            if not available_tables:
                continue
                
            # Select the most appropriate table (smallest capacity that fits the party)
            selected_table = min(available_tables, key=lambda t: t["capacity"])
            
            # Mark this table as booked for this time slot
            booked_tables[time_slot].append(selected_table["table_id"])
            
            # Generate a random status based on weighted probabilities
            status = random.choices(STATUS_OPTIONS, STATUS_WEIGHTS)[0]
            
            # For past dates, adjust the probability of cancelled reservations
            if current_date < datetime.now().replace(hour=0, minute=0, second=0, microsecond=0):
                # Higher chance of cancellation for past dates
                status = random.choices(["confirmed", "cancelled"], [0.7, 0.3])[0]
            
            # Create the reservation object
            reservation = {
                "restaurant_id": ObjectId(RESTAURANT_ID),
                "user_id": user_id,
                "table_id": selected_table["table_id"],
                "table_number": selected_table["table_number"],
                "date": date_str,
                "time": time_slot,
                "party_size": party_size,
                "first_name": first_name,
                "last_name": last_name,
                "phone": phone,
                "email": email,
                "comments": fake.sentence() if random.random() > 0.7 else None,
                "status": status,
                "confirmation_sent": True,
                "created_at": (current_date - timedelta(days=random.randint(1, 7))).replace(
                    hour=random.randint(9, 20),
                    minute=random.randint(0, 59)
                )
            }
            
            daily_reservations.append(reservation)
        
        # Insert the reservations for this day
        if daily_reservations:
            try:
                result = db.bookings.insert_many(daily_reservations)
                print(f"Added {len(result.inserted_ids)} reservations for {date_str}")
                total_reservations += len(result.inserted_ids)
            except Exception as e:
                print(f"Error inserting reservations for {date_str}: {str(e)}")
        
        # Move to the next day
        current_date += timedelta(days=1)
    
    print(f"Successfully generated {total_reservations} dummy reservations!")

if __name__ == "__main__":
    # Confirm before proceeding
    confirm = input(f"This will generate dummy reservations for restaurant {RESTAURANT_ID} from {START_DATE} to {END_DATE}. Continue? (y/n): ")
    if confirm.lower() == 'y':
        generate_dummy_reservations()
    else:
        print("Operation cancelled.")
