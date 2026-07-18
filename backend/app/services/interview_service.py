"""AI Interview engine — orchestrates the interview flow."""

from __future__ import annotations

import json
from typing import AsyncIterator

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.interview import InterviewSession, InterviewStatus
from app.models.message import ConversationMessage
from app.models.question import Question
from app.services.llm_service import (
    build_interviewer_prompt,
    build_evaluation_prompt,
    evaluate_interview,
    get_completion,
    get_stream_completion,
)


async def start_interview(session_id: int, db: AsyncSession) -> str:
    """Start an interview session — get the first question from the AI."""
    interview = await db.get(InterviewSession, session_id)
    if not interview:
        return "Interview not found"

    interview.status = InterviewStatus.IN_PROGRESS
    interview.started_at = _utc_now()
    await db.commit()

    # Collect questions for this session
    questions = await _select_questions(interview, db)
    question_contents = "\n".join(f"{q.id}: {q.content}" for q in questions)

    messages = build_interviewer_prompt(
        question_count=interview.question_count,
        categories=_fetch_categories(interview),
        difficulty=interview.difficulty_filter or "medium",
        language=interview.language,
    )
    messages.append({"role": "user", "content": f"Start the interview. Questions to use:\n{question_contents}"})

    first_question = await get_completion(messages)
    return first_question


async def stream_interview_response(
    session_id: int,
    candidate_message: str,
    db: AsyncSession,
    model: str | None = None,
) -> AsyncIterator[str]:
    """Stream an AI interviewer response via SSE."""
    interview = await db.get(InterviewSession, session_id)
    if not interview:
        yield "Interview not found"
        return

    # Save candidate message
    candidate_msg = ConversationMessage(
        session_id=session_id,
        role="candidate",
        content=candidate_message,
    )
    db.add(candidate_msg)
    await db.flush()

    # Get conversation history
    result = await db.execute(
        select(ConversationMessage).where(
            ConversationMessage.session_id == session_id
        ).order_by(ConversationMessage.created_at)
    )
    history = result.scalars().all()

    # Build messages
    system_msg = {
        "role": "system",
        "content": interview.title,
    }
    chat_history = []
    for msg in history:
        role = msg.role
        if role == "candidate":
            role = "user"
        elif role == "interviewer":
            role = "assistant"
        chat_history.append({"role": role, "content": msg.content})

    messages = build_interviewer_prompt(
        question_count=interview.question_count,
        categories=_fetch_categories(interview),
        difficulty=interview.difficulty_filter or "medium",
        previous_messages=[system_msg, *chat_history],
        language=interview.language,
    )

    async for chunk in get_stream_completion(messages, model=model):
        yield chunk


async def end_and_evaluate(session_id: int, db: AsyncSession, model: str | None = None) -> dict:
    """End the interview and generate an evaluation report."""
    interview = await db.get(InterviewSession, session_id)
    if not interview:
        return {}

    interview.status = InterviewStatus.COMPLETED
    interview.completed_at = _utc_now()
    await db.flush()

    # Gather conversation
    result = await db.execute(
        select(ConversationMessage).where(
            ConversationMessage.session_id == session_id
        ).order_by(ConversationMessage.created_at)
    )
    history = result.scalars().all()
    messages = []
    for msg in history:
        role = msg.role
        if role == "candidate":
            role = "user"
        elif role == "interviewer":
            role = "assistant"
        messages.append({"role": role, "content": msg.content})

    # Evaluate
    evaluation = await evaluate_interview(messages, model=model, language=interview.language)

    # Save evaluation
    from app.models.evaluation import EvaluationReport

    report = EvaluationReport(
        session_id=session_id,
        overall_score=float(evaluation.get("overall_score", 0)),
        technical_score=float(evaluation.get("technical_score", 0)),
        communication_score=float(evaluation.get("communication_score", 0)),
        problem_solving_score=float(evaluation.get("problem_solving_score", 0)),
        recommendation=str(evaluation.get("recommendation", "no_recommendation")),
        summary=str(evaluation.get("summary")),
        strengths=str(evaluation.get("strengths")),
        weaknesses=str(evaluation.get("weaknesses")),
        suggestions=str(evaluation.get("suggestions")),
        detailed_feedback=evaluation.get("detailed_feedback"),
    )
    db.add(report)
    await db.commit()

    return evaluation


async def _select_questions(interview: InterviewSession, db: AsyncSession) -> list[Question]:
    """Select questions based on interview filters."""
    stmt = select(Question).order_by(Question.id)
    filters = []

    if interview.category_ids:
        cat_ids = [int(x) for x in interview.category_ids.split(",")]
        filters.append(Question.category_id.in_(cat_ids))

    if interview.difficulty_filter:
        filters.append(Question.difficulty == interview.difficulty_filter)

    if filters:
        stmt = stmt.where(*filters)

    result = await db.execute(stmt.limit(interview.question_count))
    return list(result.scalars().all())


def _fetch_categories(interview: InterviewSession) -> str:
    """Convert category_ids string to readable text."""
    if not interview.category_ids:
        return "technical programming"
    return interview.category_ids.replace(",", ", ")


def _utc_now():
    """Return current UTC datetime."""
    from datetime import datetime, timezone

    return datetime.now(timezone.utc)
