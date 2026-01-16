"""
FastAPI application entry point.
Main application setup with CORS, routes, and middleware configuration.
"""

# Load environment variables from .env file BEFORE importing other modules
from dotenv import load_dotenv
import os
load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app import weather, favorites
from app.database import init_db

# Create FastAPI application instance
app = FastAPI(
    title="Weather Favorites API",
    description="Backend API for weather favorites application",
    version="1.0.0"
)

# Configure CORS to allow frontend requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  # Vite default port
        "http://localhost:3000",  # Alternative React port
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize database tables on startup
@app.on_event("startup")
async def startup_event():
    """Initialize database tables when the application starts."""
    # Check JWT secret configuration
    jwt_secret = os.getenv("SUPABASE_JWT_SECRET")
    if not jwt_secret or jwt_secret == "your-super-secret-jwt-token-with-at-least-32-characters-long":
        print("⚠️  WARNING: SUPABASE_JWT_SECRET is not configured!")
        print("   Authentication will fail. Please set SUPABASE_JWT_SECRET in your .env file.")
        print("   Get the JWT secret from: Supabase Dashboard → Settings → API → JWT Secret")
    else:
        print(f"✓ JWT secret configured (length: {len(jwt_secret)})")
    
    # Check Weather API key configuration
    weather_api_key = os.getenv("WEATHER_API_KEY")
    if not weather_api_key:
        print("⚠️  INFO: WEATHER_API_KEY is not configured.")
        print("   Weather data will use placeholder values.")
        print("   To use real weather data, get a free API key from: https://openweathermap.org/api")
        print("   Then add WEATHER_API_KEY=your-api-key to your .env file")
    else:
        print(f"✓ Weather API key configured (length: {len(weather_api_key)})")
    
    # Initialize database
    try:
        init_db()
        print("✓ Database tables initialized successfully")
    except Exception as e:
        print(f"⚠️  Warning: Could not initialize database tables: {e}")

# Include routers
app.include_router(weather.router)
app.include_router(favorites.router)


@app.get("/")
async def root():
    """Root endpoint for health check."""
    return {
        "message": "Weather Favorites API",
        "status": "running",
        "version": "1.0.0"
    }


@app.get("/health")
async def health():
    """Health check endpoint."""
    return {"status": "healthy"}
