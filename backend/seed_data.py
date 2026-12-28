import os
import json
import datetime
from database import engine, SessionLocal, Base
from models import EventModel, BusModel, RouteModel, IssueModel

def seed_database():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()


    print("[SEED] Seeding Nagar Netra 4-bus public transport sensing fleet...")
    buses = [
        BusModel(
            id="BUS-KA-101",
            bus_number="KA-01-F-1204",
            route_name="Route 101: Central Bus Terminal - MG Rd",
            last_lat=12.972200,
            last_lon=77.595100,
            status="active",
            last_seen=datetime.datetime.utcnow()
        ),
        BusModel(
            id="BUS-KA-204",
            bus_number="KA-01-F-3301",
            route_name="Route 204: Outer Ring Road Expressway",
            last_lat=12.915800,
            last_lon=77.685200,
            status="active",
            last_seen=datetime.datetime.utcnow()
        ),
        BusModel(
            id="BUS-KA-308",
            bus_number="KA-05-D-8822",
            route_name="Route 308: Koramangala South Tech Corridor",
            last_lat=12.935400,
            last_lon=77.615200,
            status="active",
            last_seen=datetime.datetime.utcnow()
        ),
        BusModel(
            id="BUS-KA-412",
            bus_number="KA-03-E-5510",
            route_name="Route 412: Indiranagar - Whitefield Arterial",
            last_lat=12.955100,
            last_lon=77.640500,
            status="active",
            last_seen=datetime.datetime.utcnow()
        )
    ]
    db.add_all(buses)
    db.commit()

    now = datetime.datetime.utcnow()

    print("[SEED] Seeding Persistent Physical Issues with multi-bus evidence...")
    issues = [
        # Issue #1042: High severity pothole confirmed by 3 distinct buses
        IssueModel(
            id="ISS-1042",
            issue_type="pothole",
            road_segment="Outer Ring Road (R-17)",
            lat=12.915500,
            lon=77.685400,
            status="REPORTED",
            severity="CRITICAL",
            priority="P1_IMMEDIATE",
            fused_confidence=0.96,
            observations_count=7,
            confirming_buses_json=json.dumps(["BUS-KA-101", "BUS-KA-204", "BUS-KA-308"]),
            first_detected_at=now - datetime.timedelta(days=4),
            latest_observation_at=now - datetime.timedelta(minutes=15),
            recurrence="Persistent Defect",
            deterioration_trend="DETERIORATING",
            assigned_department="BBMP Road Infrastructure Cell",
            repair_notes="Multiple bus passes report severe asphalt cavity. P1 repair dispatch recommended.",
            reverify_history_json="[]"
        ),
        # Issue #1043: Missing Signage on MG Road
        IssueModel(
            id="ISS-1043",
            issue_type="missing_signage",
            road_segment="MG Road Arterial (R-04)",
            lat=12.972500,
            lon=77.595600,
            status="ASSIGNED",
            severity="MEDIUM",
            priority="P2_HIGH",
            fused_confidence=0.88,
            observations_count=3,
            confirming_buses_json=json.dumps(["BUS-KA-101", "BUS-KA-412"]),
            first_detected_at=now - datetime.timedelta(days=2),
            latest_observation_at=now - datetime.timedelta(hours=2),
            recurrence="Recurring",
            deterioration_trend="STABLE",
            assigned_department="Traffic Engineering Dept - Zone 1",
            repair_notes="Work order #ENG-489 assigned for signboard re-installation.",
            reverify_history_json="[]"
        ),
        # Issue #1044: Pothole repaired by contractor, awaiting autonomous bus re-verification!
        IssueModel(
            id="ISS-1044",
            issue_type="damaged_road",
            road_segment="Hosur Expressway (R-09)",
            lat=12.890400,
            lon=77.640200,
            status="REPAIRED_PENDING_REVERIFY",
            severity="MEDIUM",
            priority="P2_HIGH",
            fused_confidence=0.91,
            observations_count=4,
            confirming_buses_json=json.dumps(["BUS-KA-204", "BUS-KA-308"]),
            first_detected_at=now - datetime.timedelta(days=6),
            latest_observation_at=now - datetime.timedelta(hours=5),
            recurrence="Recurring",
            deterioration_trend="STABLE",
            assigned_department="NHAI Highway Maintenance",
            repair_notes="Contractor reported patch work completed at 09:30 AM. Waiting for next bus route pass to re-verify.",
            reverify_history_json=json.dumps([
                {
                    "bus_id": "BUS-KA-204",
                    "timestamp": (now - datetime.timedelta(hours=5)).isoformat(),
                    "result": "PENDING",
                    "notes": "Patch observed, surface leveling inspection queued."
                }
            ])
        ),
        # Issue #1045: Waterlogging hazard in Koramangala
        IssueModel(
            id="ISS-1045",
            issue_type="waterlogging",
            road_segment="Koramangala 80ft Rd (R-12)",
            lat=12.935100,
            lon=77.615800,
            status="REPORTED",
            severity="HIGH",
            priority="P1_IMMEDIATE",
            fused_confidence=0.93,
            observations_count=2,
            confirming_buses_json=json.dumps(["BUS-KA-308"]),
            first_detected_at=now - datetime.timedelta(hours=3),
            latest_observation_at=now - datetime.timedelta(minutes=45),
            recurrence="First Observed",
            deterioration_trend="STABLE",
            assigned_department="Storm Water Drain Unit",
            repair_notes="Drain choke detected causing 15cm puddle spanning 2 lanes.",
            reverify_history_json="[]"
        ),
        # Issue #1046: Resolved issue showing successful closed-loop cycle
        IssueModel(
            id="ISS-1046",
            issue_type="pothole",
            road_segment="Indiranagar 100ft Rd (R-02)",
            lat=12.955500,
            lon=77.641000,
            status="RESOLVED",
            severity="LOW",
            priority="P4_MONITOR",
            fused_confidence=0.94,
            observations_count=5,
            confirming_buses_json=json.dumps(["BUS-KA-412", "BUS-KA-101"]),
            first_detected_at=now - datetime.timedelta(days=10),
            latest_observation_at=now - datetime.timedelta(days=1),
            recurrence="Resolved",
            deterioration_trend="IMPROVING",
            assigned_department="BBMP East Zone Works",
            repair_notes="Cold mix asphalt filling completed.",
            reverify_history_json=json.dumps([
                {
                    "bus_id": "BUS-KA-412",
                    "timestamp": (now - datetime.timedelta(days=1)).isoformat(),
                    "result": "SUCCESS",
                    "notes": "Autonomous re-verification: Bus KA-412 observed clean smooth road. Zero defects detected."
                }
            ])
        )
    ]
    db.add_all(issues)
    db.commit()

    print("[SEED] Seeding multi-bus raw telemetry events associated with persistent issues...")
    events = [
        # Events for ISS-1042 (Pothole on R-17) - observed by Bus 101, 204, 308
        EventModel(
            event_type="pothole",
            confidence=0.91,
            timestamp=now - datetime.timedelta(hours=24),
            lat=12.915490,
            lon=77.685390,
            bus_id="BUS-KA-101",
            snapshot_path=None,
            issue_id="ISS-1042",
            quality_score=0.95,
            details_json=json.dumps({"severity": "high", "vehicle_density": 18, "bbox": [180, 240, 360, 390]})
        ),
        EventModel(
            event_type="pothole",
            confidence=0.94,
            timestamp=now - datetime.timedelta(hours=12),
            lat=12.915510,
            lon=77.685410,
            bus_id="BUS-KA-204",
            snapshot_path=None,
            issue_id="ISS-1042",
            quality_score=0.92,
            details_json=json.dumps({"severity": "high", "vehicle_density": 22, "bbox": [190, 230, 370, 400]})
        ),
        EventModel(
            event_type="pothole",
            confidence=0.96,
            timestamp=now - datetime.timedelta(minutes=15),
            lat=12.915505,
            lon=77.685405,
            bus_id="BUS-KA-308",
            snapshot_path=None,
            issue_id="ISS-1042",
            quality_score=0.98,
            details_json=json.dumps({"severity": "critical", "vehicle_density": 14, "bbox": [185, 235, 380, 410]})
        ),

        # Events for ISS-1043 (Missing Signage on MG Road)
        EventModel(
            event_type="missing_signage",
            confidence=0.86,
            timestamp=now - datetime.timedelta(days=2),
            lat=12.972490,
            lon=77.595590,
            bus_id="BUS-KA-101",
            snapshot_path=None,
            issue_id="ISS-1043",
            quality_score=0.90,
            details_json=json.dumps({"sign_type": "speed_limit_40", "defect": "pole_damaged"})
        ),
        EventModel(
            event_type="missing_signage",
            confidence=0.89,
            timestamp=now - datetime.timedelta(hours=2),
            lat=12.972510,
            lon=77.595610,
            bus_id="BUS-KA-412",
            snapshot_path=None,
            issue_id="ISS-1043",
            quality_score=0.94,
            details_json=json.dumps({"sign_type": "speed_limit_40", "defect": "missing_signboard"})
        ),

        # Waterlogging ISS-1045
        EventModel(
            event_type="waterlogging",
            confidence=0.93,
            timestamp=now - datetime.timedelta(minutes=45),
            lat=12.935100,
            lon=77.615800,
            bus_id="BUS-KA-308",
            snapshot_path=None,
            issue_id="ISS-1045",
            quality_score=0.90,
            details_json=json.dumps({"water_depth_cm": 18, "affected_lanes": 2})
        ),

        # ANPR Incident (Rear Camera)
        EventModel(
            event_type="rash_driving",
            confidence=0.95,
            timestamp=now - datetime.timedelta(minutes=25),
            lat=12.941500,
            lon=77.634200,
            bus_id="BUS-KA-204",
            snapshot_path=None,
            issue_id=None,
            quality_score=0.96,
            details_json=json.dumps({
                "license_plate": "KA03MH4491",
                "ocr_confidence": 0.96,
                "incident_class": "hit_and_run_suspect",
                "camera": "rear_facing"
            })
        )
    ]
    db.add_all(events)
    db.commit()
    db.close()
    print("[SEED] Nagar Netra dataset seeded successfully (4 buses, 5 persistent issues, 7 events).")

if __name__ == "__main__":
    seed_database()

