from pydantic import BaseModel
from datetime import datetime


class MealCreate(BaseModel):
    """What the client sends to create a meal."""
    name: str
    calories: float
    serving_size: float | None = None
    protein: float | None = None
    carbs: float | None = None
    fat: float | None = None


class MealUpdate(BaseModel):
    """What the client sends to update a meal. All fields optional."""
    name: str | None = None
    calories: float | None = None
    serving_size: float | None = None
    protein: float | None = None
    carbs: float | None = None
    fat: float | None = None


class MealResponse(BaseModel):
    """What the API returns — includes DB-generated fields."""
    id: int
    name: str
    calories: float
    serving_size: float | None = None
    protein: float | None = None
    carbs: float | None = None
    fat: float | None = None
    user_id: int
    created_at: datetime
    updated_at: datetime | None = None

    model_config = {"from_attributes": True}