from datetime import time

from pydantic import BaseModel

class ShuttleScheduleResponse(BaseModel):
    schedule_id: int
    stop_id: int
    route_id: int
    stop_name: str
    arrival_time: time
    departure_time: time
    day_of_week: str
    is_active: bool
