from typing import NamedTuple
from sqlalchemy.orm import Session
from backend.app.repositories.agent_repo import agent_repo
from backend.app.core.config import settings

class AuthorizationResult(NamedTuple):
    allowed: bool
    reason: str

class PolicyEngine:
    def authorize(self, db: Session, agent_id: str, tool_name: str) -> AuthorizationResult:
        # 1. Lookup agent
        agent = agent_repo.get_by_id(db, agent_id)
        if not agent:
            return AuthorizationResult(allowed=False, reason="agent_not_found")
        
        # 2. Check if agent's role is defined in policies
        role = agent.role
        allowed_tools = settings.policies.get(role, [])
        
        # 3. Check if tool is allowed for this role
        if tool_name in allowed_tools:
            return AuthorizationResult(allowed=True, reason="authorized")
        
        return AuthorizationResult(allowed=False, reason="role_not_authorized")

policy_engine = PolicyEngine()
