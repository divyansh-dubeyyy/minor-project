# GIS City Monitoring Dashboard (`dashboard/`)

React + Leaflet web application for central city monitoring of public transport urban sensor telemetry.

---

## 🎨 Features & Interface

1. **Interactive GIS Map (`GISMap.jsx`)**:
   - Leaflet map rendering color-coded markers for `pothole`, `damaged_road`, `missing_signage`, `waterlogging`, `high_vehicle_density`, and `rash_driving` (ANPR).
   - Real-time bus telemetry markers showing active bus numbers and route status.
   - Defect & congestion density layer toggle.
2. **Live Incident Feed (`AlertPanel.jsx`)**:
   - Ticker stream of incoming edge events filtered by type (Road Defects, ANPR/Incidents, Traffic Density).
   - Instant inspection trigger for camera frame snapshots.
3. **Snapshot Inspector Modal (`EventModal.jsx`)**:
   - Displays base64 camera frame snapshot image, detection bounding box overlay, license plate string, OCR confidence score, and GPS coordinate copy utility.
4. **Urban Analytics View (`Analytics.jsx`)**:
   - Recharts pie chart breakdown of defect types.
   - Top congested GPS grid node rankings.
5. **Live Presentation Simulator (`SimulationBar.jsx`)**:
   - One-click trigger buttons to inject test edge events directly into the map for hackathon presentation safety.

---

## 🚀 Run Instructions

```bash
# 1. Install dependencies
cmd /c npm install

# 2. Start Vite development server
cmd /c npm run dev
# Dashboard available on http://localhost:5173
```
