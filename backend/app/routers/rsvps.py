from fastapi import APIRouter, HTTPException, Depends, status
from sqlalchemy import text

from app.schemas.rsvp import (
    RSVPCreate,
    RSVPResponse,
    RSVPCancelResponse,
)

from app.security.auth import (
    get_current_user,
    AuthenticatedUser,
)

from app.services.rsvp_service import (
    create_rsvp,
    cancel_rsvp,
    UserNotFoundError,
    EventNotFoundError,
    DuplicateRSVPError,
    RSVPNotFoundError,
    RSVPForbiddenError,
)

from app.database.connection import engine

router = APIRouter(
    prefix="/rsvps",
    tags=["RSVPs"],
)

@router.get("/", response_model=list[RSVPResponse])
def get_rsvps(
    event_id: int | None = None,
    user: AuthenticatedUser = Depends(get_current_user),
):
    try:
        with engine.connect() as connection:
            result = connection.execute(
                text("""
                    SELECT
                        rsvp_id,
                        user_id,
                        event_id,
                        status,
                        created_at
                    FROM rsvps
                    WHERE user_id = :user_id
                    AND (
                        CAST(:event_id AS INTEGER) IS NULL
                        OR event_id = :event_id
                    )
                    ORDER BY created_at DESC
                """),
                {
                    "user_id": user.user_id,
                    "event_id": event_id,
                },
            )

            return [
                dict(row)
                for row in result.mappings()
            ]

    except Exception as error:
        print(f"Error retrieving RSVPs: {error}")
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve RSVPs.",
        ) from error

@router.get("/{rsvp_id}", response_model=RSVPResponse)
def get_rsvp(
    rsvp_id: int,
    user: AuthenticatedUser = Depends(get_current_user),
):
    try:
        with engine.connect() as connection:
            result = connection.execute(
                text("""
                    SELECT
                        rsvp_id,
                        user_id,
                        event_id,
                        status,
                        created_at
                    FROM rsvps
                    WHERE rsvp_id = :rsvp_id
                      AND user_id = :user_id
                """),
                {
                    "rsvp_id": rsvp_id,
                    "user_id": user.user_id,
                },
            )

            rsvp = result.mappings().first()

            if rsvp is None:
                raise HTTPException(
                    status_code=404,
                    detail="RSVP not found.",
                )

            return dict(rsvp)

    except HTTPException:
        raise

    except Exception as error:
        print(f"Error retrieving RSVP: {error}")
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve RSVP.",
        ) from error

@router.post(
    "/",
    response_model=RSVPResponse,
    status_code=201
)
def post_rsvp(
    request: RSVPCreate,
    user: AuthenticatedUser = Depends(get_current_user)
):
    try:
        return create_rsvp(
            user_id=user.user_id,
            event_id=request.event_id
        )

    except UserNotFoundError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        ) from error

    except EventNotFoundError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        ) from error

    except DuplicateRSVPError as error:
        raise HTTPException(
            status_code=409,
            detail=str(error)
        ) from error

@router.delete(
    "/{rsvp_id}",
    response_model=RSVPCancelResponse
)
def delete_rsvp(
    rsvp_id: int,
    user: AuthenticatedUser = Depends(get_current_user)
):
    try:
        return cancel_rsvp(
            user_id=user.user_id,
            rsvp_id=rsvp_id
        )

    except RSVPNotFoundError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        ) from error

    except RSVPForbiddenError as error:
        raise HTTPException(
            status_code=403,
            detail=str(error)
        ) from error
