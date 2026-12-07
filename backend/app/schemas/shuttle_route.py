from datetime import datetime

from pydantic import BaseModel

class ShuttleRouteResponse(BaseModel):
    route_id: int
    route_name: str
    description: str | None = None
    start_location: str | None = None
    end_location: str | None = None
    is_active: bool
    created_at: datetime
