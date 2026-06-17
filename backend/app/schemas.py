from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

class ResearchRequest(BaseModel):
    query: str = Field(..., description="The research question to answer")

class ResearchStep(BaseModel):
    id: int
    title: str
    description: str
    status: str = "pending" # pending, in_progress, completed, failed

class SearchSource(BaseModel):
    title: str
    url: str
    snippet: str
    source_type: str = "general" # sec, news, wikipedia, report, general

class ClaimVerification(BaseModel):
    claim: str
    supporting_sources: List[str]
    conflicting_sources: List[str]
    confidence_score: float = Field(..., ge=0, le=1)
    status: str = "verified" # verified, disputed, unverified

class ChartDataPoint(BaseModel):
    name: str
    value: float
    secondary_value: Optional[float] = None

class ChartConfig(BaseModel):
    type: str = "bar" # bar, line, area, pie
    title: str
    x_axis: str
    y_axis: str
    series_name: str
    secondary_series_name: Optional[str] = None
    data: List[Dict[str, Any]]

class ResearchSummary(BaseModel):
    executive_summary: str
    key_findings: List[str]
    trends: List[str]

class NumberFound(BaseModel):
    value: str
    description: str
    source_url: str

class ResearchRunResponse(BaseModel):
    id: str
    query: str
    status: str
    created_at: datetime
    plan: Optional[List[Dict[str, Any]]] = None
    queries: Optional[List[str]] = None
    sources: Optional[List[Dict[str, Any]]] = None
    evidence: Optional[List[Dict[str, Any]]] = None
    summary: Optional[Dict[str, Any]] = None
    charts: Optional[List[Dict[str, Any]]] = None
    images: Optional[List[Dict[str, Any]]] = None
    numbers: Optional[List[Dict[str, Any]]] = None
    confidence_score: float
    follow_up_questions: Optional[List[str]] = None

    class Config:
        from_attributes = True
