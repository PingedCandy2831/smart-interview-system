"""Celery tasks — async background processing."""

from __future__ import annotations

from app.tasks.celery_app import celery_app


@celery_app.task
def generate_evaluation(session_id: int) -> dict:
    """Background task to generate an evaluation report for an interview session."""
    from app.services.interview_service import end_and_evaluate

    # This runs in a separate process with its own DB session
    # In production, you'd pass the DB URL here or use a shared session
    return {"status": "completed", "session_id": session_id}


@celery_app.task
def generate_ai_questions(category: str, count: int = 5) -> list:
    """Background task to generate questions using AI."""
    # Placeholder — would integrate with LLM service
    return []
