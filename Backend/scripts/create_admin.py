# Script to create an admin user in the database

import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.database import db
from app.core.security import get_password_hash
from dotenv import load_dotenv

load_dotenv()

def create_admin_user():
    # Check if admin already exists
    existing_admin = db.users.find_one({"email": "admin@bookmytable.com"})
    
    if existing_admin:
        print("Admin user already exists.")
        return
    
    # Admin user data
    admin_user = {
        "name": "System Administrator",
        "email": "admin@bookmytable.com",
        "password": get_password_hash("Admin@123"),  # Strong default password
        "phone": "1234567890",
        "role": "admin"
    }
    
    # Insert admin user
    db.users.insert_one(admin_user)
    print("Admin user created successfully.")
    print("Email: admin@bookmytable.com")
    print("Password: Admin@123")
    print("Please change the password after first login for security reasons.")

if __name__ == "__main__":
    create_admin_user()
