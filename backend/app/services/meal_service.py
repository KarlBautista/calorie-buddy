from datetime import date
import logging

from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.schemas.meal import MealCreate, MealUpdate
from app.repositories import meal_repository
from app.services.analytics_service import invalidate_user_cache

logger = logging.getLogger(__name__)


def add_meal(db: Session, meal_data: MealCreate, user_id: int):
    """Create a new meal for the logged-in user."""
    meal = meal_repository.create_meal(
        db=db,
        name=meal_data.name,
        calories=meal_data.calories,
        serving_size=meal_data.serving_size,
        protein=meal_data.protein,
        carbs=meal_data.carbs,
        fat=meal_data.fat,
        user_id=user_id,
    )
    try:
        invalidate_user_cache(user_id)  # Clear cached analytics — data changed
    except Exception:
        logger.warning("Cache invalidation failed for user %s (Redis may be down)", user_id)
    return meal


def get_user_meals(db: Session, user_id: int, meal_date: date | None = None):
    """Get meals for the logged-in user. Optionally filter by date."""
    return meal_repository.get_meals_by_user(db, user_id, meal_date=meal_date)


def get_meal(db: Session, meal_id: int, user_id: int):
    """Get a single meal — but only if it belongs to the logged-in user."""
    meal = meal_repository.get_meal_by_id(db, meal_id)

    if not meal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Meal not found",
        )

    # Authorization check: make sure the meal belongs to this user
    if meal.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this meal",
        )

    return meal


def edit_meal(db: Session, meal_id: int, meal_data: MealUpdate, user_id: int):
    """Update a meal — only the fields that were provided."""
    meal = get_meal(db, meal_id, user_id)  # reuse get_meal for 404 + auth check

    # exclude_unset=True → only include fields the client actually sent
    # e.g., if they only sent {"name": "Lunch"}, it won't overwrite calories with None
    update_data = meal_data.model_dump(exclude_unset=True)

    result = meal_repository.update_meal(db, meal, update_data)
    try:
        invalidate_user_cache(user_id)  # Clear cached analytics — data changed
    except Exception:
        logger.warning("Cache invalidation failed for user %s (Redis may be down)", user_id)
    return result


def remove_meal(db: Session, meal_id: int, user_id: int):
    """Delete a meal — only if it belongs to the logged-in user."""
    meal = get_meal(db, meal_id, user_id)  # reuse get_meal for 404 + auth check
    meal_repository.delete_meal(db, meal)
    try:
        invalidate_user_cache(user_id)  # Clear cached analytics — data changed
    except Exception:
        logger.warning("Cache invalidation failed for user %s (Redis may be down)", user_id)