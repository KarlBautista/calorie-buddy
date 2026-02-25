"""
Analytics endpoints — read-only data for dashboard charts and stats.

All endpoints require authentication (get_current_user dependency).
Each endpoint returns data ONLY for the logged-in user.

How the query parameter `days` works:
    GET /analytics/daily-trend?days=7
    
    FastAPI reads `days` from the URL query string.
    The `= 7` means it's optional with a default of 7.
    If the client doesn't send it, days=7 is used automatically.
"""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.analytics import (
    DailyTrendResponse,
    MacroBreakdown,
    WeeklySummary,
    TopMealsResponse,
)
from app.services import analytics_service

router = APIRouter()


@router.get("/daily-trend", response_model=DailyTrendResponse)
def daily_trend(
    days: int = Query(default=7, ge=1, le=90, description="Number of days to look back"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get daily calorie totals for the last N days.
    
    Used by: Line chart on the dashboard.
    
    Query params:
    - days (int, default=7): How many days to include.
      ge=1 means "greater than or equal to 1" (minimum).
      le=90 means "less than or equal to 90" (maximum).
      FastAPI auto-validates this — if someone sends days=0, they get a 422 error.
    """
    return analytics_service.get_daily_trend(db, user_id=current_user.id, days=days)


@router.get("/macro-breakdown", response_model=MacroBreakdown)
def macro_breakdown(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get today's macronutrient breakdown (protein/carbs/fat).
    
    Used by: Donut chart on the dashboard.
    
    Returns both raw grams and percentage of total calories.
    No query params needed — always returns today's data.
    """
    return analytics_service.get_macro_breakdown(db, user_id=current_user.id)


@router.get("/weekly-summary", response_model=WeeklySummary)
def weekly_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get aggregated stats for the current week.
    
    Used by: Summary stat cards on the dashboard.
    
    "Current week" = Monday through today.
    Returns totals, averages, meal count, and highest/lowest days.
    """
    return analytics_service.get_weekly_summary(db, user_id=current_user.id)


@router.get("/top-meals", response_model=TopMealsResponse)
def top_meals(
    days: int = Query(default=7, ge=1, le=90, description="Number of days to look back"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get the most frequently logged meals.
    
    Used by: Horizontal bar chart on the dashboard.
    
    Returns up to 5 meals, sorted by how often they were logged.
    Includes average calories per occurrence.
    """
    return analytics_service.get_top_meals(db, user_id=current_user.id, days=days)
