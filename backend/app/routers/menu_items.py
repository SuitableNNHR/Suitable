
from datetime import date

from fastapi import APIRouter, HTTPException, Query
from sqlalchemy import text

from app.database.connection import engine
from app.schemas.menu_item import MenuItemResponse

router = APIRouter(
    prefix="/menu-items",
    tags=["Menu Items"]
)


@router.get("/", response_model=list[MenuItemResponse])
def get_menu_items(
    dining_hall_id: int | None = Query(default=None),
    menu_date: date | None = Query(default=None),
    category: str | None = Query(default=None),
    is_available: bool | None = Query(default=None)
):
    try:
        query = """
            SELECT
                menu_item_id,
                dining_hall_id,
                item_name,
                description,
                price,
                category,
                is_available,
                menu_date
            FROM menu_items
            WHERE 1 = 1
        """

        params = {}

        if dining_hall_id is not None:
            query += " AND dining_hall_id = :dining_hall_id"
            params["dining_hall_id"] = dining_hall_id

        if menu_date is not None:
            query += " AND menu_date = :menu_date"
            params["menu_date"] = menu_date

        if category is not None:
            query += " AND LOWER(category) = LOWER(:category)"
            params["category"] = category

        if is_available is not None:
            query += " AND is_available = :is_available"
            params["is_available"] = is_available

        query += """
            ORDER BY dining_hall_id, category, item_name
        """

        with engine.connect() as connection:
            result = connection.execute(text(query), params)
            return [dict(row) for row in result.mappings()]

    except Exception as error:
        print(f"Error retrieving menu items: {error}")
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve menu items."
        ) from error


@router.get("/{menu_item_id}", response_model=MenuItemResponse)
def get_menu_item(menu_item_id: int):
    try:
        with engine.connect() as connection:
            result = connection.execute(
                text("""
                    SELECT
                        menu_item_id,
                        dining_hall_id,
                        item_name,
                        description,
                        price,
                        category,
                        is_available,
                        menu_date
                    FROM menu_items
                    WHERE menu_item_id = :menu_item_id
                """),
                {"menu_item_id": menu_item_id}
            )

            item = result.mappings().first()

            if item is None:
                raise HTTPException(
                    status_code=404,
                    detail="Menu item not found."
                )

            return dict(item)

    except HTTPException:
        raise

    except Exception as error:
        print(f"Error retrieving menu item: {error}")
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve menu item."
        ) from error
