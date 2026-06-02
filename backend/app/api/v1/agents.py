from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.schemas.agent import AgentCreate, AgentOut
from backend.app.services.agent_service import agent_service

router = APIRouter()

@router.post("/", response_model=AgentOut, status_code=status.HTTP_201_CREATED)
def create_agent(agent: AgentCreate, db: Session = Depends(get_db)):
    try:
        return agent_service.create_agent(db, agent)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

@router.get("/", response_model=List[AgentOut])
def list_agents(db: Session = Depends(get_db)):
    return agent_service.get_all_agents(db)

@router.get("/{agent_id}", response_model=AgentOut)
def get_agent(agent_id: str, db: Session = Depends(get_db)):
    agent = agent_service.get_agent(db, agent_id)
    if not agent:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail=f"Agent with ID '{agent_id}' not found."
        )
    return agent
