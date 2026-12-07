from fastapi import APIRouter, HTTPException, Query
from sqlalchemy import text

from app.schemas.event import EventResponse
from app.database.connection import engine

router = APIRouter(prefix="/events", tags=["Events"])

@router.get("/", response_model=list[EventResponse])
def get_events(
    organization_id: int | None = None,
    event_date: str | None = None,
):
    query = """
        SELECT
            event_id,
            organization_id,
            event_name,
            description,
            event_date,
            event_time,
            location,
            created_at
        FROM events
        WHERE (
            CAST(:organization_id AS INTEGER) IS NULL
            OR organization_id = :organization_id
        )
        AND (
            CAST(:event_date AS DATE) IS NULL
            OR event_date = CAST(:event_date AS DATE)
        )
        ORDER BY event_date, event_time
    """

    try:
        with engine.connect() as connection:
            result = connection.execute(
                text(query),
                {
                    "organization_id": organization_id,
                    "event_date": event_date,
                },
            )

            return [
                dict(row)
                for row in result.mappings()
            ]

    except Exception as error:
        print(f"Error retrieving events: {error}")
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve events.",
        ) from error

@router.get("/{event_id}", response_model=EventResponse)
def get_event(event_id: int):
    try:
        with engine.connect() as connection:
            result = connection.execute(
                text("""
                    SELECT
                        event_id,
                        organization_id,
                        event_name,
                        description,
                        event_date,
                        event_time,
                        location,
                        created_at
                    FROM events
                    WHERE event_id = :event_id
                """),
                {"event_id": event_id},
            )

            event = result.mappings().first()

            if event is None:
                raise HTTPException(
                    status_code=404,
                    detail="Event not found.",
                )

            return dict(event)

    except HTTPException:
        raise
    except Exception as error:
        print(f"Error retrieving event: {error}")
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve event.",
        ) from error
