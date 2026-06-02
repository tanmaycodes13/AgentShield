from typing import Any, Dict, Optional
from pydantic import BaseModel, Field

class ExecutionRequest(BaseModel):
    agent_id: str = Field(..., description="ID of the agent initiating the tool request")
    tool_name: str = Field(..., description="Fully qualified name of the tool to run")
    arguments: Dict[str, Any] = Field(default_factory=dict, description="Key-value arguments for tool execution")

class ExecutionResponse(BaseModel):
    decision: str = Field(..., description="Decision: 'allow' or 'deny'")
    reason: str = Field(..., description="Reason for the decision")
    result: Optional[Any] = Field(None, description="The execution output result (if allowed)")
