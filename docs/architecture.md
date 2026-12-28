# NAGAR NETRA — Technical Architecture & Telemetry Specification

> **SIH 2026 (Problem Statement SIH26124)**  
> **Nagar Netra — Evidence-Fused & Self-Verifying Urban Intelligence Grid**  
> **Team**: `Code_Mantra` | **Category**: `Software` | **Theme**: `Smart Automation`  

---

## 1. System Philosophy: Beyond Simple Detection

Traditional AI road monitoring operates on naive 1-to-1 event mapping:
```
Camera Frame ──► YOLO Detection ──► Alert ──► Citizen Dashboard (High Noise & False Positives)
```

**Nagar Netra** introduces the **Persistent Physical Issue Model** with **Multi-Bus Evidence Fusion**:
```
Bus A Pass (KA-101) ──┐
Bus B Pass (KA-204) ──┼──► Multi-Bus Evidence Fusion ──► Persistent Issue #1042 ──► Priority Engine ──► Closed-Loop Re-verification
Bus C Pass (KA-308) ──┘    (Spatial Cluster ~35m)        (Fused History & Trend)
```

---

## 2. Multi-Bus Evidence Fusion Engine Mechanics

### Spatial Association & Map Matching
- **Haversine Distance Threshold**: $\Delta d \le 35\text{ m}$. Observations of the same defect category within 35 meters along a road segment map to the same physical issue.
- **Road Segment Matching**: Binds coordinates to municipal arterial identifiers (e.g. `Outer Ring Road (R-17)`).

### Fused Confidence Score
$$\text{Confidence}_{\text{fused}} = \min\left(0.99, \, 0.7 \cdot C_{\text{current}} + 0.3 \cdot (C_{\text{new}} \cdot Q) + 0.02 \cdot (N_{\text{buses}} - 1)\right)$$
where $Q$ is the Quality Gate score ($0.3 \le Q \le 1.0$) and $N_{\text{buses}}$ is the number of distinct confirming vehicles.

### Priority Engine
Priority is calculated dynamically using a multi-factor matrix:
$$\text{Priority} = f(\text{Severity}, \, \text{Independent Confirmations}, \, \text{Persistence Count}, \, \text{Traffic Density}, \, \text{Deterioration Trend})$$
- **P1 Immediate**: $\ge 3$ independent buses OR Critical severity OR $\ge 6$ observations.
- **P2 High**: $\ge 2$ independent buses OR High severity.
- **P3 Scheduled**: Recurring observations awaiting multi-bus confirmation.
- **P4 Monitor**: Isolated first-time low-confidence observations.

---

## 3. Database Schema Design

```
+-------------------------------------------------------------------------------+
|                                    issues                                     |
+-------------------------------------------------------------------------------+
| id                      | VARCHAR(50) PRIMARY KEY (e.g. "ISS-1042")           |
| issue_type              | VARCHAR(50) (pothole, missing_signage, etc.)        |
| road_segment            | VARCHAR(100) ("Outer Ring Road (R-17)")             |
| lat, lon                | DOUBLE PRECISION (Cluster Centroid)                 |
| status                  | VARCHAR(40) (REPORTED, ASSIGNED, IN_REPAIR,         |
|                         |  REPAIRED_PENDING_REVERIFY, RESOLVED, REOPENED)     |
| severity                | VARCHAR(20) (LOW, MEDIUM, HIGH, CRITICAL)           |
| priority                | VARCHAR(30) (P1_IMMEDIATE, P2_HIGH, P3, P4)         |
| fused_confidence        | FLOAT                                               |
| observations_count      | INTEGER                                             |
| confirming_buses_json   | TEXT (JSON: ["BUS-KA-101", "BUS-KA-204"])           |
| recurrence              | VARCHAR(50) ("First Observed", "Persistent Defect") |
| deterioration_trend     | VARCHAR(50) ("DETERIORATING", "STABLE", "IMPROVING")|
| assigned_department     | VARCHAR(100) (e.g. "BBMP Road Infrastructure Cell") |
| reverify_history_json   | TEXT (JSON audit trail of re-verification runs)     |
+-------------------------------------------------------------------------------+
                                         │ 1
                                         │
                                         │ N
+----------------------------------------▼--------------------------------------+
|                                    events                                     |
+-------------------------------------------------------------------------------+
| id                      | INTEGER PRIMARY KEY AUTOINCREMENT                   |
| issue_id                | VARCHAR(50) REFERENCES issues(id)                   |
| bus_id                  | VARCHAR(50) REFERENCES buses(id)                    |
| event_type              | VARCHAR(50)                                         |
| confidence              | FLOAT                                               |
| quality_score           | FLOAT (0.3 to 1.0 from Quality Gate)                |
| timestamp               | TIMESTAMP WITH TIME ZONE                            |
| lat, lon                | DOUBLE PRECISION                                    |
| snapshot_path           | TEXT                                                |
| details_json            | TEXT (Bounding box, vehicle density, OCR plate)     |
+-------------------------------------------------------------------------------+
```

---

## 4. Edge-AI Quality Gate

To prevent corrupted or degraded frames from skewing municipal priorities, the onboard detector executes a dual-metric Quality Gate:
1. **Motion Blur Filter**: Evaluates Laplacian variance $\sigma^2 = \text{Var}(\nabla^2 I)$. If $\sigma^2 < 50$, quality is down-weighted for vibration/motion blur.
2. **Luminance Filter**: Calculates mean frame luminance $\bar{L}$. If $\bar{L} < 40$ (night / underpass) or $\bar{L} > 230$ (solar glare), detections require multi-bus corroboration.

---

## 5. Closed-Loop Re-verification State Machine

```
   [BUS DETECTS]
         │
         ▼
     REPORTED ──────► ASSIGNED ──────► IN_REPAIR
                                           │
                                           ▼
                               REPAIRED_PENDING_REVERIFY
                                           │
                        ┌──────────────────┴──────────────────┐
                        │ Next Bus Route Pass at Coordinates  │
                        ▼                                     ▼
                [Clean Surface]                       [Defect Persists]
                        │                                     │
                        ▼                                     ▼
                    RESOLVED                               REOPENED
            (Closed-Loop Complete)                  (Escalated to P1 Priority)
```

