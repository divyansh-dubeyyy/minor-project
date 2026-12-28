from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from models import EventModel, BusModel, IssueModel
from schemas import AnalyticsOverviewResponse
import json

router = APIRouter(prefix="/analytics", tags=["Urban Analytics & Nagar Netra KPIs"])

@router.get("/overview", response_model=AnalyticsOverviewResponse)
def get_analytics_overview(db: Session = Depends(get_db)):
    """
    Returns platform-wide urban defect breakdown, persistent issue metrics,
    duplicate reduction efficiency, and closed-loop verification KPIs.
    """
    all_events = db.query(EventModel).all()
    all_issues = db.query(IssueModel).all()
    active_buses = db.query(BusModel).filter(BusModel.status == "active").count()

    total_events = len(all_events)
    total_issues = len(all_issues)

    # Multi-bus verified issues (confirming_buses >= 2 or observations >= 2)
    verified_issues = 0
    severity_breakdown = {"CRITICAL": 0, "HIGH": 0, "MEDIUM": 0, "LOW": 0}
    status_breakdown = {
        "REPORTED": 0,
        "ASSIGNED": 0,
        "IN_REPAIR": 0,
        "REPAIRED_PENDING_REVERIFY": 0,
        "RESOLVED": 0,
        "REOPENED": 0
    }
    defect_breakdown = {}

    resolved_count = 0
    reopened_count = 0

    for iss in all_issues:
        confirming_buses = []
        try:
            confirming_buses = json.loads(iss.confirming_buses_json)
        except Exception:
            confirming_buses = []

        if len(confirming_buses) >= 2 or iss.observations_count >= 2:
            verified_issues += 1

        sev = (iss.severity or "MEDIUM").upper()
        severity_breakdown[sev] = severity_breakdown.get(sev, 0) + 1

        st = (iss.status or "REPORTED").upper()
        status_breakdown[st] = status_breakdown.get(st, 0) + 1

        if st == "RESOLVED":
            resolved_count += 1
        elif st == "REOPENED":
            reopened_count += 1

        defect_breakdown[iss.issue_type] = defect_breakdown.get(iss.issue_type, 0) + 1

    # Duplicate Reduction Ratio
    # e.g., 20 raw observations fused into 5 persistent issues -> (20 - 5) / 20 = 75% reduction
    duplicate_reduction_ratio = 0.0
    if total_events > total_issues and total_events > 0:
        duplicate_reduction_ratio = round((total_events - total_issues) / total_events * 100.0, 1)

    # Closure rate
    closure_rate = 0.0
    if total_issues > 0:
        closure_rate = round((resolved_count / total_issues) * 100.0, 1)

    # Reopen rate
    reopen_rate = 0.0
    if (resolved_count + reopened_count) > 0:
        reopen_rate = round((reopened_count / (resolved_count + reopened_count)) * 100.0, 1)

    # Top congested nodes calculation
    nodes_map = {}
    for ev in all_events:
        if ev.event_type == "high_vehicle_density":
            grid_key = f"{round(ev.lat, 3)}, {round(ev.lon, 3)}"
            density = 10
            if ev.details_json:
                try:
                    dt = json.loads(ev.details_json)
                    density = dt.get("vehicle_density", 15)
                except Exception:
                    pass
            nodes_map[grid_key] = nodes_map.get(grid_key, 0) + density

    sorted_nodes = sorted(nodes_map.items(), key=lambda x: x[1], reverse=True)[:5]
    top_congested_nodes = [{"grid": k, "score": v} for k, v in sorted_nodes]

    return AnalyticsOverviewResponse(
        total_events=total_events,
        total_issues=total_issues,
        verified_issues=verified_issues,
        active_buses=active_buses,
        duplicate_reduction_ratio=duplicate_reduction_ratio,
        closure_rate=closure_rate,
        reopen_rate=reopen_rate,
        severity_breakdown=severity_breakdown,
        status_breakdown=status_breakdown,
        defect_breakdown=defect_breakdown,
        top_congested_nodes=top_congested_nodes
    )

