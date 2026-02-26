from celery import Celery
from app.core.config import settings

celery_app = Celery(
    "calorie_buddy",
    broker=settings.CELERY_BROKER_URL,        # Redis db 2 — message broker
    backend=settings.CELERY_RESULT_BACKEND,   # Redis db 3 — task results
    include=["app.tasks.meal_tasks"],
)

celery_app.conf.update(
    task_serializer="json",
    result_serializer="json",
    accept_content=["json"],
    timezone="UTC",
    enable_utc=True,
    result_expires=3600,  # task results expire after 1 hour
)