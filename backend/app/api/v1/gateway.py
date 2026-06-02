from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.schemas.gateway import ExecutionRequest
from backend.app.services.gateway_service import gateway_service, GatewayException

router = APIRouter()

@router.post("/execute")
def execute_tool(request: ExecutionRequest, db: Session = Depends(get_db)):
    try:
        response_data = gateway_service.execute_tool(
            db,
            agent_id=request.agent_id,
            tool_name=request.tool_name,
            arguments=request.arguments
        )
        # Return the mocked tool result directly
        return response_data["result"]
    except GatewayException as e:
        raise HTTPException(
            status_code=e.status_code,
            detail={
                "message": e.detail,
                "decision": e.decision,
                "reason": e.reason
            }
        )
