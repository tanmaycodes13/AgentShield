from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.app.core.config import settings
from backend.app.core.database import engine, Base, SessionLocal
from backend.app.api.v1.router import api_router
from backend.app.services.tool_service import tool_service
from backend.app.services.agent_service import agent_service
from backend.app.schemas.agent import AgentCreate

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize SQLite Database tables
    Base.metadata.create_all(bind=engine)
    
    # Seed tools and agents
    db = SessionLocal()
    try:
        # Seed the mock tools registry
        tool_service.seed_tools(db)
        
        # Seed the default agents
        default_agents = [
            AgentCreate(id="review-agent", name="GitHub Review Agent", role="readonly"),
            AgentCreate(id="admin-agent", name="Admin Agent", role="admin")
        ]
        for agent in default_agents:
            if not agent_service.get_agent(db, agent.id):
                agent_service.create_agent(db, agent)
        
        print("Database successfully seeded.")
    except Exception as e:
        print(f"Failed to seed database: {e}")
    finally:
        db.close()
        
    yield

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan
)

# Enable CORS for the frontend development and production URLs
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For hackathon/local setup, allow all origins. Can be restricted to localhost:3000
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/")
def read_root():
    return {
        "status": "online",
        "service": settings.PROJECT_NAME,
        "version": "1.0.0 (Phase 1 MVP)"
    }
