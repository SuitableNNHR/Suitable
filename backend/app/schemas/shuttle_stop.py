from pydantic import BaseModel

class ShuttleStopResponse(BaseModel):
    stop_id: int
    route_id: int
    stop_name: str
    building_id: int | None = None
    stop_order: int
    latitude: float | None = None
    longitude: float | None = None
