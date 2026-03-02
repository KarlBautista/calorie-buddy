"""
Celery background tasks for meal-related operations.

Why Celery here?
- Gemini image analysis takes 2-5 seconds
- We don't want to block the HTTP request for that long
- Instead: client uploads image → gets task_id immediately → polls for result

Flow:
  POST /meals/analyze → { task_id: "abc123" }
  GET  /meals/analyze/abc123 → { status: "PENDING" }
  GET  /meals/analyze/abc123 → { status: "SUCCESS", result: [...foods] }
"""

import json
import base64
import logging

import google.generativeai as genai
from google.api_core import retry as api_retry

from app.core.celery_app import celery_app
from app.core.config import settings

logger = logging.getLogger(__name__)

GEMINI_MODELS = ["gemini-2.0-flash", "gemini-2.0-flash-lite"]

PROMPT = """Analyze this food image. Identify the food item(s) and estimate the nutritional information per 100g serving.

Return ONLY a valid JSON array (no markdown fences, no explanation) with this structure:
[
  {
    "name": "Food name",
    "calories": <number, kcal per 100g>,
    "protein": <number, grams per 100g>,
    "carbs": <number, grams per 100g>,
    "fat": <number, grams per 100g>,
    "estimated_weight_grams": <number, estimated total weight visible in the image>
  }
]

Rules:
- If multiple distinct food items are visible, include each as a separate object.
- Use common food names (e.g. "White Rice" not "Oryza sativa").
- Be as accurate as possible with nutritional values — use standard USDA-like data.
- Estimate the total visible portion weight in grams for estimated_weight_grams.
- Round all numbers to integers.
- Return ONLY the JSON array, nothing else."""


@celery_app.task(bind=True, max_retries=1, default_retry_delay=10)
def analyze_food_image_task(self, image_base64: str, mime_type: str) -> dict:
    """
    Run Gemini image analysis in background.

    Args:
        image_base64: Base64-encoded image data (no data:... prefix)
        mime_type: MIME type string (e.g. "image/jpeg", "image/png")

    Returns:
        dict with key "foods" containing list of food items with nutrition info
    """
    if not settings.GEMINI_API_KEY:
        raise ValueError("GEMINI_API_KEY is not configured in backend .env")

    genai.configure(api_key=settings.GEMINI_API_KEY)

    image_part = {
        "inline_data": {
            "data": image_base64,
            "mime_type": mime_type,
        }
    }

    last_error: Exception | None = None

    for model_name in GEMINI_MODELS:
        try:
            model = genai.GenerativeModel(model_name)
            # Disable Google SDK's built-in retry to prevent hidden retry storms
            # (the SDK retries 429s ~5 times internally by default)
            response = model.generate_content(
                [PROMPT, image_part],
                request_options={"retry": api_retry.Retry(maximum=0)},
            )
            text = response.text

            # Strip any markdown fences Gemini might add
            cleaned = text.strip()
            if cleaned.startswith("```"):
                cleaned = cleaned.split("\n", 1)[1]  # remove ```json line
            if cleaned.endswith("```"):
                cleaned = cleaned.rsplit("```", 1)[0]  # remove trailing ```
            cleaned = cleaned.strip()

            foods_raw: list = json.loads(cleaned)

            # Sanitize and normalize
            foods = [
                {
                    "name": str(f.get("name") or "Unknown Food"),
                    "calories": round(float(f.get("calories") or 0)),
                    "protein": round(float(f.get("protein") or 0)),
                    "carbs": round(float(f.get("carbs") or 0)),
                    "fat": round(float(f.get("fat") or 0)),
                    "estimated_weight_grams": round(float(f.get("estimated_weight_grams") or 100)),
                }
                for f in foods_raw
            ]

            logger.info("Gemini (%s) analysis succeeded: %d food(s) detected", model_name, len(foods))
            return {"foods": foods}

        except Exception as exc:
            msg = str(exc)
            logger.warning("Gemini (%s) error: %s", model_name, msg[:200])
            # Quota / rate-limit → try next model (do NOT retry the whole task)
            if "429" in msg or "quota" in msg.lower() or "resource" in msg.lower():
                last_error = exc
                continue
            # Unexpected error → retry task once
            raise self.retry(exc=exc)

    # All models returned quota errors — fail immediately, don't keep retrying
    # (quota won't reset in a few seconds, retrying just wastes API calls)
    raise RuntimeError(
        "Gemini API quota exceeded for all models. "
        "Please wait for your quota to reset or check your billing at https://ai.google.dev/gemini-api/docs/rate-limits"
    )
