"""Question bank router — CRUD operations for questions and categories."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.category import Category
from app.models.question import Question
from app.schemas.question import (
    CategoryCreate,
    CategoryOut,
    CategoryUpdate,
    QuestionCreate,
    QuestionListFilter,
    QuestionOut,
    QuestionUpdate,
)

router = APIRouter(prefix="/questions", tags=["questions"])


# ── Categories ────────────────────────────────────────────────────


@router.get("/categories", response_model=list[CategoryOut])
async def list_categories(db: AsyncSession = Depends(get_db)):
    """List all question categories."""
    result = await db.execute(select(Category).order_by(Category.name))
    return list(result.scalars().all())


@router.post("/categories", response_model=CategoryOut, status_code=201)
async def create_category(body: CategoryCreate, db: AsyncSession = Depends(get_db)):
    """Create a new question category."""
    existing = await db.execute(select(Category).where(Category.name == body.name))
    if existing.first():
        raise HTTPException(status_code=400, detail="Category already exists")

    cat = Category(name=body.name, description=body.description)
    db.add(cat)
    await db.commit()
    await db.refresh(cat)
    return cat


@router.put("/categories/{category_id}", response_model=CategoryOut)
async def update_category(category_id: int, body: CategoryUpdate, db: AsyncSession = Depends(get_db)):
    """Update a category."""
    cat = await db.get(Category, category_id)
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")

    if body.name:
        cat.name = body.name
    if body.description is not None:
        cat.description = body.description
    await db.commit()
    await db.refresh(cat)
    return cat


@router.delete("/categories/{category_id}", status_code=204)
async def delete_category(category_id: int, db: AsyncSession = Depends(get_db)):
    """Delete a category."""
    cat = await db.get(Category, category_id)
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    await db.delete(cat)
    await db.commit()


# ── Questions ─────────────────────────────────────────────────────


@router.get("", response_model=list[QuestionOut])
async def list_questions(
    body: QuestionListFilter = Depends(),
    db: AsyncSession = Depends(get_db),
):
    """List questions with filtering and pagination."""
    stmt = select(Question).order_by(Question.created_at.desc())

    if body.category_id:
        stmt = stmt.where(Question.category_id == body.category_id)
    if body.difficulty:
        stmt = stmt.where(Question.difficulty == body.difficulty)
    if body.question_type:
        stmt = stmt.where(Question.question_type == body.question_type)
    if body.tags:
        stmt = stmt.where(Question.tags.ilike(f"%{body.tags}%"))
    if body.search:
        stmt = stmt.where(Question.content.ilike(f"%{body.search}%"))

    # Count total for pagination
    count_stmt = select(func.count()).select_from(stmt.subquery())
    total = (await db.execute(count_stmt)).scalar()

    # Paginate
    offset = (body.page - 1) * body.page_size
    stmt = stmt.offset(offset).limit(body.page_size)
    result = await db.execute(stmt)
    questions = list(result.scalars().all())

    # Attach category names
    for q in questions:
        if q.category_id:
            cat_result = await db.get(Category, q.category_id)
            q._category_name = cat_result.name if cat_result else None  # noqa: SLF001

    return questions


@router.get("/{question_id}", response_model=QuestionOut)
async def get_question(question_id: int, db: AsyncSession = Depends(get_db)):
    """Get a single question by ID."""
    q = await db.get(Question, question_id)
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")
    return q


@router.post("", response_model=QuestionOut, status_code=201)
async def create_question(body: QuestionCreate, db: AsyncSession = Depends(get_db)):
    """Create a new question."""
    q = Question(
        content=body.content,
        question_type=body.question_type,
        difficulty=body.difficulty,
        category_id=body.category_id,
        tags=body.tags,
        answer=body.answer,
        options=body.options,
        correct_answer=body.correct_answer,
        scoring_rubric=body.scoring_rubric,
        created_by=1,  # TODO: get from auth context
    )
    db.add(q)
    await db.commit()
    await db.refresh(q)
    return q


@router.put("/{question_id}", response_model=QuestionOut)
async def update_question(question_id: int, body: QuestionUpdate, db: AsyncSession = Depends(get_db)):
    """Update a question."""
    q = await db.get(Question, question_id)
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")

    update_data = body.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(q, key, value)

    await db.commit()
    await db.refresh(q)
    return q


@router.delete("/{question_id}", status_code=204)
async def delete_question(question_id: int, db: AsyncSession = Depends(get_db)):
    """Delete a question."""
    q = await db.get(Question, question_id)
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")
    await db.delete(q)
    await db.commit()


@router.post("/generate", response_model=list[QuestionOut])
async def generate_questions(body: QuestionCreate, db: AsyncSession = Depends(get_db)):
    """Generate questions using AI (placeholder — integrates with LLM later)."""
    # For now, return a placeholder
    # In production, this would call the LLM service to generate questions
    return []
