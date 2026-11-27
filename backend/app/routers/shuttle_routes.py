from fastapi import APIRouter, HTTPException
from sqlalchemy import text
from app.database.connection import engine
from app.schemas.shuttle_route import ShuttleRouteResponse

router = APIRouter(
    prefix="/shuttle-routes",
    tags=["Shuttle Routes"]
)


@router.get("/", response_model=list[ShuttleRouteResponse])
def get_shuttle_routes():
    try:
        with engine.connect() as connection:
            result = connection.execute(text("""
                SELECT
                    route_id,
                    route_name,
                    description,
                    start_location,
                    end_location,
                    is_active,
                    created_at
                FROM shuttle_routes
                ORDER BY route_name
            """))

            return [dict(row) for row in result.mappings()]

    except Exception as error:
        print(f"Error retrieving shuttle routes: {error}")
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve shuttle routes."
        ) from error


@router.get("/{route_id}", response_model=ShuttleRouteResponse)
def get_shuttle_route(route_id: int):
    try:
        with engine.connect() as connection:
            result = connection.execute(text("""
                SELECT
                    route_id,
                    route_name,
                    description,
                    start_location,
                    end_location,
                    is_active,
                    created_at
                FROM shuttle_routes
                WHERE route_id = :route_id
            """), {"route_id": route_id})

            route = result.mappings().first()

            if route is None:
                raise HTTPException(
                    status_code=404,
                    detail="Shuttle route not found."
                )

            return dict(route)

    except HTTPException:
        raise

    except Exception as error:
        print(f"Error retrieving shuttle route: {error}")
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve shuttle route."
        ) from error
