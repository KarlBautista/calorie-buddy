from sqlalchemy.orm import Session
from app.models.user import User
from app.schemas.user import OnboardingUpdate


def create_user(db: Session, email: str, hashed_password: str, full_name: str | None = None) -> User:
    user = User(email=email, hashed_password=hashed_password, full_name=full_name)
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def get_user_by_email(db: Session, email: str) -> User | None:
    """Find a user in the database by their email address."""
    return db.query(User).filter(User.email == email).first()


def get_user_by_id(db: Session, user_id: int) -> User | None:
    return db.query(User).filter(User.id == user_id).first()


def update_user_onboarding(db: Session, user: User, data: OnboardingUpdate) -> User:
    """Save onboarding profile data and mark onboarding as completed."""
    user.age = data.age
    user.gender = data.gender
    user.height_cm = data.height_cm
    user.weight_kg = data.weight_kg
    user.activity_level = data.activity_level
    user.daily_calorie_goal = data.daily_calorie_goal
    user.onboarding_completed = True
    db.commit()
    db.refresh(user)
    return user


def update_user_profile(db: Session, user: User, data) -> User:
    """Update mutable profile fields — only overwrites fields that are provided."""
    fields = ["full_name", "age", "gender", "height_cm", "weight_kg", "activity_level", "daily_calorie_goal"]
    for field in fields:
        value = getattr(data, field, None)
        if value is not None:
            setattr(user, field, value)
    db.commit()
    db.refresh(user)
    return user