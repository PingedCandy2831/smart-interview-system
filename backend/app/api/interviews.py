"""Interview session router — create, start, manage interviews."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.auth import get_current_user
from app.core.database import get_db
from app.models.interview import InterviewSession, InterviewStatus
from app.models.message import ConversationMessage
from app.models.user import User
from app.schemas.interview import (
    InterviewCreate,
    InterviewOut,
    MessageOut,
    MessageSend,
    MessageStreamChunk,
)
from app.services.interview_service import end_and_evaluate, start_interview, stream_interview_response

router = APIRouter(prefix="/interviews", tags=["interviews"])


@router.get("", response_model=list[InterviewOut])
async def list_interviews(db: AsyncSession = Depends(get_db)):
    """List all interview sessions."""
    result = await db.execute(select(InterviewSession).order_by(InterviewSession.created_at.desc()))
    return list(result.scalars().all())


@router.get("/{session_id}", response_model=InterviewOut)
async def get_interview(session_id: int, db: AsyncSession = Depends(get_db)):
    """Get a single interview session."""
    session = await db.get(InterviewSession, session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Interview session not found")
    return session


@router.post("", response_model=InterviewOut, status_code=201)
async def create_interview(
    body: InterviewCreate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new interview session."""
    interview = InterviewSession(
        title=body.title,
        description=body.description,
        candidate_id=body.candidate_id,
        interviewer_id=user.id,
        category_ids=",".join(str(c) for c in body.category_ids) if body.category_ids else None,
        difficulty_filter=body.difficulty_filter,
        question_count=body.question_count,
        llm_model=body.llm_model,
        language=body.language,
    )
    db.add(interview)
    await db.commit()
    await db.refresh(interview)
    return interview


@router.post("/{session_id}/start", response_model=str)
async def start_interview_session(session_id: int, db: AsyncSession = Depends(get_db)):
    """Start an interview session and get the first question."""
    interview = await db.get(InterviewSession, session_id)
    if not interview:
        raise HTTPException(status_code=404, detail="Interview session not found")
    if interview.status != InterviewStatus.SCHEDULED:
        raise HTTPException(status_code=400, detail=f"Interview is already {interview.status}")

    first_question = await start_interview(session_id, db)
    return first_question


@router.post("/{session_id}/message", response_model=MessageOut)
async def send_message(
    session_id: int,
    body: MessageSend,
    db: AsyncSession = Depends(get_db),
):
    """Send a candidate message and get AI response (non-streaming)."""
    interview = await db.get(InterviewSession, session_id)
    if not interview:
        raise HTTPException(status_code=404, detail="Interview session not found")

    msg = ConversationMessage(
        session_id=session_id,
        role="candidate",
        content=body.content,
    )
    db.add(msg)
    await db.flush()

    # Get AI response via stream
    response_text = ""
    async for chunk in stream_interview_response(session_id, body.content, db):
        response_text += chunk

    ai_msg = ConversationMessage(
        session_id=session_id,
        role="interviewer",
        content=response_text,
    )
    db.add(ai_msg)
    await db.commit()
    await db.refresh(ai_msg)
    return ai_msg


@router.post("/{session_id}/end", response_model=dict)
async def end_interview(session_id: int, db: AsyncSession = Depends(get_db)):
    """End the interview and generate evaluation."""
    interview = await db.get(InterviewSession, session_id)
    if not interview:
        raise HTTPException(status_code=404, detail="Interview session not found")

    evaluation = await end_and_evaluate(session_id, db)
    return evaluation


@router.get("/{session_id}/messages", response_model=list[MessageOut])
async def get_messages(session_id: int, db: AsyncSession = Depends(get_db)):
    """Get all messages for an interview session."""
    result = await db.execute(
        select(ConversationMessage)
        .where(ConversationMessage.session_id == session_id)
        .order_by(ConversationMessage.created_at)
    )
    return list(result.scalars().all())


@router.post("/{session_id}/stream")
async def stream_response(
    session_id: int,
    body: MessageSend,
    db: AsyncSession = Depends(get_db),
):
    """Stream an AI response via SSE."""
    from sse_starlette.sse import EventSourceResponse

    async def event_generator():
        response_text = ""
        async for chunk in stream_interview_response(session_id, body.content, db):
            response_text += chunk
            yield {"data": MessageStreamChunk(content=chunk).model_dump_json()}

        ai_msg = ConversationMessage(
            session_id=session_id,
            role="interviewer",
            content=response_text,
        )
        db.add(ai_msg)
        await db.commit()

        yield {"data": MessageStreamChunk(content="", done=True).model_dump_json()}

    return EventSourceResponse(event_generator())
