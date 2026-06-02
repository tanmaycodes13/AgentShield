import json
from typing import Dict, Any, Optional
from sqlalchemy.orm import Session
from backend.app.services.policy_engine import policy_engine
from backend.app.services.audit_service import audit_service
from backend.app.services.tool_service import tool_service

class GatewayException(Exception):
    def __init__(self, status_code: int, detail: str, decision: str, reason: str):
        self.status_code = status_code
        self.detail = detail
        self.decision = decision
        self.reason = reason

class GatewayService:
    def execute_tool(
        self, db: Session, agent_id: str, tool_name: str, arguments: Dict[str, Any]
    ) -> Dict[str, Any]:
        # 1. Evaluate policy (which also checks agent existence)
        auth_result = policy_engine.authorize(db, agent_id, tool_name)
        
        # 2. Check tool existence if authorization passes
        tool = None
        if auth_result.allowed:
            tool = tool_service.get_tool_by_name(db, tool_name)
            if not tool:
                # Even if authorized by role, if tool is missing from the registry, deny
                decision = "deny"
                reason = "tool_not_found"
                audit_service.create_audit_entry(db, agent_id, tool_name, decision, reason)
                raise GatewayException(
                    status_code=404,
                    detail=f"Tool '{tool_name}' not found in registry.",
                    decision=decision,
                    reason=reason
                )
        
        # 3. Create Audit Log for allowed/denied requests
        decision = "allow" if auth_result.allowed else "deny"
        reason = auth_result.reason
        audit_service.create_audit_entry(db, agent_id, tool_name, decision, reason)
        
        # 4. Handle Denial (raise 403)
        if not auth_result.allowed:
            raise GatewayException(
                status_code=403,
                detail=f"Access denied: {reason}",
                decision=decision,
                reason=reason
            )
            
        # 5. Handle Allowed: Mock tool execution & return response
        try:
            mock_data = json.loads(tool.mock_response) if isinstance(tool.mock_response, str) else tool.mock_response
        except Exception:
            mock_data = tool.mock_response
            
        return {
            "decision": "allow",
            "reason": "authorized",
            "result": mock_data
        }

gateway_service = GatewayService()
