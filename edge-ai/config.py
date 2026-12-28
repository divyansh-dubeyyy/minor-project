import os

# Backend Telemetry Configuration
BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:8000/api/v1")
API_KEY = os.getenv("EDGE_API_KEY", "bel-sih26124-secret-key-2026")
BUS_ID = os.getenv("BUS_ID", "BUS-BEL-101")

# Frame Downsampling & Detection Thresholds
FRAME_INTERVAL = int(os.getenv("FRAME_INTERVAL", "5"))  # Process 1 frame every N frames
CONFIDENCE_THRESHOLD = float(os.getenv("CONFIDENCE_THRESHOLD", "0.45"))
ANPR_CONFIDENCE_THRESHOLD = float(os.getenv("ANPR_CONFIDENCE_THRESHOLD", "0.60"))

# SQLite Local Queue Database Path
LOCAL_DB_PATH = os.path.join(os.path.dirname(__file__), "offline_queue.db")

# Defect Classes Mapping
DEFECT_CLASSES = {
    0: "pothole",
    1: "damaged_road",
    2: "missing_signage",
    3: "waterlogging"
}

VEHICLE_CLASSES = ["car", "bus", "truck", "motorcycle", "autorickshaw"]
