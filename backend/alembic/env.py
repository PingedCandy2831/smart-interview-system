"""Alembic configuration for database migrations."""

from __future__ import annotations

import sys
from logging.config import fileConfig
from pathlib import Path

from alembic import context
from sqlalchemy import engine_from_config, pool

# Add backend root to sys.path so `from app.xxx` works
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.core.config import get_settings  # noqa: E402
from app.core.database import Base  # noqa: E402

# Import all models so Alembic knows about them
from app.models.category import Category  # noqa: F401
from app.models.evaluation import EvaluationReport  # noqa: F401
from app.models.interview import InterviewSession  # noqa: F401
from app.models.message import ConversationMessage  # noqa: F401
from app.models.question import Question  # noqa: F401
from app.models.user import User  # noqa: F401

settings = get_settings()

target_metadata = Base.metadata

# Reuse the config from the alembic.ini (which has sqlalchemy.url already set)
config = context.config

if config.config_file_name is not None:
    fileConfig(config.config_file_name)


def run_migrations_offline() -> None:
    """Run migrations in 'offline' mode."""
    url = config.get_main_option("sqlalchemy.url")
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        transaction_per_migration=False,
    )
    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    """Run migrations in 'online' mode."""
    connectable = engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )
    with connectable.connect() as connection:
        context.configure(connection=connection, target_metadata=target_metadata)
        with context.begin_transaction():
            context.run_migrations()


if context.config:
    if context.is_offline_mode():
        run_migrations_offline()
    else:
        run_migrations_online()
