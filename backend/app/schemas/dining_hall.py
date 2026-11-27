from datetime import time

from pydantic import BaseModel

class DiningHallResponse(BaseModel):
    dining_hall_id: int
    building_id: int | None = None
    name: str
    description: str | None = None
    opening_time: time | None = None
    closing_time: time | None = None
