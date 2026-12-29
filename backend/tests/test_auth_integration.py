import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import (
    async_sessionmaker,
    create_async_engine,
)

from app.core.config import get_settings
from app.db.models import Base
from app.db.session import get_db_session
from app.main import app


@pytest_asyncio.fixture
async def client(monkeypatch):
    engine = create_async_engine(
        "sqlite+aiosqlite:///:memory:"
    )

    session_factory = async_sessionmaker(
        engine, expire_on_commit=False
    )

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async def override_db():
        async with session_factory() as session:
            yield session

    monkeypatch.setattr(
        get_settings(),
        "jwt_secret",
        "integration-test-secret-not-for-production-12345",
    )

    app.dependency_overrides[get_db_session] = override_db

    try:
        async with AsyncClient(
            transport=ASGITransport(app=app),
            base_url="http://test",
        ) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.pop(get_db_session, None)
        await engine.dispose()


async def register_user(
    client,
    email="citizen@example.com",
    name="Test Citizen",
):
    return await client.post(
        "/api/v1/auth/register",
        json={
            "name": name,
            "email": email,
            "password": "CitizenTest123!",
        },
    )


def auth_headers(response):
    token = response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.mark.asyncio
async def test_registration(client):
    response = await register_user(client)

    assert response.status_code == 201
    data = response.json()

    assert data["user"]["name"] == "Test Citizen"
    assert data["user"]["role"] == "citizen"
    assert data["access_token"]
    assert data["token_type"] == "bearer"
    assert "password" not in data["user"]
    assert "password_hash" not in data["user"]


@pytest.mark.asyncio
async def test_login(client):
    registered = await register_user(client)
    assert registered.status_code == 201

    response = await client.post(
        "/api/v1/auth/login",
        json={
            "email": "citizen@example.com",
            "password": "CitizenTest123!",
        },
    )

    assert response.status_code == 200
    assert response.json()["access_token"]
    assert (
        response.json()["user"]["id"]
        == registered.json()["user"]["id"]
    )


@pytest.mark.asyncio
async def test_duplicate_registration(client):
    first = await register_user(client)
    assert first.status_code == 201

    response = await register_user(client)

    assert response.status_code == 409
    assert response.json()["error"]["code"] == (
        "EMAIL_ALREADY_EXISTS"
    )


@pytest.mark.asyncio
async def test_wrong_password(client):
    registered = await register_user(client)
    assert registered.status_code == 201

    response = await client.post(
        "/api/v1/auth/login",
        json={
            "email": "citizen@example.com",
            "password": "WrongPassword123!",
        },
    )

    assert response.status_code == 401
    assert response.json()["error"]["code"] == (
        "INVALID_CREDENTIALS"
    )


@pytest.mark.asyncio
async def test_get_profile(client):
    registered = await register_user(client)
    assert registered.status_code == 201

    response = await client.get(
        "/api/v1/me",
        headers=auth_headers(registered),
    )

    assert response.status_code == 200
    assert response.json()["email"] == "citizen@example.com"
    assert response.json()["role"] == "citizen"


@pytest.mark.asyncio
async def test_update_profile(client):
    registered = await register_user(client)
    assert registered.status_code == 201

    headers = auth_headers(registered)

    response = await client.patch(
        "/api/v1/me",
        headers=headers,
        json={"name": "Updated Citizen"},
    )

    assert response.status_code == 200
    assert response.json()["name"] == "Updated Citizen"

    profile = await client.get(
        "/api/v1/me",
        headers=headers,
    )

    assert profile.status_code == 200
    assert profile.json()["name"] == "Updated Citizen"


@pytest.mark.asyncio
async def test_profile_ownership(client):
    first = await register_user(
        client,
        email="first@example.com",
        name="First Citizen",
    )

    second = await register_user(
        client,
        email="second@example.com",
        name="Second Citizen",
    )

    assert first.status_code == 201
    assert second.status_code == 201

    first_headers = auth_headers(first)
    second_headers = auth_headers(second)

    updated = await client.patch(
        "/api/v1/me",
        headers=first_headers,
        json={"name": "Updated First Citizen"},
    )

    assert updated.status_code == 200

    second_profile = await client.get(
        "/api/v1/me",
        headers=second_headers,
    )

    assert second_profile.status_code == 200
    assert second_profile.json()["name"] == "Second Citizen"
    assert second_profile.json()["email"] == "second@example.com"
    assert updated.json()["id"] != second_profile.json()["id"]


@pytest.mark.asyncio
async def test_unauthorized_profile_access(client):
    response = await client.get("/api/v1/me")

    assert response.status_code == 401
    assert response.json()["error"]["code"] == "UNAUTHORIZED"


@pytest.mark.asyncio
async def test_role_escalation_rejected(client):
    registered = await register_user(client)
    assert registered.status_code == 201

    headers = auth_headers(registered)

    response = await client.patch(
        "/api/v1/me",
        headers=headers,
        json={
            "name": "Test Citizen",
            "role": "officer",
        },
    )

    assert response.status_code == 422

    profile = await client.get(
        "/api/v1/me",
        headers=headers,
    )

    assert profile.status_code == 200
    assert profile.json()["role"] == "citizen"

@pytest.mark.asyncio
@pytest.mark.parametrize("name", [" ", " \t  "])
async def test_registration_rejects_whitespace_only_name(client, name):
    response = await register_user(client, name=name)

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"


@pytest.mark.asyncio
async def test_registration_strips_name_whitespace(client):
    response = await register_user(client, name="  Test Citizen  ")

    assert response.status_code == 201
    assert response.json()["user"]["name"] == "Test Citizen"


@pytest.mark.asyncio
@pytest.mark.parametrize("name", [" ", " \t  "])
async def test_profile_update_rejects_whitespace_only_name(client, name):
    registered = await register_user(client)
    assert registered.status_code == 201
    headers = auth_headers(registered)

    response = await client.patch(
        "/api/v1/me",
        headers=headers,
        json={"name": name},
    )

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"

    profile = await client.get("/api/v1/me", headers=headers)
    assert profile.status_code == 200
    assert profile.json()["name"] == "Test Citizen"


@pytest.mark.asyncio
async def test_profile_update_strips_name_whitespace(client):
    registered = await register_user(client)
    assert registered.status_code == 201
    headers = auth_headers(registered)

    response = await client.patch(
        "/api/v1/me",
        headers=headers,
        json={"name": "  Updated Citizen  "},
    )

    assert response.status_code == 200
    assert response.json()["name"] == "Updated Citizen"

    profile = await client.get("/api/v1/me", headers=headers)
    assert profile.status_code == 200
    assert profile.json()["name"] == "Updated Citizen"
