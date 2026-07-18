"""Pydantic schemas for questions & categories."""

from __future__ import annotations

from datetime import datetime
from pydantic import BaseModel


# ── Category ──────────────────────────────────────────────────────


class CategoryCreate(BaseModel):
    name: str
    description: str | None = None


class CategoryUpdate(BaseModel):
    name: str | None = None
    description: str | None = None


class CategoryOut(BaseModel):
    id: int
    name: str
    description: str | None
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Question ──────────────────────────────────────────────────────


class QuestionCreate(BaseModel):
    content: str
    question_type: str = "open_ended"
    difficulty: str = "medium"
    category_id: int | None = None
    tags: str | None = None
    answer: str | None = None
    options: str | None = None
    correct_answer: str | None = None
    scoring_rubric: str | None = None


class QuestionUpdate(BaseModel):
    content: str | None = None
    question_type: str | None = None
    difficulty: str | None = None
    category_id: int | None = None
    tags: str | None = None
    answer: str | None = None
    options: str | None = None
    correct_answer: str | None = None
    scoring_rubric: str | None = None


class QuestionOut(BaseModel):
    id: int
    content: str
    question_type: str
    difficulty: str
    category_id: int | None
    tags: str | None
    answer: str | None
    options: str | None
    correct_answer: str | None
    scoring_rubric: str | None
    created_by: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class QuestionListFilter(BaseModel):
    category_id: int | None = None
    difficulty: str | None = None
    question_type: str | None = None
    tags: str | None = None
    search: str | None = None
    page: int = 1
    page_size: int = 20
