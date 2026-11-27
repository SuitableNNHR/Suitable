from fastapi import APIRouter, HTTPException, Query
from sqlalchemy import text
from app.database.connection import engine
from app.schemas.shuttle_stop import ShuttleStopResponse

router = APIRouter(
    prefix="/shuttle-stops",
    tags=["Shuttle Stops"]
)


@router.get("/", response_model=list[ShuttleStopResponse])
def get_shuttle_stops(route_id: int | None = Query(default=None)):
    try:
        with engine.connect() as connection:
            query = """
                SELECT
                    stop_id,
                    route_id,
                    stop_name,
                    building_id,
                    stop_order,
                    latitude,
                    longitude
                FROM shuttle_stops
            """

            params = {}

            if route_id is not None:
                query += " WHERE route_id = :route_id"
                params["route_id"] = route_id

            query += " ORDER BY route_id, stop_order"

            result = connection.execute(text(query), params)

            return [dict(row) for row in result.mappings()]

    except Exception as error:
        print(f"Error retrieving shuttle stops: {error}")
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve shuttle stops."
        ) from error


@router.get("/{stop_id}", response_model=ShuttleStopResponse)
def get_shuttle_stop(stop_id: int):
    try:
        with engine.connect() as connection:
            result = connection.execute(text("""
                SELECT
                    stop_id,
                    route_id,
                    stop_name,
                    building_id,
                    stop_order,
                    latitude,
                    longitude
                FROM shuttle_stops
                WHERE stop_id = :stop_id
            """), {"stop_id": stop_id})

            stop = result.mappings().first()

            if stop is None:
                raise HTTPException(
                    status_code=404,
                    detail="Shuttle stop not found."
                )

            return dict(stop)

    except HTTPException:
        raise

    except Exception as error:
        print(f"Error retrieving shuttle stop: {error}")
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve shuttle stop."
        ) from error
