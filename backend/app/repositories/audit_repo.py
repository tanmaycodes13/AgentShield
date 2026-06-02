from typing import List, Optional
from sqlalchemy.orm import Session
from backend.app.models.audit import AuditLogDB

class AuditRepository:
    def create(self, db: Session, agent_id: str, tool_name: str, decision: str, reason: str) -> AuditLogDB:
        db_log = AuditLogDB(
            agent_id=agent_id,
            tool_name=tool_name,
            decision=decision,
            reason=reason
        )
        db.add(db_log)
        db.commit()
        db.refresh(db_log)
        return db_log

    def get_by_id(self, db: Session, log_id: str) -> Optional[AuditLogDB]:
        return db.query(AuditLogDB).filter(AuditLogDB.id == log_id).first()

    def get_all(self, db: Session) -> List[AuditLogDB]:
        return db.query(AuditLogDB).order_by(AuditLogDB.timestamp.desc()).all()

audit_repo = AuditRepository()
