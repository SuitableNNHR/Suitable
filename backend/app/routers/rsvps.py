from fastapi import APIRouter, HTTPException
from sqlalchemy import text

from app.database.connection import engine

router = APIRouter(
    prefix="/rsvps",
    tags=["RSVPs"],
)


@router.get("/")
def get_rsvps(
    user_id: int | None = None,
    event_id: int | None = None,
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
                    WHERE (
                        CAST(:user_id AS INTEGER) IS NULL
                        OR user_id = :user_id
                    )
                    AND (
                        CAST(:event_id AS INTEGER) IS NULL
                        OR event_id = :event_id
                    )
                    ORDER BY created_at DESC
                """),
                {
                    "user_id": user_id,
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


@router.get("/{rsvp_id}")
def get_rsvp(rsvp_id: int):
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
                """),
                {"rsvp_id": rsvp_id},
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
