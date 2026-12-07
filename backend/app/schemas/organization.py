from datetime import datetime

from pydantic import BaseModel

class OrganizationResponse(BaseModel):
    organization_id: int
    name: str
    description: str | None = None
    contact_email: str | None = None
    created_at: datetime
