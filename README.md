# NAGAR NETRA — Evidence-Fused & Self-Verifying Urban Intelligence Grid

> **Smart India Hackathon (SIH) 2026**  
> **Problem Statement**: `SIH26124` — *AI-Powered Mobile Urban Intelligence Platform Using Public Transport Fleet*  
> **Team**: `Code_Mantra` | **Category**: `Software` | **Theme**: `Smart Automation`  

---

## 📌 Executive Pitch

> *"Turn every bus journey into continuous, evidence-backed urban intelligence."*

Instead of installing tens of thousands of expensive, static CCTV poles throughout a city, **Nagar Netra** transforms existing municipal public transport buses into moving AI-powered urban sensors. 

Buses traverse every major arterial road daily. Onboard edge AI analyzes video in real time, extracts urban events (potholes, missing/damaged signage, waterlogging, vehicle density, rash driving), synchronizes with GPS, motion context, and a Quality Gate, and transmits lightweight event metadata to a central GIS platform.

---

## 🚀 The Core Novelty & System Paradigm

```
  DETECT  ───►  VERIFY  ───►  TRACK  ───►  PRIORITIZE  ───►  REPAIR  ───►  RE-VERIFY
 (Bus A)       (Bus B)      (Issue #)      (Context)        (BBMP)        (Bus C)
```

Nagar Netra is **NOT** just another YOLO pothole detector or basic CCTV dashboard. 

### 🌟 Central Novelty Statement
> *"Instead of simply detecting problems, Nagar Netra turns repeated bus observations into verified, trackable physical infrastructure issues and follows them until autonomous re-verification."*

### 10 System-Level Differentiators
1. **Existing Fleet as a Distributed Mobile Sensor Network**: Zero new camera infrastructure; leverages existing front/rear bus cameras.
2. **Multi-Bus Evidence Fusion**: Bus A + Bus B + Bus C observations merge into a single verified issue instead of duplicate alerts.
3. **Persistent Physical Issue Model (`#1042`)**: Tracks location, road segment, first seen, latest observation, confirming buses, deterioration trend, and repair lifecycle.
4. **Vision + GPS + IMU Fusion**: Combines visual features with geolocation and vibration/motion dynamics.
5. **Road-Segment Map Matching**: Associates events with designated road corridors (e.g. `Outer Ring Road (R-17)`).
6. **Severity & Deterioration Tracking**: Tracks physical defect expansion and recurrence frequency over time.
7. **Quality-Aware Detection (Quality Gate)**: Down-weights frames with motion blur, low light, or weather occlusion.
8. **Closed-Loop Repair Re-verification**: Municipalities mark repairs, but issues remain pending until future bus passes autonomously confirm that the road is smooth and fixed.
9. **Event-Only Transmission & Store-and-Forward**: Transmits lightweight metadata + keyframes only, saving bandwidth and surviving connectivity dropouts with SQLite queuing.
10. **Human-in-the-Loop & Active Learning**: Uncertain detections feed active learning pipelines for continuous model improvement.

---

## 🏗️ System Architecture

```
+-------------------------------------------------------------------------------+
|                       EXISTING PUBLIC TRANSPORT BUS FLEET                     |
|                                                                               |
|  [Front Camera] ──► YOLOv8 Defects & Density ──► Quality Gate (Blur/Light)    |
|  [Rear Camera]  ──► Incident Tracker & ANPR   ──► Plate OCR & Tracking        |
|  [GPS / IMU]    ──► Timestamp & Road-Segment Map Matching                     |
|                                │                                              |
|                                ▼                                              |
|                    Resilient Offline SQLite Queue                             |
|              (Store-and-Forward Cellular Sync / Auto-Retry)                   |
+--------------------------------+----------------------------------------------+
                                 │ HTTP Event Telemetry
                                 ▼
+-------------------------------------------------------------------------------+
|                    CENTRAL FASTAPI & FUSION BACKEND                           |
|                                                                               |
|  1. Spatial Clustering (~35m radius) & Road-Segment Map Matching              |
|  2. Multi-Bus Evidence Fusion Engine (Bus A + Bus B -> Issue #1042)           |
|  3. Priority Engine (Severity + Recurrence + Persistence + Traffic Density)   |
|  4. Closed-Loop Re-verification Engine (Verifies municipal repair on bus pass)|
|  5. PostgreSQL / PostGIS (Spatial Indexing) + SQLite Zero-Setup Mode          |
+--------------------------------+----------------------------------------------+
                                 │ REST JSON & Geospatial APIs
                                 ▼
+-------------------------------------------------------------------------------+
|                      NAGAR NETRA GIS COMMAND DASHBOARD                        |
|                                                                               |
|  - Interactive GIS Live Map (Clustered Persistent Issues & Fleet Telemetry)   |
|  - Multi-Bus Evidence Inspection Drawer (Side-by-side verification photos)    |
|  - Issue Lifecycle Kanban (Reported -> Assigned -> In Repair -> Re-verify)    |
|  - Real-Time Nagar Netra KPIs (Bandwidth Reduction, Closure & Reopen Rates)  |
|  - Interactive 4-Step SIH Live Demo Scenario Controller                       |
+-------------------------------------------------------------------------------+
```

