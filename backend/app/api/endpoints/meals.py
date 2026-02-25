from datetime import date

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.meal import MealCreate, MealUpdate, MealResponse
from app.services import meal_service

router = APIRouter()


@router.post("/", response_model=MealResponse, status_code=201)
def create_meal(
    meal_data: MealCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Add a new meal for the logged-in user."""
    return meal_service.add_meal(db, meal_data, user_id=current_user.id)


@router.get("/", response_model=list[MealResponse])
def list_meals(
    meal_date: date | None = Query(None, description="Filter meals by date (YYYY-MM-DD). Omit to get all meals."),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get meals for the logged-in user. Pass ?date=YYYY-MM-DD to filter by day."""
    return meal_service.get_user_meals(db, user_id=current_user.id, meal_date=meal_date)


@router.get("/{meal_id}", response_model=MealResponse)
def get_meal(
    meal_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a specific meal by ID."""
    return meal_service.get_meal(db, meal_id, user_id=current_user.id)


@router.put("/{meal_id}", response_model=MealResponse)
def update_meal(
    meal_id: int,
    meal_data: MealUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update a meal."""
    return meal_service.edit_meal(db, meal_id, meal_data, user_id=current_user.id)


@router.delete("/{meal_id}", status_code=204)
def delete_meal(
    meal_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete a meal."""
    meal_service.remove_meal(db, meal_id, user_id=current_user.id)