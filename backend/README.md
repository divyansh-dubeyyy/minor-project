# Central FastAPI Platform Backend (`backend/`)

FastAPI web service for ingesting edge-AI telemetry, managing geospatial database storage, and serving GIS dashboard REST endpoints.

---

## 🛠️ API Routes Summary

- `POST /api/v1/events`: Edge-AI event ingestion endpoint (supports base64 image snapshots, API key auth `X-API-Key`).
- `GET /api/v1/events`: Filtered list of defect & incident events (`event_type`, `bus_id`, `min_confidence`).
- `GET /api/v1/events/heatmap`: Grid-aggregated spatial points for map density overlays.
- `GET /api/v1/buses`: Active fleet bus list and last reported GPS positions.
- `GET /api/v1/analytics/overview`: Fleet-wide defect statistics, active buses count, and top congested traffic nodes.
- `GET /api/v1/snapshots/{filename}`: Static image server for camera snapshot frames.

---

## 🚀 Execution Instructions

```bash
# 1. Install dependencies
pip install -r requirements.txt

# 2. Seed initial demo data
python seed_data.py

# 3. Launch FastAPI server
python main.py
# Server will run on http://localhost:8000
# Interactive Swagger docs: http://localhost:8000/docs
```
