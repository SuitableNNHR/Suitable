from datetime import datetime

from pydantic import BaseModel

class UserProfileResponse(BaseModel):
    user_id: int
    first_name: str
    last_name: str
    email: str
    role: str
    created_at: datetime
