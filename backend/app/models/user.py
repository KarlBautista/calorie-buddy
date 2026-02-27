from sqlalchemy import Column, Integer, String, DateTime, Float, Boolean, func
from sqlalchemy.orm import relationship

from app.core.database import Base


class User(Base):
    """SQLAlchemy model for the users table."""

    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Onboarding / profile fields
    age = Column(Integer, nullable=True)
    gender = Column(String(20), nullable=True)
    height_cm = Column(Float, nullable=True)
    weight_kg = Column(Float, nullable=True)
    activity_level = Column(String(30), nullable=True)
    daily_calorie_goal = Column(Integer, nullable=True)
    onboarding_completed = Column(Boolean, nullable=False, default=False, server_default="false")

    # Relationships
    meals = relationship("Meal", back_populates="user", cascade="all, delete-orphan")
