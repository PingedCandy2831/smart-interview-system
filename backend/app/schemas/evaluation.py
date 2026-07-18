"""Pydantic schemas for evaluations & analytics."""

from __future__ import annotations

from datetime import datetime
from pydantic import BaseModel


class EvaluationCreate(BaseModel):
    session_id: int


class EvaluationOut(BaseModel):
    id: int
    session_id: int
    overall_score: float
    technical_score: float
    communication_score: float
    problem_solving_score: float
    recommendation: str
    summary: str | None
    strengths: str | None
    weaknesses: str | None
    suggestions: str | None
    detailed_feedback: dict | None
    created_at: datetime

    model_config = {"from_attributes": True}


class AnalyticsSummary(BaseModel):
    total_sessions: int
    completed_sessions: int
    avg_overall_score: float
    pass_rate: float
    category_distribution: dict[str, int]
    difficulty_distribution: dict[str, int]
