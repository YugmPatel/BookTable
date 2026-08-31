from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from database.mongodb import verify_connection
from app.routers import auth, customer, manager, admin, table, availability, advanced_search, reviews
import os
from pathlib import Path

app = FastAPI()

# Add CORS middleware with specific settings
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Content-Disposition"]
)


@app.on_event("startup")
def startup_event():
    if verify_connection():
        print("Database is connected and ready!")
    else:
        print("Failed to connect to the database.")


@app.get("/")
def read_root():
    return {"message": "Welcome to BookTable API"}


# Add API prefix to all routes
api_prefix = "/api"

app.include_router(auth.router, prefix=f"{api_prefix}/auth", tags=["Auth"])
app.include_router(customer.router, prefix=f"{api_prefix}/customer", tags=["Customer"])
app.include_router(manager.router, prefix=f"{api_prefix}/manager", tags=["Manager"])
app.include_router(admin.router, prefix=f"{api_prefix}/admin", tags=["Admin"])
app.include_router(table.router, prefix=f"{api_prefix}/table", tags=["Table"])
app.include_router(availability.router, prefix=f"{api_prefix}/availability", tags=["Availability"])
app.include_router(advanced_search.router, prefix=f"{api_prefix}/advanced-search", tags=["Advanced Search"])
app.include_router(reviews.router, prefix=f"{api_prefix}/reviews", tags=["Reviews"])

# Create uploads directory if it doesn't exist
uploads_dir = Path("uploads")
uploads_dir.mkdir(exist_ok=True)

# Mount the uploads directory to serve static files
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

