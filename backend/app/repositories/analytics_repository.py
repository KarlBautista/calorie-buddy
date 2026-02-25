"""
Analytics repository — raw database queries for analytics data.

Uses SQLAlchemy's func module for SQL aggregation functions like:
- func.sum()   → SUM(column)
- func.count() → COUNT(*)
- func.avg()   → AVG(column)
- func.date()  → extracts date from datetime (DATE(created_at))

These are READ-ONLY queries — they don't modify data.
"""

from datetime import date, timedelta
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.meal import Meal


def get_daily_calories(db: Session, user_id: int, days: int) -> list[dict]:
    """Get total calories and meal count per day for the last N days.
    
    SQL equivalent:
        SELECT DATE(created_at) as date, 
               SUM(calories) as total_calories,
               COUNT(*) as meal_count
        FROM meals
        WHERE user_id = :user_id 
          AND created_at >= :start_date
        GROUP BY DATE(created_at)
        ORDER BY DATE(created_at)
    
    Returns a list of dicts like:
        [{"date": date(2025, 6, 18), "total_calories": 1850.0, "meal_count": 4}, ...]
    """
    start_date = date.today() - timedelta(days=days - 1)

    results = (
        db.query(
            func.date(Meal.created_at).label("date"),
            func.sum(Meal.calories).label("total_calories"),
            func.count(Meal.id).label("meal_count"),
        )
        .filter(Meal.user_id == user_id)
        .filter(func.date(Meal.created_at) >= start_date)
        .group_by(func.date(Meal.created_at))
        .order_by(func.date(Meal.created_at))
        .all()
    )

    return [
        {
            "date": row.date,
            "total_calories": row.total_calories or 0,
            "meal_count": row.meal_count,
        }
        for row in results
    ]


def get_todays_macros(db: Session, user_id: int) -> dict:
    """Get total protein, carbs, fat, and calories for today.
    
    SQL equivalent:
        SELECT COALESCE(SUM(protein), 0) as protein,
               COALESCE(SUM(carbs), 0) as carbs,
               COALESCE(SUM(fat), 0) as fat,
               COALESCE(SUM(calories), 0) as calories
        FROM meals
        WHERE user_id = :user_id 
          AND DATE(created_at) = CURRENT_DATE
    
    COALESCE(value, 0) → if the SUM is NULL (no meals), return 0 instead.
    """
    today = date.today()

    result = (
        db.query(
            func.coalesce(func.sum(Meal.protein), 0).label("protein"),
            func.coalesce(func.sum(Meal.carbs), 0).label("carbs"),
            func.coalesce(func.sum(Meal.fat), 0).label("fat"),
            func.coalesce(func.sum(Meal.calories), 0).label("calories"),
        )
        .filter(Meal.user_id == user_id)
        .filter(func.date(Meal.created_at) == today)
        .first()
    )

    return {
        "protein": float(result.protein),
        "carbs": float(result.carbs),
        "fat": float(result.fat),
        "calories": float(result.calories),
    }


def get_weekly_stats(db: Session, user_id: int) -> dict:
    """Get aggregated stats for the current week (Monday to today).
    
    Calculates:
    - Total & average calories
    - Total macros
    - Total meals logged
    - How many distinct days had meals
    - Highest & lowest calorie days
    """
    # Find this week's Monday
    today = date.today()
    monday = today - timedelta(days=today.weekday())

    # Get per-day totals for this week
    daily_totals = (
        db.query(
            func.date(Meal.created_at).label("day"),
            func.sum(Meal.calories).label("cals"),
            func.coalesce(func.sum(Meal.protein), 0).label("protein"),
            func.coalesce(func.sum(Meal.carbs), 0).label("carbs"),
            func.coalesce(func.sum(Meal.fat), 0).label("fat"),
            func.count(Meal.id).label("meals"),
        )
        .filter(Meal.user_id == user_id)
        .filter(func.date(Meal.created_at) >= monday)
        .filter(func.date(Meal.created_at) <= today)
        .group_by(func.date(Meal.created_at))
        .all()
    )

    if not daily_totals:
        return {
            "total_calories": 0,
            "avg_daily_calories": 0,
            "total_protein": 0,
            "total_carbs": 0,
            "total_fat": 0,
            "total_meals": 0,
            "days_logged": 0,
            "highest_day_calories": 0,
            "lowest_day_calories": 0,
        }

    total_cals = sum(d.cals for d in daily_totals)
    day_cals = [d.cals for d in daily_totals]

    return {
        "total_calories": float(total_cals),
        "avg_daily_calories": round(float(total_cals) / len(daily_totals), 1),
        "total_protein": float(sum(d.protein for d in daily_totals)),
        "total_carbs": float(sum(d.carbs for d in daily_totals)),
        "total_fat": float(sum(d.fat for d in daily_totals)),
        "total_meals": sum(d.meals for d in daily_totals),
        "days_logged": len(daily_totals),
        "highest_day_calories": float(max(day_cals)),
        "lowest_day_calories": float(min(day_cals)),
    }


def get_top_meals(db: Session, user_id: int, days: int, limit: int = 5) -> list[dict]:
    """Get the most frequently logged meals in the last N days.
    
    SQL equivalent:
        SELECT name, 
               COUNT(*) as count,
               AVG(calories) as avg_calories
        FROM meals
        WHERE user_id = :user_id 
          AND created_at >= :start_date
        GROUP BY name
        ORDER BY COUNT(*) DESC
        LIMIT :limit
    
    Groups meals by name (case-insensitive would need func.lower).
    """
    start_date = date.today() - timedelta(days=days - 1)

    results = (
        db.query(
            Meal.name,
            func.count(Meal.id).label("count"),
            func.avg(Meal.calories).label("avg_calories"),
        )
        .filter(Meal.user_id == user_id)
        .filter(func.date(Meal.created_at) >= start_date)
        .group_by(Meal.name)
        .order_by(func.count(Meal.id).desc())
        .limit(limit)
        .all()
    )

    return [
        {
            "name": row.name,
            "count": row.count,
            "avg_calories": round(float(row.avg_calories), 1),
        }
        for row in results
    ]
