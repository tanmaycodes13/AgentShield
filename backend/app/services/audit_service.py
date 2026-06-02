from typing import List, Optional
from sqlalchemy.orm import Session
from backend.app.models.audit import AuditLogDB
from backend.app.repositories.audit_repo import audit_repo

class AuditService:
    def create_audit_entry(self, db: Session, agent_id: str, tool_name: str, decision: str, reason: str) -> AuditLogDB:
        return audit_repo.create(db, agent_id, tool_name, decision, reason)

    def get_audit_entry(self, db: Session, log_id: str) -> Optional[AuditLogDB]:
        return audit_repo.get_by_id(db, log_id)

    def get_all_audit_entries(self, db: Session) -> List[AuditLogDB]:
        return audit_repo.get_all(db)

audit_service = AuditService()
