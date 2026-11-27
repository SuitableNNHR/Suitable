from datetime import datetime

from pydantic import BaseModel

class BuildingResponse(BaseModel):
    building_id: int
    building_name: str
    building_code: str | None = None
    address: str | None = None
    description: str | None = None
    latitude: float | None = None
    longitude: float | None = None
    created_at: datetime
