from datetime import date

from fastapi import APIRouter, Depends, Query, UploadFile, File, HTTPException
from sqlalchemy.orm import Session
from celery.result import AsyncResult

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.core.celery_app import celery_app
from app.models.user import User
from app.schemas.meal import MealCreate, MealUpdate, MealResponse
from app.services import meal_service
from app.tasks.meal_tasks import analyze_food_image_task

import base64

router = APIRouter()


@router.post("/", response_model=MealResponse, status_code=201)
def create_meal(
    meal_data: MealCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Add a new meal for the logged-in user."""
    return meal_service.add_meal(db, meal_data, user_id=current_user.id)


@router.get("/", response_model=list[MealResponse])
def list_meals(
    meal_date: date | None = Query(None, description="Filter meals by date (YYYY-MM-DD). Omit to get all meals."),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get meals for the logged-in user. Pass ?date=YYYY-MM-DD to filter by day."""
    return meal_service.get_user_meals(db, user_id=current_user.id, meal_date=meal_date)


@router.get("/{meal_id}", response_model=MealResponse)
def get_meal(
    meal_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a specific meal by ID."""
    return meal_service.get_meal(db, meal_id, user_id=current_user.id)


@router.put("/{meal_id}", response_model=MealResponse)
def update_meal(
    meal_id: int,
    meal_data: MealUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update a meal."""
    return meal_service.edit_meal(db, meal_id, meal_data, user_id=current_user.id)


@router.delete("/{meal_id}", status_code=204)
def delete_meal(
    meal_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete a meal."""
    meal_service.remove_meal(db, meal_id, user_id=current_user.id)


# ── AI Image Analysis (Celery-backed) ──────────────────────────────────────

@router.post("/analyze", status_code=202)
async def analyze_meal_image(
    file: UploadFile = File(..., description="Food image (JPEG, PNG, WEBP)"),
    current_user: User = Depends(get_current_user),
):
    """
    Upload a food image for AI analysis.
    Returns a task_id immediately — poll GET /meals/analyze/{task_id} for the result.
    """
    allowed_mime = {"image/jpeg", "image/png", "image/webp", "image/gif"}
    if file.content_type not in allowed_mime:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type: {file.content_type}. Use JPEG, PNG, or WEBP."
        )

    raw = await file.read()
    if len(raw) > 10 * 1024 * 1024:  # 10 MB limit
        raise HTTPException(status_code=413, detail="Image too large. Max 10 MB.")

    image_base64 = base64.b64encode(raw).decode("utf-8")

    task = analyze_food_image_task.delay(image_base64, file.content_type)
    return {"task_id": task.id}


@router.get("/analyze/{task_id}")
def poll_analyze_task(
    task_id: str,
    current_user: User = Depends(get_current_user),
):
    """
    Poll the result of an image analysis task.
    Returns:
      - status "PENDING"  → still running
      - status "SUCCESS"  → done, result contains foods list
      - status "FAILURE"  → task failed, error message included
    """
    result = AsyncResult(task_id, app=celery_app)

    if result.state == "PENDING":
        return {"status": "PENDING"}

    if result.state == "SUCCESS":
        # Task returns {"foods": [...]}, unwrap to just the list for the frontend
        task_result = result.result
        foods = task_result.get("foods", []) if isinstance(task_result, dict) else task_result
        return {"status": "SUCCESS", "result": foods}

    if result.state == "FAILURE":
        return {
            "status": "FAILURE",
            "error": str(result.result) if result.result else "Unknown error"
        }

    # STARTED, RETRY, etc.
    return {"status": result.state}