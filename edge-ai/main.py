import argparse
import cv2
import time
import os
import sys

from config import BACKEND_URL, BUS_ID, FRAME_INTERVAL
from sample_generator import generate_sample_media
from gps_sync import GPSSyncModule
from detector import RoadDefectDetector
from anpr_tracker import IncidentANPRTracker
from emitter import EventEmitter

def parse_args():
    parser = argparse.ArgumentParser(description="AI-Powered Mobile Urban Intelligence Edge Service")
    parser.add_argument("--video", type=str, default=None, help="Path to input video file (or webcam index e.g. 0)")
    parser.add_argument("--gps", type=str, default=None, help="Path to GPS log CSV file")
    parser.add_argument("--bus-id", type=str, default=BUS_ID, help="Unique Bus Identifier")
    parser.add_argument("--backend-url", type=str, default=BACKEND_URL, help="FastAPI Server base URL")
    parser.add_argument("--interval", type=int, default=FRAME_INTERVAL, help="Process 1 frame every N frames")
    parser.add_argument("--dry-run", action="store_true", help="Run detection without HTTP transmission")
    return parser.parse_args()

def main():
    args = parse_args()

    # Ensure sample media exists if no video specified
    video_src = args.video
    gps_src = args.gps

    if not video_src or not os.path.exists(video_src):
        curr_dir = os.path.dirname(__file__)
        sample_video = os.path.join(curr_dir, "sample_bus_feed.mp4")
        sample_gps = os.path.join(curr_dir, "sample_gps_log.csv")
        
        if not os.path.exists(sample_video):
            print("[EDGE-MAIN] No video source provided. Generating synthetic demo clip & GPS log...")
            video_src, gps_src = generate_sample_media(curr_dir)
        else:
            video_src = sample_video
            gps_src = sample_gps

    print(f"\n=======================================================")
    print(f"   SIH26124 - BUS ONBOARD EDGE-AI PIPELINE RUNNER      ")
    print(f"=======================================================")
    print(f" Bus ID        : {args.bus_id}")
    print(f" Video Source  : {video_src}")
    print(f" GPS Source    : {gps_src}")
    print(f" Backend URL   : {args.backend_url}")
    print(f" Frame Interval: {args.interval}")
    print(f"=======================================================\n")

    # Initialize components
    gps_module = GPSSyncModule(gps_src)
    detector = RoadDefectDetector()
    anpr_tracker = IncidentANPRTracker()
    emitter = EventEmitter(backend_url=args.backend_url)

    cap = cv2.VideoCapture(int(video_src) if video_src.isdigit() else video_src)
    if not cap.isOpened():
        print(f"[EDGE-MAIN] ERROR: Unable to open video source '{video_src}'")
        sys.exit(1)

    frame_idx = 0
    event_count = 0

    try:
        while cap.isOpened():
            ret, frame = cap.read()
            if not ret:
                print("[EDGE-MAIN] Reached end of video stream. Restarting loop for continuous demo...")
                cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
                continue

            frame_idx += 1
            if frame_idx % args.interval != 0:
                continue

            # Synchronize GPS coordinates
            loc = gps_module.get_location_for_frame(frame_idx)
            timestamp = loc["timestamp"]
            lat, lon = loc["lat"], loc["lon"]

            # 1. Front Camera Pipeline: Defect Detection & Vehicle Density (with Quality Gate)
            defects, veh_count, quality_score = detector.process_frame(frame)

            for defect in defects:
                event_count += 1
                print(f"[EDGE-MAIN] Frame #{frame_idx} -> DETECTED DEFECT: {defect['event_type']} (conf: {defect['confidence']:.2f}, quality: {defect['quality_score']:.2f})")
                if not args.dry_run:
                    emitter.emit(
                        event_type=defect["event_type"],
                        confidence=defect["confidence"],
                        lat=lat,
                        lon=lon,
                        timestamp=timestamp,
                        frame=frame,
                        bus_id=args.bus_id,
                        details={"vehicle_density": veh_count, "bbox": defect["bbox"], "quality_status": defect.get("quality_status", "Normal")},
                        quality_score=defect.get("quality_score", 1.0)
                    )


            # High Vehicle Density alert trigger
            if veh_count > 15 and frame_idx % 40 == 0:
                event_count += 1
                if not args.dry_run:
                    emitter.emit(
                        event_type="high_vehicle_density",
                        confidence=0.92,
                        lat=lat,
                        lon=lon,
                        timestamp=timestamp,
                        frame=frame,
                        bus_id=args.bus_id,
                        details={"vehicle_density": veh_count, "level": "congested"}
                    )

            # 2. Rear Camera Pipeline: Incident Detection & ANPR
            incidents = anpr_tracker.process_rear_camera_frame(frame)
            for inc in incidents:
                event_count += 1
                print(f"[EDGE-MAIN] Frame #{frame_idx} -> ANPR INCIDENT DETECTED: Plate={inc['details']['license_plate']}")
                if not args.dry_run:
                    emitter.emit(
                        event_type=inc["event_type"],
                        confidence=inc["confidence"],
                        lat=lat,
                        lon=lon,
                        timestamp=timestamp,
                        frame=frame,
                        bus_id=args.bus_id,
                        details=inc["details"]
                    )

            time.sleep(0.05)

    except KeyboardInterrupt:
        print("\n[EDGE-MAIN] Pipeline interrupted by user.")
    finally:
        cap.release()
        emitter.stop()
        print(f"[EDGE-MAIN] Shutdown complete. Total events processed: {event_count}")

if __name__ == "__main__":
    main()
