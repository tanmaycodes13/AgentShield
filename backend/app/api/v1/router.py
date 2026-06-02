from fastapi import APIRouter
from backend.app.api.v1 import agents, tools, audit, gateway

api_router = APIRouter()
api_router.include_router(agents.router, prefix="/agents", tags=["Agents"])
api_router.include_router(tools.router, prefix="/tools", tags=["Tools"])
api_router.include_router(audit.router, prefix="/audit", tags=["Audit Service"])
api_router.include_router(gateway.router, prefix="/gateway", tags=["Execution Gateway"])
