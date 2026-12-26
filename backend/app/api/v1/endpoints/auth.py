from typing import Annotated

from fastapi import APIRouter, Depends, status
from fastapi.responses import JSONResponse
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession
from starlette.concurrency import run_in_threadpool

from app.core.security import (
    create_access_token,
    hash_password,
    verify_password,
)
from app.db.models import User
from app.db.session import get_db_session
from app.schemas.auth import (
    AuthResponse,
    ErrorResponse,
    LoginRequest,
    RegisterRequest,
    UserSummary,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])

DatabaseSession = Annotated[
    AsyncSession, Depends(get_db_session)
]

DUMMY_PASSWORD_HASH = hash_password(
    "dummy-password-not-for-login"
)


def duplicate_email_response():
    return JSONResponse(
        status_code=status.HTTP_409_CONFLICT,
        content={
            "error": {
                "code": "EMAIL_ALREADY_EXISTS",
                "message": "Email is already registered.",
            }
        },
    )


def invalid_credentials_response():
    return JSONResponse(
        status_code=status.HTTP_401_UNAUTHORIZED,
        content={
            "error": {
                "code": "INVALID_CREDENTIALS",
                "message": "Invalid email or password.",
            }
        },
        headers={"WWW-Authenticate": "Bearer"},
    )


@router.post(
    "/register",
    response_model=AuthResponse,
    status_code=status.HTTP_201_CREATED,
    responses={
        409: {"model": ErrorResponse},
        422: {"model": ErrorResponse},
    },
)
async def register(
    payload: RegisterRequest,
    db: DatabaseSession,
):
    email = str(payload.email).lower()

    result = await db.execute(
        select(User).where(User.email == email)
    )

    existing_user = result.scalar_one_or_none()

    if existing_user is not None:
        return duplicate_email_response()

    password_hash = await run_in_threadpool(
        hash_password, payload.password
    )

    user = User(
        name=payload.name,
        email=email,
        password_hash=password_hash,
        role="citizen",
    )

    db.add(user)

    try:
        await db.flush()

        access_token = create_access_token(user.id)

        response = AuthResponse(
            user=UserSummary.model_validate(user),
            access_token=access_token,
        )

        await db.commit()

    except IntegrityError:
        await db.rollback()

        result = await db.execute(
            select(User).where(User.email == email)
        )

        if result.scalar_one_or_none() is not None:
            return duplicate_email_response()

        raise

    return response


@router.post(
    "/login",
    response_model=AuthResponse,
    status_code=status.HTTP_200_OK,
    responses={
        401: {"model": ErrorResponse},
        422: {"model": ErrorResponse},
    },
)
async def login(
    payload: LoginRequest,
    db: DatabaseSession,
):
    email = str(payload.email).lower()

    result = await db.execute(
        select(User).where(User.email == email)
    )

    user = result.scalar_one_or_none()

    stored_hash = (
        user.password_hash
        if user is not None
        else DUMMY_PASSWORD_HASH
    )

    password_valid = await run_in_threadpool(
        verify_password,
        payload.password,
        stored_hash,
    )

    if (
        user is None
        or not password_valid
        or user.role != "citizen"
    ):
        return invalid_credentials_response()

    access_token = create_access_token(user.id)

    return AuthResponse(
        user=UserSummary.model_validate(user),
        access_token=access_token,
    )