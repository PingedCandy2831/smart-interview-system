"""Pydantic schemas for interview sessions & messages."""

from __future__ import annotations

from datetime import datetime
from pydantic import BaseModel


class InterviewCreate(BaseModel):
    title: str
    description: str | None = None
    candidate_id: int
    category_ids: list[int] | None = None
    difficulty_filter: str | None = None
    question_count: int = 10
    llm_model: str | None = None
    language: str = "zh-CN"


class InterviewOut(BaseModel):
    id: int
    title: str
    description: str | None
    candidate_id: int
    interviewer_id: int
    category_ids: str | None
    difficulty_filter: str | None
    question_count: int
    status: str
    llm_model: str | None
    language: str
    started_at: datetime | None
    completed_at: datetime | None
    created_at: datetime

    model_config = {"from_attributes": True}


class MessageOut(BaseModel):
    id: int
    session_id: int
    role: str
    content: str
    question_id: int | None
    score: float | None
    feedback: str | None
    created_at: datetime

    model_config = {"from_attributes": True}


class MessageSend(BaseModel):
    content: str


class MessageStreamChunk(BaseModel):
    content: str
    done: bool = False
    score: float | None = None
    feedback: str | None = None
