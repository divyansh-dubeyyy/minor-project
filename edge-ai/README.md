# Onboard Edge-AI Service (`edge-ai/`)

Python onboard edge processing service for public transport buses. Converts raw video feeds into synchronized geospatial urban defect events, vehicle density metrics, and ANPR incident logs.

---

## 💡 Capabilities

1. **Front-Facing Camera Pipeline**:
   - YOLOv8 inference detecting: `pothole`, `damaged_road`, `missing_signage`, `waterlogging`.
   - Real-time vehicle counting engine for road segment density monitoring.
2. **Rear-Facing Camera Pipeline**:
   - Multi-object tracking (ByteTrack / DeepSORT) for high-risk vehicle maneuvers (`rash_driving`, `hit_and_run`).
   - Automated License Plate Recognition (ANPR) with EasyOCR/PaddleOCR and OCR confidence metrics.
3. **GPS Timestamp Sync Module**:
   - Binds frame playback offset to timestamped GPS logs (`NMEA` / `CSV` / Phone GPS JSON).
4. **Resilient HTTP Emitter**:
   - Offline-first SQLite local buffer table queue (`offline_queue.db`) with automatic retry loop when connection drops.

---

## 🏃 Run Instructions

```bash
# Install dependencies
pip install -r requirements.txt

# Option A: Run out-of-the-box demo (auto-generates sample video & GPS log)
python main.py

# Option B: Run against custom recorded bus CCTV video clip & GPS CSV
python main.py --video path/to/bus_video.mp4 --gps path/to/gps_log.csv --bus-id BUS-BEL-102
```

---

## 📌 Out-of-Scope Stubs (Future Scope)
- `traffic_bottleneck_analytics_stub()`: Queue length & OD matrix bottleneck analysis.
- `pedestrian_crossing_detector_stub()`: Pedestrian yield compliance analytics.
