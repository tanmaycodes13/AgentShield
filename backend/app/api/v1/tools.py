from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.schemas.tool import ToolOut
from backend.app.services.tool_service import tool_service

router = APIRouter()

@router.get("/", response_model=List[ToolOut])
def list_tools(db: Session = Depends(get_db)):
    return tool_service.get_all_tools(db)
