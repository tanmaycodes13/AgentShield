import json
from typing import List, Optional, Any
from sqlalchemy.orm import Session
from backend.app.models.tool import ToolDB

class ToolRepository:
    def get_by_name(self, db: Session, name: str) -> Optional[ToolDB]:
        return db.query(ToolDB).filter(ToolDB.name == name).first()

    def get_all(self, db: Session) -> List[ToolDB]:
        return db.query(ToolDB).all()

    def create_or_update(self, db: Session, name: str, mock_response: Any, description: Optional[str] = None) -> ToolDB:
        db_tool = self.get_by_name(db, name)
        
        # Serialize response if not string
        mock_str = mock_response if isinstance(mock_response, str) else json.dumps(mock_response)
        
        if db_tool:
            db_tool.description = description
            db_tool.mock_response = mock_str
        else:
            db_tool = ToolDB(
                name=name,
                description=description,
                mock_response=mock_str
            )
            db.add(db_tool)
        
        db.commit()
        db.refresh(db_tool)
        return db_tool

tool_repo = ToolRepository()
