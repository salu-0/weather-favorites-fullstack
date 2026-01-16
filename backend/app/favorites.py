"""
Favorites API routes and endpoints.
This module handles user favorite weather locations using Supabase PostgreSQL database.
"""

from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional
from pydantic import BaseModel
from .auth import get_current_user_id
from .database import get_db
from .models import Favorite

router = APIRouter(prefix="/api/favorites", tags=["favorites"])


# Pydantic models for request/response
class FavoriteCreate(BaseModel):
    """Model for creating a new favorite."""
    city: str
    country: Optional[str] = None
    notes: Optional[str] = None


class FavoriteResponse(BaseModel):
    """Model for favorite response."""
    id: int
    user_id: str
    city: str
    country: Optional[str] = None
    notes: Optional[str] = None
    
    class Config:
        from_attributes = True


@router.post("", response_model=FavoriteResponse)
async def create_favorite(
    favorite: FavoriteCreate,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db)
):
    """
    Create a new favorite weather location for the current user.
    Prevents duplicates - same user cannot save the same city multiple times.
    
    Args:
        favorite: Favorite data including city name
        user_id: Current authenticated user ID
        db: Database session
        
    Returns:
        FavoriteResponse: Created favorite object
        
    Raises:
        HTTPException: If the city is already in user's favorites
    """
    # Check if this city already exists for this user (case-insensitive)
    existing_favorite = db.query(Favorite).filter(
        Favorite.user_id == user_id,
        func.lower(Favorite.city) == favorite.city.lower()
    ).first()
    
    if existing_favorite:
        raise HTTPException(
            status_code=400,
            detail=f"City '{favorite.city}' is already in your favorites"
        )
    
    # Create new favorite record
    db_favorite = Favorite(
        user_id=user_id,
        city=favorite.city,
        country=favorite.country,
        notes=favorite.notes
    )
    
    db.add(db_favorite)
    db.commit()
    db.refresh(db_favorite)
    
    return FavoriteResponse(
        id=db_favorite.id,
        user_id=db_favorite.user_id,
        city=db_favorite.city,
        country=db_favorite.country,
        notes=db_favorite.notes
    )


@router.get("", response_model=List[FavoriteResponse])
async def get_favorites(
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db)
):
    """
    Get all favorites for the current user.
    
    Args:
        user_id: Current authenticated user ID
        db: Database session
        
    Returns:
        List[FavoriteResponse]: List of user's favorite locations
    """
    # Query favorites for the current user
    favorites = db.query(Favorite).filter(Favorite.user_id == user_id).all()
    
    return [
        FavoriteResponse(
            id=fav.id,
            user_id=fav.user_id,
            city=fav.city,
            country=fav.country,
            notes=fav.notes
        )
        for fav in favorites
    ]


@router.delete("/{favorite_id}")
async def delete_favorite(
    favorite_id: int,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db)
):
    """
    Delete a favorite by ID.
    
    Args:
        favorite_id: ID of the favorite to delete
        user_id: Current authenticated user ID
        db: Database session
        
    Returns:
        dict: Success message
        
    Raises:
        HTTPException: If favorite not found or doesn't belong to user
    """
    # Find the favorite
    favorite = db.query(Favorite).filter(
        Favorite.id == favorite_id,
        Favorite.user_id == user_id
    ).first()
    
    if not favorite:
        raise HTTPException(status_code=404, detail="Favorite not found")
    
    # Delete the favorite
    db.delete(favorite)
    db.commit()
    
    return {"message": "Favorite deleted successfully"}
