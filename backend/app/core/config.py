import os
from pathlib import Path
from typing import Dict, List
import yaml
from pydantic_settings import BaseSettings

BASE_DIR = Path(__file__).resolve().parent.parent.parent
POLICIES_FILE_PATH = os.getenv("POLICIES_FILE_PATH", str(BASE_DIR / "policies.yaml"))

class Settings(BaseSettings):
    PROJECT_NAME: str = "Agent Gateway"
    API_V1_STR: str = "/api/v1"
    DATABASE_URL: str = os.getenv("DATABASE_URL", f"sqlite:///{BASE_DIR}/agent_gateway.db")
    
    # Policies dictionary loaded from YAML
    policies: Dict[str, List[str]] = {}

    model_config = {
        "env_file": ".env",
        "case_sensitive": True,
    }

settings = Settings()

# Load policies dynamically from YAML file
try:
    if Path(POLICIES_FILE_PATH).exists():
        with open(POLICIES_FILE_PATH, "r") as f:
            yaml_content = yaml.safe_load(f)
            if isinstance(yaml_content, dict):
                settings.policies = yaml_content
    else:
        # Fallback defaults
        settings.policies = {
            "readonly": ["github.list_prs"],
            "admin": [
                "github.list_prs",
                "github.delete_repo",
                "aws.list_instances",
                "aws.terminate_instance"
            ]
        }
except Exception as e:
    print(f"Error loading policies.yaml: {e}")
    settings.policies = {}
