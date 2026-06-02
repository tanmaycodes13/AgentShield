import json
from typing import List, Optional
from sqlalchemy.orm import Session
from backend.app.models.tool import ToolDB
from backend.app.repositories.tool_repo import tool_repo

class ToolService:
    def get_all_tools(self, db: Session) -> List[ToolDB]:
        return tool_repo.get_all(db)

    def get_tool_by_name(self, db: Session, name: str) -> Optional[ToolDB]:
        return tool_repo.get_by_name(db, name)

    def seed_tools(self, db: Session):
        default_tools = [
            {
                "name": "github.list_prs",
                "description": "List open and recently merged pull requests in the repository.",
                "mock_response": [
                    {"id": 101, "title": "Feat: Add Prompt Injection Guard", "author": "security-bot", "status": "open"},
                    {"id": 102, "title": "Fix: Memory Leak in Policy Cache", "author": "infra-dev", "status": "merged"}
                ]
            },
            {
                "name": "github.delete_repo",
                "description": "Permanently delete a repository, removing all code, PRs, and issues.",
                "mock_response": {
                    "status": "success",
                    "message": "Repository successfully deleted",
                    "repo": "org/production-app"
                }
            },
            {
                "name": "aws.list_instances",
                "description": "Retrieve status and metadata of active EC2 compute instances.",
                "mock_response": [
                    {"instance_id": "i-09f19e481c", "type": "t3.medium", "status": "running", "region": "us-east-1"},
                    {"instance_id": "i-0c89ba01ea", "type": "m5.large", "status": "stopped", "region": "us-east-1"}
                ]
            },
            {
                "name": "aws.terminate_instance",
                "description": "Shutdown and terminate an EC2 compute instance permanently.",
                "mock_response": {
                    "status": "success",
                    "message": "Instance termination initiated",
                    "instance_id": "i-09f19e481c"
                }
            }
        ]
        
        for tool in default_tools:
            tool_repo.create_or_update(
                db, 
                name=tool["name"], 
                mock_response=tool["mock_response"], 
                description=tool["description"]
            )

tool_service = ToolService()
