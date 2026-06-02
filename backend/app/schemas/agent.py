from pydantic import BaseModel, Field

class AgentBase(BaseModel):
    id: str = Field(..., description="Unique identifier for the agent, e.g. review-agent")
    name: str = Field(..., description="Human readable name of the agent")
    role: str = Field(..., description="Security role of the agent, e.g. readonly, admin")

class AgentCreate(AgentBase):
    pass

class AgentOut(AgentBase):
    class Config:
        from_attributes = True
