from pydantic import BaseModel, EmailStr

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str | None = None




class UserResponse(BaseModel):
    id: int
    email: str
    full_name: str | None = None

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