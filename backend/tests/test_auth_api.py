from datetime import datetime, timedelta, timezone

import jwt
import pytest
from fastapi.testclient import TestClient

from app.core.config import get_settings
from app.db.session import get_db_session
from app.main import app


async def fake_db_session():
    yield None


@pytest.fixture
def client(monkeypatch):
    monkeypatch.setattr(
        get_settings(),
        "jwt_secret",
        "synthetic-test-secret-not-for-production-12345",
    )

    app.dependency_overrides[get_db_session] = fake_db_session

    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.pop(get_db_session, None)


def test_invalid_registration(client):
    response = client.post(
        "/api/v1/auth/register",
        json={
            "name": "",
            "email": "invalid-email",
            "password": "123",
        },
    )

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"


def test_invalid_login_payload(client):
    response = client.post(
        "/api/v1/auth/login",
        json={},
    )

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"


def test_profile_without_token(client):
    response = client.get("/api/v1/me")

    assert response.status_code == 401
    assert response.json()["error"]["code"] == "UNAUTHORIZED"


def test_profile_with_invalid_token(client):
    response = client.get(
        "/api/v1/me",
        headers={"Authorization": "Bearer invalid-token"},
    )

    assert response.status_code == 401
    assert response.json()["error"]["code"] == "UNAUTHORIZED"


def test_profile_with_expired_token(client):
    now = datetime.now(timezone.utc)

    token = jwt.encode(
        {
            "sub": "usr_test",
            "iat": now - timedelta(hours=1),
            "exp": now - timedelta(minutes=1),
        },
        get_settings().jwt_secret,
        algorithm="HS256",
    )

    response = client.get(
        "/api/v1/me",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 401


def test_profile_update_without_token(client):
    response = client.patch(
        "/api/v1/me",
        json={"name": "Test Citizen"},
    )

    assert response.status_code == 401


def test_validation_does_not_expose_password(client):
    password = "SyntheticPassword123!"

    response = client.post(
        "/api/v1/auth/register",
        json={
            "name": "",
            "email": "invalid-email",
            "password": password,
        },
    )

    assert response.status_code == 422
    assert password not in response.text