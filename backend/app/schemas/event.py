from datetime import date, time, datetime

from pydantic import BaseModel

class EventResponse(BaseModel):
    event_id: int
    organization_id: int
    event_name: str
    description: str | None = None
    event_date: date
    event_time: time
    location: str | None = None
    created_at: datetime
