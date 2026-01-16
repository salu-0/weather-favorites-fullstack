"""
Database models for the application.
This module defines SQLAlchemy models for database tables.
"""

from sqlalchemy import Column, Integer, String, Text
from sqlalchemy.sql import func
from sqlalchemy.types import DateTime
from .database import Base


class Favorite(Base):
    """
    Favorite weather location model.
    Represents a user's favorite city for weather tracking.
    """
    __tablename__ = "favorites"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(String, nullable=False, index=True)  # Supabase user UUID
    city = Column(String, nullable=False)
    country = Column(String, nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    def __repr__(self):
        return f"<Favorite(id={self.id}, user_id={self.user_id}, city={self.city})>"
