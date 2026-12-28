from sqlalchemy import Column, Integer, String, Float, DateTime, Text, Boolean
import datetime
from database import Base

class IssueModel(Base):
    __tablename__ = "issues"

    id = Column(String(50), primary_key=True, index=True)  # e.g. "ISS-1042"
    issue_type = Column(String(50), index=True, nullable=False)  # pothole, damaged_road, missing_signage, waterlogging, etc.
    road_segment = Column(String(100), index=True, nullable=False)  # e.g. "Outer Ring Road (R-17)"
    lat = Column(Float, nullable=False, index=True)
    lon = Column(Float, nullable=False, index=True)
    
    # Status lifecycle: REPORTED -> ASSIGNED -> IN_REPAIR -> REPAIRED_PENDING_REVERIFY -> RESOLVED / REOPENED
    status = Column(String(40), default="REPORTED", index=True)
    severity = Column(String(20), default="MEDIUM")  # LOW, MEDIUM, HIGH, CRITICAL
    priority = Column(String(30), default="P2_HIGH")  # P1_IMMEDIATE, P2_HIGH, P3_SCHEDULED, P4_MONITOR
    fused_confidence = Column(Float, default=0.85)
    
    observations_count = Column(Integer, default=1)
    confirming_buses_json = Column(Text, default="[]")  # JSON list of distinct bus IDs e.g. ["BUS-KA-101", "BUS-KA-204"]
    
    first_detected_at = Column(DateTime, default=datetime.datetime.utcnow)
    latest_observation_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    recurrence = Column(String(50), default="First Observed")  # First Observed, Recurring, Persistent
    deterioration_trend = Column(String(50), default="STABLE")  # DETERIORATING, STABLE, IMPROVING
    
    # Closed-loop municipal repair tracking
    assigned_department = Column(String(100), nullable=True)
    repair_notes = Column(Text, nullable=True)
    reverify_history_json = Column(Text, default="[]")  # JSON history of re-verification bus passes

class EventModel(Base):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True, index=True)
    event_type = Column(String(50), index=True, nullable=False)
    confidence = Column(Float, nullable=False)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow, index=True)
    lat = Column(Float, nullable=False, index=True)
    lon = Column(Float, nullable=False, index=True)
    bus_id = Column(String(50), index=True, nullable=False)
    snapshot_path = Column(Text, nullable=True)
    details_json = Column(Text, nullable=True)
    
    # Link to persistent physical issue
    issue_id = Column(String(50), index=True, nullable=True)
    quality_score = Column(Float, default=1.0)  # Quality gate metric (0.0 to 1.0)

class BusModel(Base):
    __tablename__ = "buses"

    id = Column(String(50), primary_key=True, index=True)  # e.g. "BUS-KA-101"
    bus_number = Column(String(20), nullable=False)
    route_name = Column(String(100), nullable=False)
    last_lat = Column(Float, nullable=True)
    last_lon = Column(Float, nullable=True)
    status = Column(String(20), default="active")  # active, idle, offline
    last_seen = Column(DateTime, default=datetime.datetime.utcnow)

class RouteModel(Base):
    __tablename__ = "routes"

    id = Column(String(50), primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    waypoints_json = Column(Text, nullable=False)  # JSON array of [[lat, lon], ...]

