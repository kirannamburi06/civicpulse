
from typing import Annotated

from fastapi import APIRouter, Depends, status

from app.core.dependencies import (
    DatabaseSession,
    require_citizen,
)
from app.db.models import User
from app.schemas.auth import ErrorResponse, ProfileUpdate, UserProfile

router = APIRouter(tags=["Profile"])


@router.get(
    "/me",
    response_model=UserProfile,
    status_code=status.HTTP_200_OK,
    responses={
        401: {"model": ErrorResponse},
        403: {"model": ErrorResponse},
    },
)
async def get_profile(
    user: Annotated[User, Depends(require_citizen)],
):
    return UserProfile.model_validate(user)


@router.patch(
    "/me",
    response_model=UserProfile,
    status_code=status.HTTP_200_OK,
    responses={
        401: {"model": ErrorResponse},
        403: {"model": ErrorResponse},
        422: {"model": ErrorResponse},
    },
)
async def update_profile(
    payload: ProfileUpdate,
    user: Annotated[User, Depends(require_citizen)],
    db: DatabaseSession,
):
    user.name = payload.name

    await db.commit()
    await db.refresh(user)

    return UserProfile.model_validate(user)
