"""Smart Interview System — FastAPI application entrypoint."""

from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.core.database import Base, async_session_factory


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events."""
    # Startup: create tables if they don't exist
    settings = get_settings()
    print(f"[{settings.HOST}:{settings.PORT}] Starting Smart Interview System...")
    yield
    # Shutdown
    print("Shutting down...")


app = FastAPI(
    title="Smart Interview System",
    description="AI-powered technical interview platform",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
settings = get_settings()
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
from app.api.auth import router as auth_router
from app.api.evaluations import router as eval_router
from app.api.interviews import router as interview_router
from app.api.questions import router as question_router

app.include_router(auth_router)
app.include_router(question_router)
app.include_router(interview_router)
app.include_router(eval_router)


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "ok", "version": "1.0.0"}


# ── Alembic migration helper ──────────────────────────────────────


@app.on_event("startup")
async def create_tables():
    """Create all tables defined in models on startup (dev only)."""
    # In production, use alembic migrations instead
    async with async_session_factory() as session:
        from sqlalchemy import inspect

        inspector = inspect(session.get_bind())
        existing_tables = inspector.get_table_names()
        if not existing_tables:
            # Only create tables if none exist (fresh install)
            from app.core.database import engine
            async with engine.begin() as conn:
                await conn.run_sync(Base.metadata.create_all)
