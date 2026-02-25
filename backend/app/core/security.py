from passlib.context import CryptContext
from datetime import datetime, timedelta, timezone
from jose import JWTError, jwt
from app.core.config import settings

pwd_context = CryptContext(schemes=['bcrypt'], deprecated="auto")

# ─── You already have this ───
def hash_password(password: str) -> str: 
    return pwd_context.hash(password)

# ─── ADD THESE 3 FUNCTIONS ───

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Compare the password the user typed with the hash stored in DB.
    
    How it works:
    - Takes the plain password ("mypassword123")
    - Hashes it using the same algorithm
    - Compares with the stored hash ("$2b$12$LJ3m4...")
    - Returns True if they match, False if not
    
    You NEVER decrypt the hash — you hash the input and compare hashes.
    """
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(data: dict) -> str:
    """Create a JWT token containing user data + expiration time.
    
    Args:
        data: Dict with user info, e.g. {"sub": "1"} where "sub" is the user's ID
              "sub" stands for "subject" — it's a JWT standard field name
    
    How it works:
    1. Copy the data so we don't modify the original
    2. Calculate when the token should expire (now + 30 minutes)
    3. Add the expiration to the payload
    4. Sign it with SECRET_KEY using HS256 algorithm
    5. Return the token string like "eyJhbGciOi..."
    
    The SECRET_KEY is like a password for your server — anyone with it
    can create valid tokens, so keep it secret!
    """
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    token = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return token


def decode_access_token(token: str) -> dict | None:
    """Decode a JWT token and return the payload, or None if invalid.
    
    This runs on EVERY protected request to verify the user's identity.
    
    How it works:
    1. Takes the token string from the request header
    2. Verifies the signature using SECRET_KEY (was it really created by our server?)
    3. Checks if the token has expired
    4. If everything is valid, returns the payload {"sub": "1", "exp": ...}
    5. If anything is wrong (tampered, expired, malformed), returns None
    """
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        return payload
    except JWTError:
        return None