from sqlalchemy.orm import Session
from app.models.user import User


def create_user(db: Session, email: str, hashed_password: str, full_name: str | None = None) -> User:
    user = User(email=email, hashed_password=hashed_password, full_name=full_name)
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def get_user_by_email(db: Session, email: str) -> User | None:
    """Find a user in the database by their email address.
    
    Used during login to check if the email exists.
    Returns the User object if found, or None if no user has that email.
    
    .first() returns the first match or None (instead of raising an error).
    """
    return db.query(User).filter(User.email == email).first()