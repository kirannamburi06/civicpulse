from collections.abc import AsyncIterator
from functools import lru_cache

from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from app.core.config import get_settings


@lru_cache
def get_session_factory() -> async_sessionmaker[AsyncSession] | None:
    """Create the async session factory only when a database URL is configured."""

    database_url = get_settings().database_url
    if not database_url:
        return None

    engine = create_async_engine(database_url, pool_pre_ping=True)
    return async_sessionmaker(engine, expire_on_commit=False)


async def get_db_session() -> AsyncIterator[AsyncSession]:
    """FastAPI dependency for routes that need PostgreSQL."""

    session_factory = get_session_factory()
    if session_factory is None:
        raise RuntimeError(
            "Database is not configured. Set CIVICPULSE_DATABASE_URL in backend/.env."
        )

    async with session_factory() as session:
        yield session
