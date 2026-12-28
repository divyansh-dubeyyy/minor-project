import csv
import os
import datetime

class GPSSyncModule:
    """
    Synchronizes GPS log data (latitude, longitude, speed, timestamp) 
    with video frame index/offset for onboard AI event tagging.
    """
    def __init__(self, gps_csv_path=None):
        self.gps_records = []
        if gps_csv_path and os.path.exists(gps_csv_path):
            self.load_csv(gps_csv_path)

    def load_csv(self, path):
        with open(path, mode='r') as f:
            reader = csv.DictReader(f)
            for row in reader:
                self.gps_records.append({
                    "frame_index": int(row.get("frame_index", 0)),
                    "timestamp": row.get("timestamp", datetime.datetime.utcnow().isoformat() + "Z"),
                    "lat": float(row.get("lat", 12.971598)),
                    "lon": float(row.get("lon", 77.594562)),
                    "speed": float(row.get("speed_kmh", 30.0))
                })

    def get_location_for_frame(self, frame_index, default_lat=12.971598, default_lon=77.594562):
        if not self.gps_records:
            # Synthetic fallback location (exact location, no artificial drift)
            lat = default_lat
            lon = default_lon
            return {
                "timestamp": datetime.datetime.utcnow().isoformat() + "Z",
                "lat": lat,
                "lon": lon,
                "speed": 35.0
            }

        # Exact match or nearest frame interpolation
        for rec in self.gps_records:
            if rec["frame_index"] == frame_index:
                return rec
        
        # Fallback to closest match
        closest = min(self.gps_records, key=lambda x: abs(x["frame_index"] - frame_index))
        return closest
