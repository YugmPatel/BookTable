# mongodb connection
from pymongo import MongoClient
from pymongo.errors import ServerSelectionTimeoutError
from dotenv import load_dotenv
import os

# Load environment variables
load_dotenv()

# Get MongoDB connection settings from environment variables
MONGO_URI = os.getenv("MONGO_URI")
MONGO_DB_NAME = os.getenv("MONGO_DB_NAME", "booktable_db")

if not MONGO_URI:
    raise RuntimeError("MONGO_URI must be set in the backend environment")

# Connect to MongoDB
client = MongoClient(MONGO_URI)

# Access the database
db = client[MONGO_DB_NAME]


def get_database():
    """Returns the database instance."""
    return db


def verify_connection():
    """Verifies if the database connection is successful."""
    try:
        # Attempt to list collections to verify connection
        db.list_collection_names()
        print("✅ MongoDB connection successful!")
        return True
    except ServerSelectionTimeoutError as e:
        print(f"❌ MongoDB connection failed: {e}")
        return False
