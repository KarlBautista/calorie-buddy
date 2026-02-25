from sqlalchemy.orm import Session
from app.core.security import hash_password, verify_password, create_access_token
from app.repositories.user_repository import create_user, get_user_by_email
from app.schemas.user import UserCreate


def register_user(db: Session, user_data: UserCreate):
    hashed_pw = hash_password(user_data.password)    # hash the password
    user = create_user(db, email=user_data.email, hashed_password=hashed_pw, full_name=user_data.full_name)
    return user



def login_user(db: Session, email: str, password: str) -> dict | None:
    """Authenticate a user and return a JWT token.
    
    This is the "brain" of login — 3 steps:
    
    Step 1: Find user by email
            → If email doesn't exist → return None (login failed)
    
    Step 2: Verify the password
            → If password doesn't match the hash → return None (login failed)
            We use the same error for both cases so attackers can't tell
            if the email exists or not (security best practice).
    
    Step 3: Create JWT token
            → Put the user's ID in "sub" (subject field)
            → str(user.id) because JWT payloads should be strings
            → Return the token dict that matches our Token schema
    """
    # Step 1: Find user
    user = get_user_by_email(db, email)
    if not user:
        return None
    
    # Step 2: Verify password
    if not verify_password(password, user.hashed_password):
        return None
    
    # Step 3: Create token
    access_token = create_access_token(data={"sub": str(user.id)})
    return {"access_token": access_token, "token_type": "bearer"}