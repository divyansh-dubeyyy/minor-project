import os
import json
import base64
import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import desc

from database import get_db
from models import EventModel, BusModel
from schemas import EventCreate, EventResponse, HeatmapGridPoint
from security import verify_api_key

router = APIRouter(prefix="/events", tags=["Events Ingestion & GIS"])

SNAPSHOT_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "snapshots")
os.makedirs(SNAPSHOT_DIR, exist_ok=True)

@router.post("", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
def ingest_event(
    event_in: EventCreate,
    db: Session = Depends(get_db),
    authenticated: bool = Depends(verify_api_key)
):
    """
    Ingests an event pushed from an onboard edge-AI bus unit.
    Decodes frame snapshot base64 image and updates active bus location.
    """
    snapshot_filename = None
    if event_in.frame_snapshot and event_in.frame_snapshot.startswith("data:image"):
        try:
            header, encoded = event_in.frame_snapshot.split(",", 1)
            img_data = base64.b64decode(encoded)
            fname = f"snap_{event_in.bus_id}_{int(datetime.datetime.utcnow().timestamp()*1000)}.jpg"
            fpath = os.path.join(SNAPSHOT_DIR, fname)
            with open(fpath, "wb") as f:
                f.write(img_data)
            snapshot_filename = fname
        except Exception as e:
            print(f"[BACKEND] Warning: Failed to save snapshot frame ({e})")

    # Parse timestamp
    parsed_time = datetime.datetime.utcnow()
    if event_in.timestamp:
        try:
            clean_ts = event_in.timestamp.replace("Z", "")
            parsed_time = datetime.datetime.fromisoformat(clean_ts)
        except Exception:
            pass

    details_str = json.dumps(event_in.details) if event_in.details else None
    quality_score = event_in.quality_score if event_in.quality_score is not None else 1.0

    # Multi-Bus Evidence Fusion Engine
    from fusion_engine import fuse_event_into_issues
    fused_issue = fuse_event_into_issues(
        db=db,
        event_type=event_in.event_type,
        confidence=event_in.confidence,
        lat=event_in.lat,
        lon=event_in.lon,
        bus_id=event_in.bus_id,
        parsed_time=parsed_time,
        quality_score=quality_score
    )

    issue_id = fused_issue.id if fused_issue else None

    # Create Event Record
    db_event = EventModel(
        event_type=event_in.event_type,
        confidence=event_in.confidence,
        timestamp=parsed_time,
        lat=event_in.lat,
        lon=event_in.lon,
        bus_id=event_in.bus_id,
        snapshot_path=snapshot_filename,
        details_json=details_str,
        issue_id=issue_id,
        quality_score=quality_score
    )
    db.add(db_event)

    # Upsert Bus location
    bus = db.query(BusModel).filter(BusModel.id == event_in.bus_id).first()
    if bus:
        bus.last_lat = event_in.lat
        bus.last_lon = event_in.lon
        bus.last_seen = parsed_time
        bus.status = "active"
    else:
        bus = BusModel(
            id=event_in.bus_id,
            bus_number=event_in.bus_id,
            route_name="Route 101: Central Corridor",
            last_lat=event_in.lat,
            last_lon=event_in.lon,
            status="active",
            last_seen=parsed_time
        )
        db.add(bus)

    db.commit()
    db.refresh(db_event)

    snapshot_url = f"/api/v1/snapshots/{snapshot_filename}" if snapshot_filename else None
    details_dict = json.loads(db_event.details_json) if db_event.details_json else None

    return EventResponse(
        id=db_event.id,
        event_type=db_event.event_type,
        confidence=db_event.confidence,
        timestamp=db_event.timestamp,
        lat=db_event.lat,
        lon=db_event.lon,
        bus_id=db_event.bus_id,
        snapshot_url=snapshot_url,
        details=details_dict,
        issue_id=db_event.issue_id,
        quality_score=db_event.quality_score
    )

@router.get("", response_model=List[EventResponse])
def list_events(
    event_type: Optional[str] = Query(None, description="Filter by event category"),
    bus_id: Optional[str] = Query(None, description="Filter by Bus ID"),
    min_confidence: Optional[float] = Query(0.0, description="Minimum confidence threshold"),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db)
):
    """
    Returns filtered event telemetry records for GIS rendering.
    """
    query = db.query(EventModel)
    if event_type:
        query = query.filter(EventModel.event_type == event_type)
    if bus_id:
        query = query.filter(EventModel.bus_id == bus_id)
    if min_confidence:
        query = query.filter(EventModel.confidence >= min_confidence)

    events = query.order_by(desc(EventModel.timestamp)).limit(limit).all()

    res = []
    for ev in events:
        snap_url = f"/api/v1/snapshots/{ev.snapshot_path}" if ev.snapshot_path else None
        dt_dict = json.loads(ev.details_json) if ev.details_json else None
        res.append(EventResponse(
            id=ev.id,
            event_type=ev.event_type,
            confidence=ev.confidence,
            timestamp=ev.timestamp,
            lat=ev.lat,
            lon=ev.lon,
            bus_id=ev.bus_id,
            snapshot_url=snap_url,
            details=dt_dict,
            issue_id=ev.issue_id,
            quality_score=ev.quality_score or 1.0
        ))
    return res

@router.get("/heatmap", response_model=List[HeatmapGridPoint])
def get_heatmap_grid(db: Session = Depends(get_db)):
    """
    Calculates spatial grid density aggregation for defect & congestion heatmaps.
    Rounds lat/lon to ~100m grid cells.
    """
    events = db.query(EventModel).all()
    grid = {}

    for ev in events:
        # 3 decimal places = ~110 meters grid size
        grid_lat = round(ev.lat, 3)
        grid_lon = round(ev.lon, 3)
        key = (grid_lat, grid_lon, ev.event_type)

        if key not in grid:
            grid[key] = {"count": 0, "sum_conf": 0.0}

        grid[key]["count"] += 1
        grid[key]["sum_conf"] += ev.confidence

    points = []
    for (lat, lon, ev_type), data in grid.items():
        weight = round(min(1.0, data["count"] * 0.25), 2)
        points.append(HeatmapGridPoint(
            lat=lat,
            lon=lon,
            weight=weight,
            event_type=ev_type,
            count=data["count"]
        ))

    return points

@router.delete("/clear", status_code=status.HTTP_200_OK)
def clear_events(db: Session = Depends(get_db)):
    """Wipes event and issue records (for clean demo resets)."""
    from models import IssueModel
    db.query(EventModel).delete()
    db.query(IssueModel).delete()
    db.commit()
    return {"message": "All demo events and issues cleared."}

