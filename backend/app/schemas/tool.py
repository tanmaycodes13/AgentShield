from typing import Optional, Any
import json
from pydantic import BaseModel, Field, field_validator

class ToolBase(BaseModel):
    name: str = Field(..., description="The fully qualified tool name, e.g. github.list_prs")
    description: Optional[str] = Field(None, description="Description of the tool capability")
    mock_response: Any = Field(..., description="Mock JSON response payload")

class ToolOut(ToolBase):
    @field_validator("mock_response", mode="before")
    @classmethod
    def parse_mock_response(cls, v):
        if isinstance(v, str):
            try:
                return json.loads(v)
            except json.JSONDecodeError:
                return v
        return v

    class Config:
        from_attributes = True
