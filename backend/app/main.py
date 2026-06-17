from fastapi import FastAPI, Depends, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import List
import logging

from app.database import get_db, engine, Base
from app.models import ResearchRun
from app.schemas import ResearchRequest, ResearchRunResponse
from app.services.agent import agent_orchestrator

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger(__name__)

# Initialize database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="ResearchOS API", description="AI-powered research streaming orchestrator", version="1.0.0")

# Setup CORS for development frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this to the frontend domains
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/api/research")
async def start_research(request: ResearchRequest, db: Session = Depends(get_db)):
    """
    Submits a research question and streams back steps 1 to 7 using SSE.
    """
    if not request.query.strip():
        raise HTTPException(status_code=400, detail="Research query cannot be empty")
        
    async def event_generator():
        try:
            async for event in agent_orchestrator.run_research(request.query, db):
                yield event
        except Exception as e:
            logger.exception("Error in research event generation")
            yield f"data: {{\"step\": \"error\", \"payload\": \"{str(e)}\"}}\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")

@app.get("/api/history", response_model=List[ResearchRunResponse])
def get_history(db: Session = Depends(get_db)):
    """
    Retrieves past research runs.
    """
    runs = db.query(ResearchRun).order_by(ResearchRun.created_at.desc()).all()
    return runs

@app.get("/api/research/{task_id}", response_model=ResearchRunResponse)
def get_research_detail(task_id: str, db: Session = Depends(get_db)):
    """
    Retrieves full metrics and dashboard information for a single research run.
    """
    run = db.query(ResearchRun).filter(ResearchRun.id == task_id).first()
    if not run:
        raise HTTPException(status_code=404, detail="Research task not found")
    return run

@app.delete("/api/research/{task_id}")
def delete_research(task_id: str, db: Session = Depends(get_db)):
    """
    Deletes a research task from the archive.
    """
    run = db.query(ResearchRun).filter(ResearchRun.id == task_id).first()
    if not run:
        raise HTTPException(status_code=404, detail="Research task not found")
    db.delete(run)
    db.commit()
    return {"status": "success", "message": f"Deleted research task {task_id}"}

@app.post("/api/research/clear")
def clear_history(db: Session = Depends(get_db)):
    """
    Clears all history.
    """
    db.query(ResearchRun).delete()
    db.commit()
    return {"status": "success", "message": "Cleared all research runs history"}
