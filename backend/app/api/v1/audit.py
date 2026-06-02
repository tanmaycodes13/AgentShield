from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.schemas.audit import AuditLogOut
from backend.app.services.audit_service import audit_service

router = APIRouter()

@router.get("/", response_model=List[AuditLogOut])
def list_audit_logs(db: Session = Depends(get_db)):
    return audit_service.get_all_audit_entries(db)

@router.get("/{log_id}", response_model=AuditLogOut)
def get_audit_log(log_id: str, db: Session = Depends(get_db)):
    log_entry = audit_service.get_audit_entry(db, log_id)
    if not log_entry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Audit log with ID '{log_id}' not found."
        )
    return log_entry
