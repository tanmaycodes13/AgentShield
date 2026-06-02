from typing import List, Optional
from sqlalchemy.orm import Session
from backend.app.models.agent import AgentDB
from backend.app.schemas.agent import AgentCreate

class AgentRepository:
    def get_by_id(self, db: Session, agent_id: str) -> Optional[AgentDB]:
        return db.query(AgentDB).filter(AgentDB.id == agent_id).first()

    def get_all(self, db: Session) -> List[AgentDB]:
        return db.query(AgentDB).all()

    def create(self, db: Session, agent: AgentCreate) -> AgentDB:
        db_agent = AgentDB(
            id=agent.id,
            name=agent.name,
            role=agent.role
        )
        db.add(db_agent)
        db.commit()
        db.refresh(db_agent)
        return db_agent

agent_repo = AgentRepository()
