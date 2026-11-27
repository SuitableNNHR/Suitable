from fastapi import APIRouter, HTTPException, Query
from sqlalchemy import text
from app.database.connection import engine
from app.schemas.shuttle_schedule import ShuttleScheduleResponse

router = APIRouter(
    prefix="/shuttle-schedules",
    tags=["Shuttle Schedules"]
)


@router.get("/", response_model=list[ShuttleScheduleResponse])
def get_shuttle_schedules(
    route_id: int | None = Query(default=None),
    stop_id: int | None = Query(default=None),
    day_of_week: str | None = Query(default=None)
):
    try:
        with engine.connect() as connection:
            query = """
                SELECT
                    ss.schedule_id,
                    ss.stop_id,
                    st.route_id,
                    st.stop_name,
                    ss.arrival_time,
                    ss.departure_time,
                    ss.day_of_week,
                    ss.is_active
                FROM shuttle_schedules ss
                JOIN shuttle_stops st
                    ON ss.stop_id = st.stop_id
                WHERE 1 = 1
            """

            params = {}

            if route_id is not None:
                query += " AND st.route_id = :route_id"
                params["route_id"] = route_id

            if stop_id is not None:
                query += " AND ss.stop_id = :stop_id"
                params["stop_id"] = stop_id

            if day_of_week is not None:
                query += " AND LOWER(ss.day_of_week) = LOWER(:day_of_week)"
                params["day_of_week"] = day_of_week

            query += """
                ORDER BY
                    st.route_id,
                    ss.day_of_week,
                    ss.arrival_time,
                    ss.schedule_id
            """

            result = connection.execute(text(query), params)
            return [dict(row) for row in result.mappings()]

    except Exception as error:
        print(f"Error retrieving shuttle schedules: {error}")
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve shuttle schedules."
        ) from error


@router.get("/{schedule_id}", response_model=ShuttleScheduleResponse)
def get_shuttle_schedule(schedule_id: int):
    try:
        with engine.connect() as connection:
            result = connection.execute(text("""
                SELECT
                    ss.schedule_id,
                    ss.stop_id,
                    st.route_id,
                    st.stop_name,
                    ss.arrival_time,
                    ss.departure_time,
                    ss.day_of_week,
                    ss.is_active
                FROM shuttle_schedules ss
                JOIN shuttle_stops st
                    ON ss.stop_id = st.stop_id
                WHERE ss.schedule_id = :schedule_id
            """), {"schedule_id": schedule_id})

            schedule = result.mappings().first()

            if schedule is None:
                raise HTTPException(
                    status_code=404,
                    detail="Shuttle schedule not found."
                )

            return dict(schedule)

    except HTTPException:
        raise

    except Exception as error:
        print(f"Error retrieving shuttle schedule: {error}")
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve shuttle schedule."
        ) from error
