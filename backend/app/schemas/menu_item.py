from datetime import date

from pydantic import BaseModel

class MenuItemResponse(BaseModel):
    menu_item_id: int
    dining_hall_id: int
    item_name: str
    description: str | None = None
    price: float | None = None
    category: str | None = None
    is_available: bool
    menu_date: date | None = None
