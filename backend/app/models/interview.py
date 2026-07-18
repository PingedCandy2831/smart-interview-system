"""InterviewSession model — represents a single interview session."""

from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy import DateTime, Enum, ForeignKey, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class InterviewStatus:
    SCHEDULED = "scheduled"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class InterviewSession(Base):
    __tablename__ = "interview_sessions"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    candidate_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id"), nullable=False)
    interviewer_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id"), nullable=False)
    category_ids: Mapped[str | None] = mapped_column(String(500), nullable=True)  # comma-separated
    difficulty_filter: Mapped[str | None] = mapped_column(
        Enum("easy", "medium", "hard", name="difficulty_filter"),
        nullable=True,
    )
    question_count: Mapped[int] = mapped_column(Integer, default=10)
    status: Mapped[str] = mapped_column(
        Enum(
            InterviewStatus.SCHEDULED,
            InterviewStatus.IN_PROGRESS,
            InterviewStatus.COMPLETED,
            InterviewStatus.CANCELLED,
            name="interview_status",
        ),
        default=InterviewStatus.SCHEDULED,
        nullable=False,
    )
    llm_model: Mapped[str | None] = mapped_column(String(100), nullable=True)
    language: Mapped[str] = mapped_column(String(10), default="zh-CN", nullable=False)
    started_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
    )
