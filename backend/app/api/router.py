from fastapi import APIRouter

from app.api.endpoints import auth, users, meals, analytics

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Auth"])
api_router.include_router(users.router, prefix="/users", tags=["Users"])
api_router.include_router(meals.router, prefix="/meals", tags=["Meals"])
api_router.include_router(analytics.router, prefix="/analytics", tags=["Analytics"])
