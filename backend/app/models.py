import datetime
from sqlalchemy import Column, String, DateTime, JSON, Float
from app.database import Base

class ResearchRun(Base):
    __tablename__ = "research_runs"
    
    id = Column(String, primary_key=True, index=True)
    query = Column(String, index=True, nullable=False)
    status = Column(String, default="pending")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    # Store research outputs
    plan = Column(JSON, nullable=True)                  # List of steps
    queries = Column(JSON, nullable=True)               # List of search queries
    sources = Column(JSON, nullable=True)               # List of sources: {title, url, source_type}
    evidence = Column(JSON, nullable=True)              # List of validated claims
    summary = Column(JSON, nullable=True)               # Synthesized markdown answers & findings
    charts = Column(JSON, nullable=True)                # Structured chart datasets
    images = Column(JSON, nullable=True)                # Found images / keywords
    numbers = Column(JSON, nullable=True)               # Discovered statistics and figures
    confidence_score = Column(Float, default=0.0)
    follow_up_questions = Column(JSON, nullable=True)   # Suggested next questions
