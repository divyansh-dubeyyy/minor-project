from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from datetime import datetime

class EvidenceItem(BaseModel):
    event_id: int
    bus_id: str
    timestamp: datetime
    confidence: float
    quality_score: float
    snapshot_url: Optional[str] = None
    lat: float
    lon: float
    details: Optional[Dict[str, Any]] = None

class IssueResponse(BaseModel):
    id: str
    issue_type: str
    road_segment: str
    lat: float
    lon: float
    status: str
    severity: str
    priority: str
    fused_confidence: float
    observations_count: int
    confirming_buses: List[str]
    first_detected_at: datetime
    latest_observation_at: datetime
    recurrence: str
    deterioration_trend: str
    assigned_department: Optional[str] = None
    repair_notes: Optional[str] = None

    class Config:
        from_attributes = True

class IssueDetailResponse(IssueResponse):
    evidence_items: List[EvidenceItem] = []
    reverify_history: List[Dict[str, Any]] = []

class IssueStatusUpdate(BaseModel):
    status: str = Field(..., example="ASSIGNED")  # ASSIGNED, IN_REPAIR, REPAIRED_PENDING_REVERIFY, RESOLVED, REOPENED
    assigned_department: Optional[str] = None
    repair_notes: Optional[str] = None

class ReverifyRequest(BaseModel):
    bus_id: str = Field(..., example="BUS-KA-308")
    defect_detected: bool = Field(..., description="False if bus observes clean repaired road, True if defect persists")
    observed_confidence: Optional[float] = 0.90
    frame_snapshot: Optional[str] = None
    notes: Optional[str] = None

class EventCreate(BaseModel):
    event_type: str = Field(..., example="pothole")
    confidence: float = Field(..., example=0.89)
    timestamp: Optional[str] = None
    lat: float = Field(..., example=12.971598)
    lon: float = Field(..., example=77.594562)
    bus_id: str = Field(..., example="BUS-KA-101")
    frame_snapshot: Optional[str] = Field(None, description="Base64 encoded JPEG frame")
    details: Optional[Dict[str, Any]] = None
    quality_score: Optional[float] = 1.0

class EventResponse(BaseModel):
    id: int
    event_type: str
    confidence: float
    timestamp: datetime
    lat: float
    lon: float
    bus_id: str
    snapshot_url: Optional[str] = None
    details: Optional[Dict[str, Any]] = None
    issue_id: Optional[str] = None
    quality_score: float = 1.0

    class Config:
        from_attributes = True

class HeatmapGridPoint(BaseModel):
    lat: float
    lon: float
    weight: float
    event_type: str
    count: int

class BusStatusResponse(BaseModel):
    id: str
    bus_number: str
    route_name: str
    last_lat: Optional[float]
    last_lon: Optional[float]
    status: str
    last_seen: datetime

    class Config:
        from_attributes = True

class AnalyticsOverviewResponse(BaseModel):
    total_events: int
    total_issues: int
    verified_issues: int
    active_buses: int
    duplicate_reduction_ratio: float
    closure_rate: float
    reopen_rate: float
    severity_breakdown: Dict[str, int]
    status_breakdown: Dict[str, int]
    defect_breakdown: Dict[str, int]
    top_congested_nodes: List[Dict[str, Any]]

