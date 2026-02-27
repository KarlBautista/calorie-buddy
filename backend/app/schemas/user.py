from pydantic import BaseModel, EmailStr
from typing import Literal


class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str | None = None


class OnboardingUpdate(BaseModel):
    age: int
    gender: Literal["male", "female", "other"]
    height_cm: float
    weight_kg: float
    activity_level: Literal[
        "sedentary", "lightly_active", "moderately_active", "very_active", "extra_active"
    ]
    daily_calorie_goal: int


class ProfileUpdate(BaseModel):
    full_name: str | None = None
    age: int | None = None
    gender: Literal["male", "female", "other"] | None = None
    height_cm: float | None = None
    weight_kg: float | None = None
    activity_level: Literal[
        "sedentary", "lightly_active", "moderately_active", "very_active", "extra_active"
    ] | None = None
    daily_calorie_goal: int | None = None


class UserResponse(BaseModel):
    id: int
    email: str
    full_name: str | None = None
    age: int | None = None
    gender: str | None = None
    height_cm: float | None = None
    weight_kg: float | None = None
    activity_level: str | None = None
    daily_calorie_goal: int | None = None
    onboarding_completed: bool = False

    model_config = {"from_attributes": True}


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    """The response schema for the login endpoint.
    
    This defines what the client receives after a successful login:
    - access_token: The JWT string (e.g., "eyJhbGciOi...")
    - token_type: Always "bearer" — tells the client HOW to send the token
                  (in the Authorization header as "Bearer <token>")
    """
    access_token: str
    token_type: str = "bearer"