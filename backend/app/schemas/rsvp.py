
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field, field_validator

class RSVPCreate(BaseModel):
    event_id: int = Field(gt=0)

class RSVPResponse(BaseModel):
    rsvp_id: int
    user_id: int
    event_id: int
    status: Literal["going", "interested"]
    created_at: datetime

    @field_validator("status", mode="before")
    @classmethod
    def normalize_status(cls, value):
        if isinstance(value, str):
            return value.strip().lower()
        return value

class RSVPCancelResponse(BaseModel):
    message: str
    rsvp_id: int
    user_id: int
