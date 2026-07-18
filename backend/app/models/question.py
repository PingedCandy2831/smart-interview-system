"""Question model — stores interview questions with metadata."""

from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy import DateTime, Enum, Float, ForeignKey, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class Difficulty:
    EASY = "easy"
    MEDIUM = "medium"
    HARD = "hard"


class QuestionType:
    MULTIPLE_CHOICE = "multiple_choice"
    OPEN_ENDED = "open_ended"
    CODING = "coding"
    BEHAVIORAL = "behavioral"


class Question(Base):
    __tablename__ = "questions"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    question_type: Mapped[str] = mapped_column(
        Enum(QuestionType.MULTIPLE_CHOICE, QuestionType.OPEN_ENDED, QuestionType.CODING, QuestionType.BEHAVIORAL, name="question_type"),
        default=QuestionType.OPEN_ENDED,
        nullable=False,
    )
    difficulty: Mapped[str] = mapped_column(
        Enum(Difficulty.EASY, Difficulty.MEDIUM, Difficulty.HARD, name="difficulty"),
        default=Difficulty.MEDIUM,
        nullable=False,
    )
    category_id: Mapped[int | None] = mapped_column(Integer, ForeignKey("categories.id"), nullable=True)
    tags: Mapped[str | None] = mapped_column(String(500), nullable=True)  # comma-separated
    answer: Mapped[str | None] = mapped_column(Text, nullable=True)
    options: Mapped[str | None] = mapped_column(String(1000), nullable=True)  # JSON for MCQ
    correct_answer: Mapped[str | None] = mapped_column(String(500), nullable=True)
    scoring_rubric: Mapped[str | None] = mapped_column(Text, nullable=True)  # JSON evaluation criteria
    created_by: Mapped[int] = mapped_column(Integer, ForeignKey("users.id"), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
    )
