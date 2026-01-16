"""
Database configuration and connection management.
This module handles database connections and session management for Supabase PostgreSQL.
"""

from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from urllib.parse import quote_plus

# Database URL from environment variable (Supabase PostgreSQL connection string)
DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise ValueError(
        "DATABASE_URL environment variable is required. Please set it in your .env file.\n"
        "Format: postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres"
    )

# If DATABASE_URL doesn't start with postgresql://, it might need formatting
if not DATABASE_URL.startswith('postgresql://'):
    print("⚠️  Warning: DATABASE_URL should start with 'postgresql://'")
    
# Log a masked version for debugging (don't expose password)
masked_url = DATABASE_URL
if '@' in DATABASE_URL:
    parts = DATABASE_URL.split('@')
    if len(parts) == 2:
        user_pass = parts[0]
        rest = parts[1]
        if ':' in user_pass:
            user = user_pass.split(':')[0] if '/' in user_pass else user_pass.split('//')[1].split(':')[0]
            masked_url = f"{user_pass.split(':')[0] if '//' not in user_pass else 'postgresql://' + user}:***@{rest}"
        print(f"🔍 Database connection: {masked_url}")

# Create database engine for PostgreSQL (Supabase)
# Supabase uses PostgreSQL, so we don't need SQLite-specific connection args
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,  # Verify connections before using them
    pool_recycle=300,    # Recycle connections after 5 minutes
)

# Create session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class for database models
Base = declarative_base()


def get_db():
    """
    Dependency function to get database session.
    Yields a database session and ensures it's closed after use.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """
    Initialize database tables.
    Call this function to create all tables defined in models.
    Handles connection errors gracefully - tables may already exist.
    """
    try:
        Base.metadata.create_all(bind=engine)
    except Exception as e:
        # If tables already exist or connection fails, that's okay
        # The app will still work - tables are created on-demand if needed
        raise  # Re-raise to let caller handle it
