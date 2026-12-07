from fastapi import APIRouter, HTTPException
from sqlalchemy import text

from app.database.connection import engine
from app.schemas.dining_hall import DiningHallResponse

router = APIRouter(
    prefix="/dining-halls",
    tags=["Dining Halls"],
)


@router.get("/", response_model=list[DiningHallResponse])
def get_dining_halls():
    try:
        with engine.connect() as connection:
            result = connection.execute(
                text("""
                    SELECT
                        dining_hall_id,
                        building_id,
                        name,
                        description,
                        opening_time,
                        closing_time
                    FROM dining_halls
                    ORDER BY name
                """)
            )

            return [
                dict(row)
                for row in result.mappings()
            ]

    except Exception as error:
        print(f"Error retrieving dining halls: {error}")
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve dining halls.",
        ) from error


@router.get("/{dining_hall_id}", response_model=DiningHallResponse)
def get_dining_hall(dining_hall_id: int):
    try:
        with engine.connect() as connection:
            result = connection.execute(
                text("""
                    SELECT
                        dining_hall_id,
                        building_id,
                        name,
                        description,
                        opening_time,
                        closing_time
                    FROM dining_halls
                    WHERE dining_hall_id = :dining_hall_id
                """),
                {"dining_hall_id": dining_hall_id},
            )

            dining_hall = result.mappings().first()

            if dining_hall is None:
                raise HTTPException(
                    status_code=404,
                    detail="Dining hall not found.",
                )

            return dict(dining_hall)

    except HTTPException:
        raise
    except Exception as error:
        print(f"Error retrieving dining hall: {error}")
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve dining hall.",
        ) from error
