# BookTable

BookTable is a full-stack restaurant reservation platform for customers, restaurant managers, and admins. Customers can search restaurants, view details and reviews, book or cancel reservations, and receive confirmation emails. Managers can maintain restaurant listings, tables, hours, availability, bookings, photos, and analytics. Admins can approve restaurants and monitor platform activity.

## Tech Stack

| Area | Technology |
| --- | --- |
| Frontend | React 19, Vite, React Router, Axios, Tailwind CSS |
| Backend | FastAPI, Pydantic, Uvicorn |
| Database | MongoDB Atlas via PyMongo |
| Auth | JWT, Google OAuth |
| Maps | Mapbox / map components |
| Email | SMTP email notifications |

## Repository Structure

```text
BookTable/
  Backend/                 FastAPI application, routes, schemas, scripts
  BookTable_Frontend/      React + Vite frontend
  documents/               Project documentation and architecture diagrams
  UI_Wireframes/           Initial and final UI wireframes
```

## Features

- Customer registration and login
- Restaurant search by city, date, time, and party size
- Restaurant details, ratings, reviews, photos, and location views
- Reservation booking and cancellation
- Email confirmations for bookings and cancellations
- Restaurant manager dashboard with restaurant, table, and availability tools
- Bulk availability and reservation calendar management
- Admin dashboards for pending, approved, and rejected restaurants
- Admin user management and analytics views

## Backend Setup

```bash
cd Backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The API runs at `http://localhost:8000`. FastAPI documentation is available at `http://localhost:8000/docs`.

Create `Backend/.env` using `Backend/.env.example` as a starting point:

```env
MONGO_URI=mongodb+srv://user:password@cluster.example.mongodb.net/?retryWrites=true&w=majority
MONGO_DB_NAME=booktable_db
SECRET_KEY=replace_with_a_long_random_secret
ALGORITHM=HS256
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_REDIRECT_URI=http://localhost:5173/auth/google/callback
FRONTEND_URL=http://localhost:5173
EMAIL_SENDER=your_email@example.com
EMAIL_PASSWORD=your_email_app_password
EMAIL_DEV_MODE=true
```

## Frontend Setup

```bash
cd BookTable_Frontend
npm install
npm run dev
```

The Vite dev server runs at `http://localhost:5173` by default.

Create `BookTable_Frontend/.env` using `BookTable_Frontend/.env.example` as a starting point:

```env
VITE_API_BASE_URL=http://localhost:8000
VITE_MAPBOX_ACCESS_TOKEN=your_mapbox_access_token
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_firebase_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

## Useful Commands

```bash
# Build frontend
cd BookTable_Frontend
npm run build

# Start backend with reload
cd Backend
uvicorn app.main:app --reload

# Seed or create admin users
cd Backend
python scripts/create_admin.py
```

## Documentation

- Architecture diagrams: `documents/diagrams/`
- Project PDFs: `documents/`
- UI wireframes: `UI_Wireframes/`

## Team

TechTitans

- Yugm Patel
- Shubham Jaysukhbhai Kothiya
- Saurabh Suchak
- Soumya Bharathi Vetukuri
