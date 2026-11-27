from datetime import datetime

from pydantic import BaseModel, Field

class MembershipCreate(BaseModel):
    organization_id: int = Field(gt=0)

class MembershipResponse(BaseModel):
    membership_id: int
    user_id: int
    organization_id: int
    position: str
    joined_at: datetime

class MembershipLeaveResponse(BaseModel):
    message: str
    membership_id: int
    user_id: int
