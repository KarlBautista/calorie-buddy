"""
Analytics schemas — define the shape of data returned by analytics endpoints.

These are READ-ONLY schemas (no Create/Update) because analytics 
are computed from existing meal data, not submitted by the client.
"""

from pydantic import BaseModel
from datetime import date


# ── Daily Trend ──
class DailyCalories(BaseModel):
    """One data point in the calorie trend line chart.
    
    Example: {"date": "2025-06-18", "total_calories": 1850, "meal_count": 4}
    This tells us: on June 18th, you ate 4 meals totaling 1850 calories.
    """
    date: date
    total_calories: float
    meal_count: int


class DailyTrendResponse(BaseModel):
    """Response for the daily trend endpoint.
    
    Contains a list of daily data points.
    The frontend uses this to render a line chart.
    """
    data: list[DailyCalories]
    days: int  # how many days were requested (e.g., 7)


# ── Macro Breakdown ──
class MacroBreakdown(BaseModel):
    """Today's macronutrient distribution.
    
    Shows both raw grams and percentages.
    The frontend uses this to render a donut/pie chart.
    
    How percentages are calculated:
    - Protein: 4 calories per gram
    - Carbs: 4 calories per gram  
    - Fat: 9 calories per gram
    
    Example: 150g protein, 200g carbs, 60g fat
    - Protein calories: 150 * 4 = 600 cal
    - Carbs calories: 200 * 4 = 800 cal
    - Fat calories: 60 * 9 = 540 cal
    - Total: 1940 cal
    - Protein %: 600/1940 = 31%
    - Carbs %: 800/1940 = 41%  
    - Fat %: 540/1940 = 28%
    """
    protein_grams: float
    carbs_grams: float
    fat_grams: float
    protein_pct: float  # percentage of total calories from protein
    carbs_pct: float    # percentage of total calories from carbs
    fat_pct: float      # percentage of total calories from fat
    total_calories: float


# ── Weekly Summary ──
class WeeklySummary(BaseModel):
    """Aggregated stats for the current week (Monday to Sunday).
    
    Gives users a birds-eye view of their week.
    The frontend uses this for summary stat cards.
    """
    total_calories: float
    avg_daily_calories: float
    total_protein: float
    total_carbs: float
    total_fat: float
    total_meals: int
    days_logged: int        # how many days had at least 1 meal
    highest_day_calories: float
    lowest_day_calories: float


# ── Top Meals ──
class TopMeal(BaseModel):
    """A frequently logged meal.
    
    Example: {"name": "Chicken Rice", "count": 5, "avg_calories": 480}
    This means you've logged "Chicken Rice" 5 times, averaging 480 cal each.
    """
    name: str
    count: int
    avg_calories: float


class TopMealsResponse(BaseModel):
    """Response for the top meals endpoint.
    
    Returns the most frequently logged meals in the given time period.
    The frontend uses this for a horizontal bar chart.
    """
    data: list[TopMeal]
    days: int
