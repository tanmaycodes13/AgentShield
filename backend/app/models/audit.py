import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime
from backend.app.core.database import Base

def generate_uuid():
    return str(uuid.uuid4())

def get_utc_now():
    return datetime.now(timezone.utc)

class AuditLogDB(Base):
    __tablename__ = "audit_logs"

    id = Column(String, primary_key=True, default=generate_uuid)
    timestamp = Column(DateTime, default=get_utc_now)
    agent_id = Column(String, nullable=False, index=True)
    tool_name = Column(String, nullable=False)
    decision = Column(String, nullable=False)  # 'allow' or 'deny'
    reason = Column(String, nullable=False)
