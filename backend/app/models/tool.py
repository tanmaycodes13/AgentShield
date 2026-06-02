from sqlalchemy import Column, String, Text
from backend.app.core.database import Base

class ToolDB(Base):
    __tablename__ = "tools"

    name = Column(String, primary_key=True, index=True)
    description = Column(String, nullable=True)
    mock_response = Column(Text, nullable=False)  # JSON serialized string
