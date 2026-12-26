from datetime import datetime, timedelta, timezone

import jwt
from jwt.exceptions import InvalidTokenError
from pwdlib import PasswordHash

from app.core.config import get_settings

password_hasher = PasswordHash.recommended()
ALGORITHM = "HS256"


def hash_password(password: str) -> str:
    return password_hasher.hash(password)


def verify_password(
    password: str,
    hashed_password: str,
) -> bool:
    return password_hasher.verify(
        password,
        hashed_password,
    )


def get_jwt_secret() -> str:
    secret = get_settings().jwt_secret

    if not secret or len(secret) < 32:
        raise RuntimeError(
            "A secure JWT secret must be configured."
        )

    return secret


def create_access_token(user_id: str) -> str:
    settings = get_settings()

    now = datetime.now(timezone.utc)

    expiry = now + timedelta(
        minutes=settings.jwt_expiry_minutes
    )

    payload = {
        "sub": user_id,
        "iat": now,
        "exp": expiry,
    }

    return jwt.encode(
        payload,
        get_jwt_secret(),
        algorithm=ALGORITHM,
    )


def decode_access_token(token: str) -> str | None:
    try:
        payload = jwt.decode(
            token,
            get_jwt_secret(),
            algorithms=[ALGORITHM],
            options={
                "require": ["sub", "iat", "exp"]
            },
        )

        user_id = payload.get("sub")

        if not isinstance(user_id, str) or not user_id:
            return None

        return user_id

    except InvalidTokenError:
        return None