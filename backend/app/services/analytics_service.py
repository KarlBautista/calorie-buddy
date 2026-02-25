"""
Analytics service — business logic layer for analytics.

The main logic here is:
1. Filling in missing days with zero values (for the trend chart)
2. Calculating macro percentages from grams
3. Passing through cleaned data to match our schemas
4. CACHING results in Redis to avoid repeat SQL queries

The repository returns raw DB data, the service transforms it 
into the exact shape the frontend (schemas) expects.

── Caching Strategy ──
- Each user gets their own cache keys (prefixed with user_id)
- Results are cached for REDIS_CACHE_TTL seconds (default: 300 = 5 min)
- Cache is invalidated when meals are created/updated/deleted
- We serialize data as JSON strings (Redis stores strings)
"""

import json
from datetime import date, timedelta
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.redis import redis_client
from app.repositories import analytics_repository


def _cache_key(user_id: int, name: str) -> str:
    """Build a cache key like 'analytics:3:daily_trend:7'.
    
    Why prefix with user_id?
    Each user has different meal data, so their analytics
    must be cached separately.
    """
    return f"analytics:{user_id}:{name}"


def _get_cached(key: str) -> dict | list | None:
    """Try to get a cached value from Redis.
    
    Returns the parsed JSON data if found, or None if not cached.
    """
    cached = redis_client.get(key)
    if cached:
        return json.loads(cached)
    return None


def _set_cached(key: str, data: dict | list) -> None:
    """Store data in Redis with TTL expiration.
    
    json.dumps converts Python dict → JSON string (Redis stores strings).
    `ex` sets the expiry in seconds — after that, Redis auto-deletes the key.
    `default=str` handles date objects that aren't JSON serializable.
    """
    redis_client.set(
        key,
        json.dumps(data, default=str),
        ex=settings.REDIS_CACHE_TTL,
    )


def invalidate_user_cache(user_id: int) -> None:
    """Delete ALL cached analytics for a specific user.
    
    Called when meals are created/updated/deleted.
    Uses Redis SCAN to find all keys matching the pattern.
    
    Why not just delete specific keys?
    Because a meal change affects ALL analytics (trend, macros, weekly, top).
    It's simpler and safer to wipe them all.
    
    Why SCAN instead of KEYS?
    KEYS blocks Redis while it searches — bad for production.
    SCAN iterates incrementally without blocking.
    """
    pattern = f"analytics:{user_id}:*"
    cursor = 0
    while True:
        cursor, keys = redis_client.scan(cursor, match=pattern, count=100)
        if keys:
            redis_client.delete(*keys)
        if cursor == 0:
            break


def get_daily_trend(db: Session, user_id: int, days: int = 7) -> dict:
    """Get daily calorie trend, filling in days with no meals as 0.
    
    Caching: Cached per user with the days parameter in the key.
    
    Why fill gaps?
    If the user only ate on Mon and Wed, the DB returns 2 rows.
    But the line chart needs ALL 7 days (Mon=1500, Tue=0, Wed=1800, ...).
    So we fill in the missing days with zeros.
    """
    cache_key = _cache_key(user_id, f"daily_trend:{days}")
    cached = _get_cached(cache_key)
    if cached:
        return cached

    raw_data = analytics_repository.get_daily_calories(db, user_id, days)

    # Convert raw data to a dict keyed by date for fast lookup
    data_by_date = {row["date"]: row for row in raw_data}

    # Build a complete list with all days in the range
    filled_data = []
    for i in range(days):
        day = date.today() - timedelta(days=days - 1 - i)
        if day in data_by_date:
            filled_data.append(data_by_date[day])
        else:
            # No meals on this day → fill with zeros
            filled_data.append({
                "date": day,
                "total_calories": 0,
                "meal_count": 0,
            })

    result = {"data": filled_data, "days": days}
    _set_cached(cache_key, result)
    return result


def get_macro_breakdown(db: Session, user_id: int) -> dict:
    """Get today's macro breakdown with percentages.
    
    Caching: Cached per user, key = "macro_breakdown".
    
    The calorie contribution of each macro:
    - 1g protein = 4 calories
    - 1g carbs = 4 calories
    - 1g fat = 9 calories (fat is energy-dense!)
    """
    cache_key = _cache_key(user_id, "macro_breakdown")
    cached = _get_cached(cache_key)
    if cached:
        return cached

    macros = analytics_repository.get_todays_macros(db, user_id)

    protein_cal = macros["protein"] * 4
    carbs_cal = macros["carbs"] * 4
    fat_cal = macros["fat"] * 9
    total_macro_cal = protein_cal + carbs_cal + fat_cal

    if total_macro_cal == 0:
        # Avoid division by zero when no meals logged
        result = {
            "protein_grams": 0,
            "carbs_grams": 0,
            "fat_grams": 0,
            "protein_pct": 0,
            "carbs_pct": 0,
            "fat_pct": 0,
            "total_calories": 0,
        }
        _set_cached(cache_key, result)
        return result

    result = {
        "protein_grams": macros["protein"],
        "carbs_grams": macros["carbs"],
        "fat_grams": macros["fat"],
        "protein_pct": round((protein_cal / total_macro_cal) * 100, 1),
        "carbs_pct": round((carbs_cal / total_macro_cal) * 100, 1),
        "fat_pct": round((fat_cal / total_macro_cal) * 100, 1),
        "total_calories": macros["calories"],
    }
    _set_cached(cache_key, result)
    return result


def get_weekly_summary(db: Session, user_id: int) -> dict:
    """Get weekly summary stats.
    
    Caching: Cached per user, key = "weekly_summary".
    """
    cache_key = _cache_key(user_id, "weekly_summary")
    cached = _get_cached(cache_key)
    if cached:
        return cached

    result = analytics_repository.get_weekly_stats(db, user_id)
    _set_cached(cache_key, result)
    return result


def get_top_meals(db: Session, user_id: int, days: int = 7) -> dict:
    """Get most frequently logged meals.
    
    Caching: Cached per user with the days parameter in the key.
    """
    cache_key = _cache_key(user_id, f"top_meals:{days}")
    cached = _get_cached(cache_key)
    if cached:
        return cached

    data = analytics_repository.get_top_meals(db, user_id, days)
    result = {"data": data, "days": days}
    _set_cached(cache_key, result)
    return result
