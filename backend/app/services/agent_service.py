from typing import List, Optional
from sqlalchemy.orm import Session
from backend.app.models.agent import AgentDB
from backend.app.repositories.agent_repo import agent_repo
from backend.app.schemas.agent import AgentCreate

class AgentService:
    def get_agent(self, db: Session, agent_id: str) -> Optional[AgentDB]:
        return agent_repo.get_by_id(db, agent_id)

    def get_all_agents(self, db: Session) -> List[AgentDB]:
        return agent_repo.get_all(db)

    def create_agent(self, db: Session, agent_data: AgentCreate) -> AgentDB:
        # Check if agent already exists
        existing = agent_repo.get_by_id(db, agent_data.id)
        if existing:
            raise ValueError(f"Agent with ID '{agent_data.id}' already exists.")
        return agent_repo.create(db, agent_data)

agent_service = AgentService()
