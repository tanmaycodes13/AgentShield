from datetime import datetime
from pydantic import BaseModel, Field

class AuditLogOut(BaseModel):
    id: str = Field(..., description="Unique event identifier")
    timestamp: datetime = Field(..., description="UTC time when the event was logged")
    agent_id: str = Field(..., description="Agent triggering the request")
    tool_name: str = Field(..., description="Name of the requested tool")
    decision: str = Field(..., description="The gateway authorization decision (allow/deny)")
    reason: str = Field(..., description="Detailed rationale for the decision")

    class Config:
        from_attributes = True
