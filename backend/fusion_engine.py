import math
import json
import datetime
from sqlalchemy.orm import Session
from models import IssueModel, EventModel

ROAD_SEGMENTS = [
    {"name": "Outer Ring Road (R-17)", "lat": 12.925000, "lon": 77.671000, "radius": 0.04},
    {"name": "MG Road Arterial (R-04)", "lat": 12.974000, "lon": 77.607000, "radius": 0.02},
    {"name": "Koramangala 80ft Rd (R-12)", "lat": 12.935500, "lon": 77.625000, "radius": 0.03},
    {"name": "Indiranagar 100ft Rd (R-02)", "lat": 12.972500, "lon": 77.640500, "radius": 0.03},
    {"name": "Hosur Expressway (R-09)", "lat": 12.917500, "lon": 77.622500, "radius": 0.05},
    {"name": "Jayanagar 4th Block (R-08)", "lat": 12.925500, "lon": 77.585500, "radius": 0.03}
]

def haversine_distance_meters(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculates great-circle distance between two GPS coordinates in meters."""
    R = 6371000.0  # Earth radius in meters
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = math.sin(delta_phi / 2.0) ** 2 + \
        math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2.0) ** 2
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    return R * c

def match_road_segment(lat: float, lon: float):
    """Matches GPS coordinates to the nearest designated urban road segment and snaps them to the road."""
    closest_seg = None
    min_dist = float("inf")

    for seg in ROAD_SEGMENTS:
        d = haversine_distance_meters(lat, lon, seg["lat"], seg["lon"])
        if d < min_dist:
            min_dist = d
            closest_seg = seg

    if closest_seg and min_dist <= closest_seg["radius"] * 111000:
        return closest_seg["name"], closest_seg["lat"], closest_seg["lon"]
    return f"Urban Sector Grid ({round(lat, 3)}, {round(lon, 3)})", lat, lon

def calculate_priority(severity: str, observations_count: int, num_buses: int, recurrence: str) -> str:
    """
    Priority Engine:
    Priority = Severity + Recurrence + Persistence + Multi-Bus Independent Confirmations
    """
    if num_buses >= 3 or severity == "CRITICAL" or observations_count >= 6:
        return "P1_IMMEDIATE"
    elif num_buses >= 2 or severity == "HIGH" or observations_count >= 3:
        return "P2_HIGH"
    elif observations_count >= 2:
        return "P3_SCHEDULED"
    return "P4_MONITOR"

def fuse_event_into_issues(
    db: Session,
    event_type: str,
    confidence: float,
    lat: float,
    lon: float,
    bus_id: str,
    parsed_time: datetime.datetime,
    quality_score: float = 1.0
) -> IssueModel:
    """
    NAGAR NETRA MULTI-BUS EVIDENCE FUSION:
    Instead of isolated alerts, clusters repeated observations by road segment & spatial proximity (~35m)
    into persistent physical Issue IDs with lifecycle tracking.
    """
    # Snap coordinates to actual road segment to prevent overlapping on buildings
    road_segment_name, final_lat, final_lon = match_road_segment(lat, lon)
    
    # ROAD ALIGNMENT DEBUG LOG
    print(f"\n--- NAGAR NETRA ROAD ALIGNMENT DEBUG ---")
    print(f"EVENT COORDINATE: {lat}, {lon}")
    print(f"ROAD SEGMENT: {road_segment_name}")
    print(f"ISSUE COORDINATE: {final_lat}, {final_lon}")
    print(f"----------------------------------------\n")
    
    lat = final_lat
    lon = final_lon

    # Only physical infrastructure defects merge into persistent physical issues
    infrastructure_types = [
        "pothole", "damaged_road", "missing_signage",
        "waterlogging", "divider_damage", "faded_zebra"
    ]
    if event_type not in infrastructure_types:
        return None

    # Search existing active issues within 35 meters
    active_issues = db.query(IssueModel).filter(
        IssueModel.issue_type == event_type,
        IssueModel.status.in_(["REPORTED", "ASSIGNED", "IN_REPAIR", "REPAIRED_PENDING_REVERIFY", "REOPENED"])
    ).all()

    matched_issue = None
    for issue in active_issues:
        dist = haversine_distance_meters(lat, lon, issue.lat, issue.lon)
        if dist <= 35.0:
            matched_issue = issue
            break

    if matched_issue:
        # FUSE OBSERVATION INTO EXISTING ISSUE
        confirming_buses = []
        try:
            confirming_buses = json.loads(matched_issue.confirming_buses_json)
        except Exception:
            confirming_buses = []

        if bus_id not in confirming_buses:
            confirming_buses.append(bus_id)

        matched_issue.observations_count += 1
        matched_issue.latest_observation_at = parsed_time
        matched_issue.confirming_buses_json = json.dumps(confirming_buses)

        # Multi-bus confidence boosting
        num_buses = len(confirming_buses)
        weighted_conf = (matched_issue.fused_confidence * 0.7) + (confidence * 0.3 * quality_score)
        matched_issue.fused_confidence = round(min(0.99, weighted_conf + (0.02 * (num_buses - 1))), 3)

        # Recurrence & Deterioration
        if matched_issue.observations_count >= 5:
            matched_issue.recurrence = "Persistent Defect"
            matched_issue.deterioration_trend = "DETERIORATING"
        elif matched_issue.observations_count >= 2:
            matched_issue.recurrence = "Recurring"

        # Severity escalation based on evidence fusion
        if num_buses >= 3 or matched_issue.observations_count >= 6:
            matched_issue.severity = "CRITICAL"
        elif num_buses >= 2 or matched_issue.observations_count >= 3:
            matched_issue.severity = "HIGH"

        # Priority calculation
        matched_issue.priority = calculate_priority(
            matched_issue.severity,
            matched_issue.observations_count,
            num_buses,
            matched_issue.recurrence
        )

        # Closed-loop re-verification check:
        # If the issue was marked REPAIRED_PENDING_REVERIFY but a bus observes it again -> Auto-REOPEN!
        if matched_issue.status == "REPAIRED_PENDING_REVERIFY":
            matched_issue.status = "REOPENED"
            matched_issue.priority = "P1_IMMEDIATE"
            history = []
            try:
                history = json.loads(matched_issue.reverify_history_json)
            except Exception:
                history = []
            history.append({
                "bus_id": bus_id,
                "timestamp": parsed_time.isoformat(),
                "result": "FAILED",
                "notes": f"Defect re-detected by {bus_id} after municipal repair mark. Auto-reopened and escalated."
            })
            matched_issue.reverify_history_json = json.dumps(history)

        db.add(matched_issue)
        db.commit()
        db.refresh(matched_issue)
        return matched_issue

    else:
        # CREATE NEW PERSISTENT ISSUE
        count = db.query(IssueModel).count()
        new_issue_id = f"ISS-{1040 + count + 1}"
        road_segment = road_segment_name
        confirming_buses = [bus_id]

        initial_severity = "MEDIUM"
        if confidence >= 0.92:
            initial_severity = "HIGH"

        initial_priority = calculate_priority(initial_severity, 1, 1, "First Observed")

        new_issue = IssueModel(
            id=new_issue_id,
            issue_type=event_type,
            road_segment=road_segment,
            lat=lat,
            lon=lon,
            status="REPORTED",
            severity=initial_severity,
            priority=initial_priority,
            fused_confidence=round(confidence * quality_score, 3),
            observations_count=1,
            confirming_buses_json=json.dumps(confirming_buses),
            first_detected_at=parsed_time,
            latest_observation_at=parsed_time,
            recurrence="First Observed",
            deterioration_trend="STABLE",
            reverify_history_json="[]"
        )
        db.add(new_issue)
        db.commit()
        db.refresh(new_issue)
        return new_issue

def execute_reverification(
    db: Session,
    issue_id: str,
    bus_id: str,
    defect_detected: bool,
    observed_confidence: float = 0.0,
    notes: str = None
) -> IssueModel:
    """
    CLOSED-LOOP RE-VERIFICATION LIFECYCLE:
    Future bus passes location to verify municipal repair.
    If defect is gone -> RESOLVED (Self-verified closed loop)
    If defect remains -> REOPENED / ESCALATED
    """
    issue = db.query(IssueModel).filter(IssueModel.id == issue_id).first()
    if not issue:
        return None

    history = []
    try:
        history = json.loads(issue.reverify_history_json)
    except Exception:
        history = []

    timestamp_str = datetime.datetime.utcnow().isoformat()

    if not defect_detected:
        # REPAIR CONFIRMED FIXED
        issue.status = "RESOLVED"
        entry = {
            "bus_id": bus_id,
            "timestamp": timestamp_str,
            "result": "SUCCESS",
            "notes": notes or f"Bus {bus_id} confirmed road surface smooth. Zero defects detected at coordinates."
        }
    else:
        # REPAIR FAILED, DEFECT PERSISTS
        issue.status = "REOPENED"
        issue.priority = "P1_IMMEDIATE"
        issue.severity = "CRITICAL"
        entry = {
            "bus_id": bus_id,
            "timestamp": timestamp_str,
            "result": "FAILED",
            "notes": notes or f"Bus {bus_id} detected persistent defect with {int(observed_confidence*100)}% confidence. Escalated to P1."
        }

    history.append(entry)
    issue.reverify_history_json = json.dumps(history)
    db.add(issue)
    db.commit()
    db.refresh(issue)
    return issue
