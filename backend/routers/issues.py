import json
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import desc

from database import get_db
from models import IssueModel, EventModel
from schemas import (
    IssueResponse,
    IssueDetailResponse,
    IssueStatusUpdate,
    ReverifyRequest,
    EvidenceItem
)
from fusion_engine import execute_reverification

router = APIRouter(prefix="/issues", tags=["Persistent Physical Issues"])

def parse_issue_response(issue: IssueModel) -> IssueResponse:
    confirming_buses = []
    try:
        confirming_buses = json.loads(issue.confirming_buses_json)
    except Exception:
        confirming_buses = []

    return IssueResponse(
        id=issue.id,
        issue_type=issue.issue_type,
        road_segment=issue.road_segment,
        lat=issue.lat,
        lon=issue.lon,
        status=issue.status,
        severity=issue.severity,
        priority=issue.priority,
        fused_confidence=issue.fused_confidence,
        observations_count=issue.observations_count,
        confirming_buses=confirming_buses,
        first_detected_at=issue.first_detected_at,
        latest_observation_at=issue.latest_observation_at,
        recurrence=issue.recurrence,
        deterioration_trend=issue.deterioration_trend,
        assigned_department=issue.assigned_department,
        repair_notes=issue.repair_notes
    )

@router.get("", response_model=List[IssueResponse])
def list_issues(
    status_filter: Optional[str] = Query(None, alias="status"),
    severity: Optional[str] = Query(None),
    priority: Optional[str] = Query(None),
    issue_type: Optional[str] = Query(None),
    road_segment: Optional[str] = Query(None),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db)
):
    """
    Returns verified Persistent Physical Issues with multi-bus tracking history.
    """
    query = db.query(IssueModel)
    if status_filter:
        query = query.filter(IssueModel.status == status_filter.upper())
    if severity:
        query = query.filter(IssueModel.severity == severity.upper())
    if priority:
        query = query.filter(IssueModel.priority == priority.upper())
    if issue_type:
        query = query.filter(IssueModel.issue_type == issue_type)
    if road_segment:
        query = query.filter(IssueModel.road_segment.ilike(f"%{road_segment}%"))

    issues = query.order_by(desc(IssueModel.latest_observation_at)).limit(limit).all()
    return [parse_issue_response(iss) for iss in issues]

@router.get("/{issue_id}", response_model=IssueDetailResponse)
def get_issue_detail(issue_id: str, db: Session = Depends(get_db)):
    """
    Returns full persistent issue card with all multi-bus evidence frames,
    timestamps, and closed-loop verification logs.
    """
    issue = db.query(IssueModel).filter(IssueModel.id == issue_id).first()
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")

    base = parse_issue_response(issue)

    # Fetch associated event evidence items
    events = db.query(EventModel).filter(EventModel.issue_id == issue_id).order_by(desc(EventModel.timestamp)).all()
    evidence_items = []
    for ev in events:
        snap_url = f"/api/v1/snapshots/{ev.snapshot_path}" if ev.snapshot_path else None
        dt = json.loads(ev.details_json) if ev.details_json else None
        evidence_items.append(EvidenceItem(
            event_id=ev.id,
            bus_id=ev.bus_id,
            timestamp=ev.timestamp,
            confidence=ev.confidence,
            quality_score=ev.quality_score or 1.0,
            snapshot_url=snap_url,
            lat=ev.lat,
            lon=ev.lon,
            details=dt
        ))

    reverify_history = []
    try:
        reverify_history = json.loads(issue.reverify_history_json)
    except Exception:
        reverify_history = []

    return IssueDetailResponse(
        **base.dict(),
        evidence_items=evidence_items,
        reverify_history=reverify_history
    )

@router.patch("/{issue_id}/status", response_model=IssueResponse)
def update_issue_status(
    issue_id: str,
    update_in: IssueStatusUpdate,
    db: Session = Depends(get_db)
):
    """
    Municipal authority workflow transition:
    REPORTED -> ASSIGNED -> IN_REPAIR -> REPAIRED_PENDING_REVERIFY -> RESOLVED / REOPENED
    """
    issue = db.query(IssueModel).filter(IssueModel.id == issue_id).first()
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")

    valid_statuses = ["REPORTED", "ASSIGNED", "IN_REPAIR", "REPAIRED_PENDING_REVERIFY", "RESOLVED", "REOPENED"]
    new_status = update_in.status.upper()
    if new_status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of {valid_statuses}")

    issue.status = new_status
    if update_in.assigned_department:
        issue.assigned_department = update_in.assigned_department
    if update_in.repair_notes:
        issue.repair_notes = update_in.repair_notes

    db.add(issue)
    db.commit()
    db.refresh(issue)
    return parse_issue_response(issue)

@router.post("/{issue_id}/reverify", response_model=IssueDetailResponse)
def reverify_issue(
    issue_id: str,
    req: ReverifyRequest,
    db: Session = Depends(get_db)
):
    """
    NAGAR NETRA CLOSED-LOOP RE-VERIFICATION TRIGGER:
    A future bus pass scans the repaired coordinates.
    - If defect_detected is False -> Status transitions to RESOLVED!
    - If defect_detected is True -> Status transitions to REOPENED with P1 priority escalation!
    """
    issue = execute_reverification(
        db=db,
        issue_id=issue_id,
        bus_id=req.bus_id,
        defect_detected=req.defect_detected,
        observed_confidence=req.observed_confidence or 0.90,
        notes=req.notes
    )
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")

    return get_issue_detail(issue_id, db)
