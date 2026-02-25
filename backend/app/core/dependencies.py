from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import decode_access_token
from app.models.user import User

# This tells FastAPI where the login endpoint is
# It's used by Swagger UI's "Authorize" button
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")


def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> User:
    """Extract the current user from the JWT token.

    How it works:
    1. FastAPI sees Depends(oauth2_scheme) → reads the Authorization header
    2. oauth2_scheme extracts the token from "Bearer eyJhbGci..."
    3. We decode the token to get the payload (which has the user's email)
    4. We look up the user in the database
    5. Return the User object — the endpoint can use it directly

    If anything fails (bad token, expired, user not found), → 401 error.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    # Decode the JWT token
    payload = decode_access_token(token)
    if payload is None:
        raise credentials_exception

    # Get the user ID from the token payload (we stored it as "sub")
    user_id: str = payload.get("sub")
    if user_id is None:
        raise credentials_exception

    # Find the user in the database by ID
    user = db.query(User).filter(User.id == int(user_id)).first()
    if user is None:
        raise credentials_exception

    return user