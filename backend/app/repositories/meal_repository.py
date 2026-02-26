from datetime import date

from sqlalchemy import cast, Date, func
from sqlalchemy.orm import Session
from app.models.meal import Meal


def create_meal(db: Session, name: str, calories: float, serving_size: float | None,
                protein: float | None, carbs: float | None, fat: float | None,
                user_id: int) -> Meal:
    """Insert a new meal into the database."""
    meal = Meal(
        name=name,
        calories=calories,
        serving_size=serving_size,
        protein=protein,
        carbs=carbs,
        fat=fat,
        user_id=user_id,
    )
    db.add(meal)
    db.commit()
    db.refresh(meal)
    return meal


def get_meals_by_user(db: Session, user_id: int, meal_date: date | None = None) -> list[Meal]:
    """Get meals belonging to a specific user. Optionally filter by date."""
    query = db.query(Meal).filter(Meal.user_id == user_id)
    if meal_date is not None:
        query = query.filter(cast(Meal.created_at, Date) == meal_date)
    return query.order_by(Meal.created_at.desc()).all()


def get_meal_by_id(db: Session, meal_id: int) -> Meal | None:
    """Get a single meal by its ID. Returns None if not found."""
    return db.query(Meal).filter(Meal.id == meal_id).first()


def update_meal(db: Session, meal: Meal, update_data: dict) -> Meal:
    """Update a meal's fields. Only updates the keys present in update_data."""
    for key, value in update_data.items():
        setattr(meal, key, value)
    db.commit()
    db.refresh(meal)
    return meal


def delete_meal(db: Session, meal: Meal) -> None:
    """Delete a meal from the database."""
    db.delete(meal)
    db.commit()