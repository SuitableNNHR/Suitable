from fastapi import APIRouter, HTTPException
from sqlalchemy import text

from app.database.connection import engine
from app.schemas.building import BuildingResponse

router = APIRouter(
    prefix="/buildings",
    tags=["Buildings"],
)


@router.get("/", response_model=list[BuildingResponse])
def get_buildings():
    try:
        with engine.connect() as connection:
            result = connection.execute(
                text("""
                    SELECT
                        building_id,
                        building_name,
                        building_code,
                        address,
                        description,
                        latitude,
                        longitude,
                        created_at
                    FROM buildings
                    ORDER BY building_name
                """)
            )

            return [
                dict(row)
                for row in result.mappings()
            ]

    except Exception as error:
        print(f"Error retrieving buildings: {error}")
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve buildings.",
        ) from error


@router.get("/{building_id}", response_model=BuildingResponse)
def get_building(building_id: int):
    try:
        with engine.connect() as connection:
            result = connection.execute(
                text("""
                    SELECT
                        building_id,
                        building_name,
                        building_code,
                        address,
                        description,
                        latitude,
                        longitude,
                        created_at
                    FROM buildings
                    WHERE building_id = :building_id
                """),
                {"building_id": building_id},
            )

            building = result.mappings().first()

            if building is None:
                raise HTTPException(
                    status_code=404,
                    detail="Building not found.",
                )

            return dict(building)

    except HTTPException:
        raise
    except Exception as error:
        print(f"Error retrieving building: {error}")
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve building.",
        ) from error
