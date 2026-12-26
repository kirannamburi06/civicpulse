from fastapi import Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException


def is_auth_route(request: Request) -> bool:
    path = request.url.path

    return (
        path.startswith("/api/v1/auth/")
        or path == "/api/v1/me"
    )


async def validation_error_handler(
    request: Request,
    exc: RequestValidationError,
):
    if not is_auth_route(request):
        from fastapi.exception_handlers import (
            request_validation_exception_handler,
        )

        return await request_validation_exception_handler(
            request, exc
        )

    return JSONResponse(
        status_code=422,
        content={
            "error": {
                "code": "VALIDATION_ERROR",
                "message": "Invalid request data.",
            }
        },
    )


async def http_error_handler(
    request: Request,
    exc: HTTPException,
):
    if not is_auth_route(request):
        from fastapi.exception_handlers import (
            http_exception_handler,
        )

        return await http_exception_handler(request, exc)

    error_codes = {
        400: "BAD_REQUEST",
        401: "UNAUTHORIZED",
        403: "FORBIDDEN",
        404: "NOT_FOUND",
        409: "CONFLICT",
    }

    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": {
                "code": error_codes.get(
                    exc.status_code, "HTTP_ERROR"
                ),
                "message": (
                    str(exc.detail)
                    if exc.status_code < 500
                    else "Internal server error."
                ),
            }
        },
        headers=exc.headers,
    )