---

## 🔄 Persistent Issue Lifecycle (`ISS-1042`)

```
Bus A detects defect ──► Issue #1042 Created (Observations: 1, Buses: [KA-101], Status: REPORTED)
                                 │
Bus B passes same spot ──► Evidence Fused (Observations: 2, Buses: [KA-101, KA-204], Priority: P1)
                                 │
Municipal Action ────────► Status: ASSIGNED ──► IN_REPAIR ──► REPAIRED_PENDING_REVERIFY
                                 │
Future Bus C passes ─────► AUTONOMOUS RE-VERIFICATION PASS:
                                 ├── Defect Gone ──► Status: RESOLVED (Closed-Loop Verified)
                                 └── Defect Persists ──► Status: REOPENED (Escalated to P1)
```

---

## 🚦 Quick Start Guide

### 1. Backend Service (`backend/`)
```bash
cd backend
python -m venv venv
# On Windows: venv\Scripts\activate
pip install -r requirements.txt
python seed_data.py          # Seeds 4-bus fleet and multi-bus persistent issue scenarios
python main.py               # Starts FastAPI on http://localhost:8000
```

### 2. GIS Dashboard (`dashboard/`)
```bash
cd dashboard
cmd /c npm install
cmd /c npm run dev           # Opens dashboard on http://localhost:5173
```

### 3. Edge-AI Service (`edge-ai/`)
```bash
cd edge-ai
pip install -r requirements.txt
python sample_generator.py    # Generates synthetic road video + GPS trace
python main.py                # Runs edge detection with Quality Gate & emitter
```

---

## 🎯 4-Step SIH Live Presentation Demo Flow

The GIS dashboard includes a dedicated **SIH LIVE DEMO** toolbar:

1. **Step 1: Bus A Detects**: Bus KA-101 detects a new pothole on *Outer Ring Road (R-17)*. An issue `#ISS-1042` appears in **Reported** status.
2. **Step 2: Bus B Fuses**: Bus KA-204 traverses the same coordinates. System fuses the observation into `#ISS-1042`, shows 2 confirming buses, and escalates priority to **P1 Immediate**.
3. **Step 3: Municipality Marks Repaired**: Authority logs repair; status transitions to **Repaired (Pending Re-verify)**.
4. **Step 4: Future Bus Pass**:
   - **Scenario 4A (Clean Road)**: Bus KA-308 scans coordinates. Defect absent -> Auto-transitions to **RESOLVED (Self-Verified)**.
   - **Scenario 4B (Persistent Defect)**: Bus KA-308 scans coordinates. Defect detected -> Auto-transitions to **REOPENED / ESCALATED**.

---

## ❓ Critical Judge Q&A Guide

**Q1: Isn't this just YOLO?**  
> *"YOLO is an off-the-shelf detection model; we do not claim YOLO as our innovation. Our innovation is the intelligence layer around it: Quality-aware edge processing, road-segment map matching, multi-bus evidence fusion into persistent physical issues, priority ranking, and closed-loop repair re-verification."*

**Q2: What happens if the AI makes a false positive?**  
> *"Single detections are never treated as ground truth. Nagar Netra requires multi-bus temporal confirmation, quality gate filtering, and spatial clustering before an issue is escalated to critical priority."*

**Q3: How does the system handle internet loss?**  
> *"The edge device uses an offline SQLite queue with a store-and-forward engine. When cellular coverage drops in tunnels or dead zones, events queue locally and flush automatically upon reconnection."*

**Q4: Why buses instead of drones or dedicated inspection vans?**  
> *"Dedicated inspection vehicles are expensive and infrequent. Buses traverse entire city arterial networks multiple times every day, turning existing municipal transport into an ambient, zero-incremental-hardware sensing grid."*

**Q5: What happens after repair?**  
> *"Issues cannot simply be closed manually. Future bus passes autonomously scan the coordinates. If the defect is gone, it is marked Resolved; if it persists, it is automatically reopened and escalated."*

---

## 👥 Team Code_Mantra (SIH 2026)
*Nagar Netra — Evidence-Fused & Self-Verifying Urban Intelligence Grid*

