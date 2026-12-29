from types import SimpleNamespace

import pytest
from fastapi import HTTPException

from app.core.dependencies import (
    require_citizen,
    require_officer,
)


@pytest.mark.asyncio
async def test_citizen_can_access_citizen_resources():
    user = SimpleNamespace(role="citizen")

    result = await require_citizen(user)

    assert result.role == "citizen"


@pytest.mark.asyncio
async def test_citizen_cannot_access_officer_resources():
    user = SimpleNamespace(role="citizen")

    with pytest.raises(HTTPException) as exc:
        await require_officer(user)

    assert exc.value.status_code == 403


@pytest.mark.asyncio
async def test_officer_can_access_officer_resources():
    user = SimpleNamespace(role="officer")

    result = await require_officer(user)

    assert result.role == "officer"


@pytest.mark.asyncio
async def test_officer_cannot_access_citizen_resources():
    user = SimpleNamespace(role="officer")

    with pytest.raises(HTTPException) as exc:
        await require_citizen(user)

    assert exc.value.status_code == 403


@pytest.mark.asyncio
async def test_unknown_role_is_rejected():
    user = SimpleNamespace(role="unknown")

    with pytest.raises(HTTPException) as exc:
        await require_officer(user)

    assert exc.value.status_code == 403