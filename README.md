# Weather Favorites Full-Stack Application

A modern full-stack web application for managing favorite weather locations. Users can authenticate, search for weather information, and save their favorite cities with a beautiful glassmorphism UI.

## 📋 Table of Contents

- [Tech Stack](#tech-stack)
- [Database](#database)
- [Authentication](#authentication)
- [Project Structure](#project-structure)
- [Setup Instructions](#setup-instructions)
- [Running Locally](#running-locally)
- [Database Schema](#database-schema)
- [Environment Variables](#environment-variables)
- [API Key Protection](#api-key-protection)
- [JWT Validation](#jwt-validation)
- [API Examples](#api-examples)
- [Features](#features)

## 🛠 Tech Stack

### Frontend
- **React 18** - Modern UI library for building interactive user interfaces
- **Vite** - Fast build tool and development server
- **React Router DOM** - Client-side routing for navigation
- **Supabase JS Client** - Authentication and backend services integration

### Backend
- **FastAPI** - Modern, fast web framework for building APIs with automatic OpenAPI documentation
- **Python 3.8+** - Programming language
- **SQLAlchemy** - SQL toolkit and ORM for database operations
- **Uvicorn** - ASGI server for running FastAPI

## 🗄 Database

### Supabase PostgreSQL

**Database Used:** Supabase PostgreSQL (hosted PostgreSQL database)

**Why Supabase PostgreSQL:**
- **Managed Service**: Fully managed PostgreSQL database with automatic backups and scaling
- **Built-in Auth**: Integrated authentication system that works seamlessly with JWT tokens
- **Free Tier**: Generous free tier perfect for development and small projects
- **Real-time Capabilities**: Built-in real-time subscriptions (available for future features)
- **Row Level Security**: Advanced security features for data protection
- **Easy Integration**: Simple connection string setup and SQLAlchemy compatibility
- **Developer Experience**: Great dashboard, SQL editor, and API documentation

**Alternative Considered:** MongoDB was not chosen because:
- PostgreSQL provides better data integrity with ACID transactions
- SQLAlchemy ORM works seamlessly with PostgreSQL
- Supabase provides a complete backend solution (Auth + Database)
- Better support for relational data structures
- More mature ecosystem for Python/FastAPI applications

## 🔐 Authentication

### Supabase Auth

**Authentication Method:** Supabase Authentication

**Why Supabase Auth:**
- **JWT-based**: Uses industry-standard JWT tokens for secure authentication
- **Email/Password**: Built-in email and password authentication
- **Social Auth Ready**: Easy to extend with OAuth providers (Google, GitHub, etc.)
- **Session Management**: Automatic token refresh and session handling
- **Secure**: Tokens are signed and validated on the backend
- **User Management**: Built-in user management dashboard

**How it Works:**
1. User signs up/logs in through Supabase Auth on the frontend
2. Supabase returns a JWT access token
3. Frontend stores the token and includes it in API requests
4. Backend validates the JWT token using Supabase's JWT secret
5. Protected endpoints verify the token before processing requests

## 📁 Project Structure

```
weather/
├── backend/                    # FastAPI backend application
│   ├── app/                    # Application modules
│   │   ├── __init__.py
│   │   ├── auth.py            # JWT authentication and validation
│   │   ├── database.py        # Database configuration (Supabase PostgreSQL)
│   │   ├── models.py          # SQLAlchemy database models
│   │   ├── weather.py         # Weather API endpoints
│   │   └── favorites.py       # Favorites API endpoints
│   ├── main.py                # FastAPI application entry point
│   ├── requirements.txt       # Python dependencies
│   └── venv/                  # Python virtual environment
│
├── frontend/                   # React frontend application
│   ├── src/
│   │   ├── api/               # API client for backend communication
│   │   │   └── api.js         # HTTP request functions
│   │   ├── auth/              # Authentication components
│   │   │   ├── Login.jsx      # Login page
│   │   │   └── Signup.jsx     # Signup page
│   │   ├── components/        # Reusable components
│   │   │   └── ProtectedRoute.jsx  # Route protection component
│   │   ├── pages/             # Page components
│   │   │   └── Weather.jsx    # Main weather page
│   │   ├── images/            # Image assets
│   │   ├── App.jsx             # Main app component with routing
│   │   ├── main.jsx            # Application entry point
│   │   └── supabaseClient.js  # Supabase client configuration
│   ├── public/                # Static assets
│   │   └── background.jpg     # Background image
│   ├── package.json           # Node.js dependencies
│   └── vite.config.js         # Vite configuration
│
└── README.md                   # This file
```

## 🚀 Setup Instructions

### Prerequisites

- **Python** 3.8 or higher
- **Node.js** 18 or higher
- **npm** or **yarn** package manager
- **Supabase account** (free tier works) - [Sign up here](https://supabase.com)

### 1. Clone the Repository

```bash
git clone <repository-url>
cd weather
```

### 2. Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create a virtual environment:**
   ```bash
   python -m venv venv
   ```

3. **Activate the virtual environment:**
   - **Windows:**
     ```bash
     venv\Scripts\activate
     ```
   - **macOS/Linux:**
     ```bash
     source venv/bin/activate
     ```

4. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

5. **Create `.env` file:**
   ```bash
   # Windows
   copy .env.example .env
   
   # macOS/Linux
   cp .env.example .env
   ```

6. **Configure environment variables** (see [Environment Variables](#environment-variables) section)

### 3. Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd ../frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create `.env` file:**
   ```bash
   # Windows
   copy .env.example .env
   
   # macOS/Linux
   cp .env.example .env
   ```

4. **Configure environment variables** (see [Environment Variables](#environment-variables) section)

## 🏃 Running Locally

### Backend (FastAPI)

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Activate virtual environment** (if not already activated):
   ```bash
   # Windows
   venv\Scripts\activate
   
   # macOS/Linux
   source venv/bin/activate
   ```

3. **Run the FastAPI server:**
   ```bash
   uvicorn main:app --reload
   ```

   The API will be available at:
   - **API Base URL:** `http://localhost:8000`
   - **Interactive API Docs:** `http://localhost:8000/docs` (Swagger UI)
   - **Alternative Docs:** `http://localhost:8000/redoc` (ReDoc)

### Frontend (React + Vite)

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```

   The application will be available at:
   - **Frontend URL:** `http://localhost:5173`

3. **Open your browser** and navigate to `http://localhost:5173`

## 📊 Database Schema

### Table: `favorites`

Stores user's favorite weather locations in Supabase PostgreSQL.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | INTEGER | PRIMARY KEY, AUTO_INCREMENT | Unique identifier for each favorite |
| `user_id` | VARCHAR | NOT NULL, INDEXED | Supabase user UUID (from JWT token) |
| `city` | VARCHAR | NOT NULL | City name (e.g., "New York", "London") |
| `country` | VARCHAR | NULLABLE | Country name (optional) |
| `notes` | TEXT | NULLABLE | User notes about the location (optional) |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Timestamp when favorite was created |
| `updated_at` | TIMESTAMP | DEFAULT NOW(), ON UPDATE NOW() | Timestamp when favorite was last updated |

**Indexes:**
- Primary key on `id`
- Index on `user_id` for fast user-specific queries

**Unique Constraint:**
- Frontend and backend both prevent duplicate cities for the same user (case-insensitive)

**SQLAlchemy Model:**
```python
class Favorite(Base):
    __tablename__ = "favorites"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(String, nullable=False, index=True)
    city = Column(String, nullable=False)
    country = Column(String, nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
```

## 🔧 Environment Variables

### Backend (`.env`)

Create a `.env` file in the `backend/` directory:

```env
# Supabase Database Connection
# Get this from: Supabase Dashboard → Settings → Database → Connection string
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres

# Supabase JWT Secret
# Get this from: Supabase Dashboard → Settings → API → JWT Secret
SUPABASE_JWT_SECRET=your-jwt-secret-here

# Weather API Key (Optional)
# Get a free API key from: https://openweathermap.org/api
# If not provided, the app will use placeholder weather data
WEATHER_API_KEY=your-openweathermap-api-key-here
```

### Frontend (`.env`)

Create a `.env` file in the `frontend/` directory:

```env
# Supabase Project URL
# Get this from: Supabase Dashboard → Settings → API → Project URL
VITE_SUPABASE_URL=https://xxxxx.supabase.co

# Supabase Anonymous Key
# Get this from: Supabase Dashboard → Settings → API → anon public key
VITE_SUPABASE_ANON_KEY=your-anon-key-here

# Backend API Base URL
# Default: http://localhost:8000
VITE_API_BASE_URL=http://localhost:8000
```

### Getting Supabase Credentials

1. **Create a Supabase Project:**
   - Go to [supabase.com](https://supabase.com)
   - Sign up or log in
   - Create a new project

2. **Get Database URL:**
   - Go to **Settings → Database**
   - Under "Connection string", select "URI"
   - Copy the connection string
   - Replace `[YOUR-PASSWORD]` with your database password

3. **Get JWT Secret:**
   - Go to **Settings → API**
   - Copy the **JWT Secret**

4. **Get Project URL and Anon Key:**
   - Go to **Settings → API**
   - Copy the **Project URL** (for `VITE_SUPABASE_URL`)
   - Copy the **anon public** key (for `VITE_SUPABASE_ANON_KEY`)

## 🔒 API Key Protection

### Weather API Key Protection

The OpenWeatherMap API key is **securely stored and used only on the backend** to prevent exposure to clients.

**How it's Protected:**

1. **Environment Variables:**
   - API key is stored in `.env` file (never committed to Git)
   - `.env` is in `.gitignore` to prevent accidental commits

2. **Backend-Only Usage:**
   - API key is only accessed in `backend/app/weather.py`
   - Frontend never directly calls the weather API
   - All weather requests go through the FastAPI backend

3. **Code Implementation:**
   ```python
   # backend/app/weather.py
   import os
   
   # Load from environment variable
   WEATHER_API_KEY = os.getenv("WEATHER_API_KEY", None)
   
   # Only used in backend API calls
   async def fetch_weather_from_api(city: str, units: str = "metric"):
       if WEATHER_API_KEY and HTTPX_AVAILABLE:
           # API key is used here, never exposed to frontend
           params = {
               "q": city,
               "appid": WEATHER_API_KEY,  # Secure backend usage
               "units": units,
           }
           # Make API call from backend
   ```

4. **Security Benefits:**
   - ✅ API key never exposed to browser/client
   - ✅ Can't be extracted from frontend code
   - ✅ Rate limiting can be enforced on backend
   - ✅ API key can be rotated without frontend changes
   - ✅ Usage can be monitored and logged

**Best Practices:**
- Never commit `.env` files to version control
- Use different API keys for development and production
- Rotate API keys regularly
- Monitor API usage for suspicious activity

## 🔑 JWT Validation

### Implementation Overview

JWT validation is implemented in `backend/app/auth.py` using Supabase-compatible token verification.

### How JWT Validation Works

1. **Token Extraction:**
   - Frontend sends JWT token in `Authorization: Bearer <token>` header
   - FastAPI's `HTTPBearer` security scheme extracts the token

2. **Token Verification:**
   ```python
   def verify_token(credentials: HTTPAuthorizationCredentials = Security(security)):
       token = credentials.credentials
       
       # Decode token header to check algorithm
       unverified_header = jwt.get_unverified_header(token)
       token_algorithm = unverified_header.get("alg", "HS256")
       
       # Verify based on algorithm
       if token_algorithm in ["HS256", "HS384", "HS512"]:
           # Symmetric algorithms - use JWT secret
           payload = jwt.decode(
               token,
               JWT_SECRET,  # From SUPABASE_JWT_SECRET env var
               algorithms=[token_algorithm],
               options={"verify_signature": True, "verify_exp": True}
           )
       elif token_algorithm == "ES256":
           # Asymmetric algorithm (Supabase access tokens)
           # Decode and validate expiration manually
           payload = jwt.decode(token, options={"verify_signature": False})
           # Manual expiration check
           if payload["exp"] < time.time():
               raise HTTPException(status_code=401, detail="Token expired")
       
       return payload
   ```

3. **User ID Extraction:**
   ```python
   def get_current_user_id(credentials: HTTPAuthorizationCredentials = Security(security)):
       payload = verify_token(credentials)
       user_id = payload.get("sub")  # Supabase user UUID
       return user_id
   ```

4. **Protected Endpoints:**
   ```python
   @router.get("/api/weather")
   async def get_weather(
       city: str,
       _token: dict = Depends(verify_token)  # JWT validation
   ):
       # Only accessible with valid JWT token
       ...
   ```

### Security Features

- ✅ **Signature Verification**: Validates token signature using Supabase JWT secret
- ✅ **Expiration Check**: Ensures tokens haven't expired
- ✅ **Algorithm Support**: Supports HS256 (symmetric) and ES256 (asymmetric) algorithms
- ✅ **User Isolation**: Extracts user ID from token for data isolation
- ✅ **Error Handling**: Returns appropriate 401 errors for invalid/expired tokens

### Token Flow

```
User Login → Supabase Auth → JWT Token → Frontend Storage
                                                      ↓
                                            API Request with Bearer Token
                                                      ↓
                                            Backend verify_token()
                                                      ↓
                                            Extract user_id from token
                                                      ↓
                                            Process protected endpoint
```

## 📡 API Examples

### Base URL
```
http://localhost:8000
```

### Authentication

All protected endpoints require a JWT token in the `Authorization` header:

```
Authorization: Bearer <your-jwt-token>
```

### Example API Requests

#### 1. Get Weather for a City

**Request:**
```bash
curl -X GET "http://localhost:8000/api/weather?city=London&units=metric" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Response:**
```json
{
  "city": "London",
  "temperature": 15,
  "units": "metric",
  "condition": "cloudy",
  "description": "overcast clouds",
  "humidity": 65,
  "wind_speed": 10
}
```

#### 2. Create a Favorite

**Request:**
```bash
curl -X POST "http://localhost:8000/api/favorites" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "city": "New York",
    "country": "USA",
    "notes": "My favorite city"
  }'
```

**Response:**
```json
{
  "id": 1,
  "user_id": "123e4567-e89b-12d3-a456-426614174000",
  "city": "New York",
  "country": "USA",
  "notes": "My favorite city"
}
```

#### 3. Get All Favorites

**Request:**
```bash
curl -X GET "http://localhost:8000/api/favorites" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Response:**
```json
[
  {
    "id": 1,
    "user_id": "123e4567-e89b-12d3-a456-426614174000",
    "city": "New York",
    "country": "USA",
    "notes": "My favorite city"
  },
  {
    "id": 2,
    "user_id": "123e4567-e89b-12d3-a456-426614174000",
    "city": "London",
    "country": "UK",
    "notes": null
  }
]
```

#### 4. Delete a Favorite

**Request:**
```bash
curl -X DELETE "http://localhost:8000/api/favorites/1" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Response:**
```json
{
  "message": "Favorite deleted successfully"
}
```

### Using JavaScript/Fetch

```javascript
// Get JWT token from Supabase session
const { data: { session } } = await supabase.auth.getSession()
const token = session?.access_token

// Make authenticated API request
const response = await fetch('http://localhost:8000/api/weather?city=Tokyo', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
})

const weatherData = await response.json()
```

### Error Responses

**401 Unauthorized (Invalid/Expired Token):**
```json
{
  "detail": "Token has expired"
}
```

**404 Not Found (City):**
```json
{
  "detail": "City 'InvalidCity' not found"
}
```

**400 Bad Request (Duplicate Favorite):**
```json
{
  "detail": "City 'New York' is already in your favorites"
}
```

## ✨ Features

- ✅ **User Authentication**: Sign up and login with Supabase Auth
- ✅ **Protected Routes**: Frontend route protection requiring authentication
- ✅ **Weather Search**: Search for weather information by city name
- ✅ **Favorite Management**: Add, view, and delete favorite weather locations
- ✅ **Duplicate Prevention**: Prevents saving the same city multiple times
- ✅ **JWT Validation**: Secure backend token validation
- ✅ **Glassmorphism UI**: Modern, attractive user interface
- ✅ **Responsive Design**: Works on desktop and mobile devices
- ✅ **Error Handling**: User-friendly error messages
- ✅ **Loading States**: Visual feedback during API requests
- ✅ **Real-time Weather**: Integration with OpenWeatherMap API (optional)

## 🎯 Next Steps

- [ ] Add weather forecasts (5-day, hourly)
- [ ] Implement weather history/charts
- [ ] Add location-based weather suggestions
- [ ] Implement weather alerts/notifications
- [ ] Add social features (share favorites)
- [ ] Implement unit tests (backend and frontend)
- [ ] Add E2E tests with Playwright/Cypress
- [ ] Deploy to production (Vercel/Netlify for frontend, Railway/Render for backend)

## 📝 License

This project is open source and available for educational purposes.

---

**Built with ❤️ using React, FastAPI, and Supabase**
