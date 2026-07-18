"""Evaluation and analytics router."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.evaluation import EvaluationReport
from app.models.interview import InterviewSession, InterviewStatus
from app.schemas.evaluation import AnalyticsSummary, EvaluationOut

router = APIRouter(prefix="/evaluations", tags=["evaluations"])


@router.get("", response_model=list[EvaluationOut])
async def list_evaluations(db: AsyncSession = Depends(get_db)):
    """List all evaluation reports."""
    result = await db.execute(select(EvaluationReport).order_by(EvaluationReport.created_at.desc()))
    return list(result.scalars().all())


@router.get("/{report_id}", response_model=EvaluationOut)
async def get_evaluation(report_id: int, db: AsyncSession = Depends(get_db)):
    """Get a single evaluation report."""
    report = await db.get(EvaluationReport, report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Evaluation not found")
    return report


@router.get("/session/{session_id}", response_model=EvaluationOut | None)
async def get_session_evaluation(session_id: int, db: AsyncSession = Depends(get_db)):
    """Get evaluation for a specific interview session."""
    result = await db.execute(
        select(EvaluationReport).where(EvaluationReport.session_id == session_id)
    )
    return result.scalar_one_or_none()


@router.get("/analytics", response_model=AnalyticsSummary)
async def get_analytics(db: AsyncSession = Depends(get_db)):
    """Get analytics summary across all interview sessions."""
    # Total sessions
    total = (await db.execute(select(func.count()).select_from(InterviewSession))).scalar() or 0

    # Completed sessions
    completed = (
        await db.execute(
            select(func.count()).where(InterviewSession.status == InterviewStatus.COMPLETED)
        )
    ).scalar() or 0

    # Average scores
    avg_result = await db.execute(
        select(
            func.avg(EvaluationReport.overall_score),
            func.avg(EvaluationReport.technical_score),
            func.avg(EvaluationReport.communication_score),
        )
    ).one()

    # Category distribution
    cat_result = await db.execute(
        select(
            InterviewSession.category_ids,
            func.count().label("cnt"),
        )
        .where(InterviewSession.category_ids.isnot(None))
        .group_by(InterviewSession.category_ids)
    )

    # Build summary
    return AnalyticsSummary(
        total_sessions=total,
        completed_sessions=completed,
        avg_overall_score=float(avg_result[0] or 0),
        pass_rate=float((completed / total * 100) if total > 0 else 0),
        category_distribution={},
        difficulty_distribution={},
    )
