export const MOCK_ISSUES = [
  {
    id: "ISS-1042",
    issue_type: "pothole",
    road_segment: "Outer Ring Road (R-17)",
    lat: 12.915500,
    lon: 77.685400,
    status: "REPORTED",
    severity: "CRITICAL",
    priority: "P1_IMMEDIATE",
    fused_confidence: 0.96,
    observations_count: 7,
    confirming_buses: ["BUS-KA-101", "BUS-KA-204", "BUS-KA-308"],
    first_detected_at: new Date(Date.now() - 4 * 86400000).toISOString(),
    latest_observation_at: new Date(Date.now() - 15 * 60000).toISOString(),
    recurrence: "Persistent Defect",
    deterioration_trend: "DETERIORATING",
    assigned_department: "BBMP Road Infrastructure Cell",
    repair_notes: "Multiple bus passes report severe asphalt cavity."
  },
  {
    id: "ISS-1043",
    issue_type: "missing_signage",
    road_segment: "MG Road Arterial (R-04)",
    lat: 12.972500,
    lon: 77.595600,
    status: "ASSIGNED",
    severity: "MEDIUM",
    priority: "P2_HIGH",
    fused_confidence: 0.88,
    observations_count: 3,
    confirming_buses: ["BUS-KA-101", "BUS-KA-412"],
    first_detected_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    latest_observation_at: new Date(Date.now() - 2 * 3600000).toISOString(),
    recurrence: "Recurring",
    deterioration_trend: "STABLE",
    assigned_department: "Traffic Engineering Dept - Zone 1",
    repair_notes: "Work order #ENG-489 assigned."
  },
  {
    id: "ISS-1044",
    issue_type: "damaged_road",
    road_segment: "Hosur Expressway (R-09)",
    lat: 12.890400,
    lon: 77.640200,
    status: "REPAIRED_PENDING_REVERIFY",
    severity: "MEDIUM",
    priority: "P2_HIGH",
    fused_confidence: 0.91,
    observations_count: 4,
    confirming_buses: ["BUS-KA-204", "BUS-KA-308"],
    first_detected_at: new Date(Date.now() - 6 * 86400000).toISOString(),
    latest_observation_at: new Date(Date.now() - 5 * 3600000).toISOString(),
    recurrence: "Recurring",
    deterioration_trend: "STABLE",
    assigned_department: "NHAI Highway Maintenance",
    repair_notes: "Patch reported completed. Awaiting bus re-check."
  },
  {
    id: "ISS-1045",
    issue_type: "waterlogging",
    road_segment: "Koramangala 80ft Rd (R-12)",
    lat: 12.935100,
    lon: 77.615800,
    status: "REPORTED",
    severity: "HIGH",
    priority: "P1_IMMEDIATE",
    fused_confidence: 0.93,
    observations_count: 2,
    confirming_buses: ["BUS-KA-308"],
    first_detected_at: new Date(Date.now() - 3 * 3600000).toISOString(),
    latest_observation_at: new Date(Date.now() - 45 * 60000).toISOString(),
    recurrence: "First Observed",
    deterioration_trend: "STABLE",
    assigned_department: "Storm Water Drain Unit",
    repair_notes: "Drain choke detected causing 15cm puddle."
  },
  {
    id: "ISS-1046",
    issue_type: "pothole",
    road_segment: "Indiranagar 100ft Rd (R-02)",
    lat: 12.955500,
    lon: 77.641000,
    status: "RESOLVED",
    severity: "LOW",
    priority: "P4_MONITOR",
    fused_confidence: 0.94,
    observations_count: 5,
    confirming_buses: ["BUS-KA-412", "BUS-KA-101"],
    first_detected_at: new Date(Date.now() - 10 * 86400000).toISOString(),
    latest_observation_at: new Date(Date.now() - 86400000).toISOString(),
    recurrence: "Resolved",
    deterioration_trend: "IMPROVING",
    assigned_department: "BBMP East Zone Works",
    repair_notes: "Autonomous bus pass re-verified smooth surface."
  }
];

export const MOCK_EVENTS = [
  {
    id: 1,
    event_type: "pothole",
    confidence: 0.91,
    timestamp: new Date(Date.now() - 24 * 3600000).toISOString(),
    lat: 12.915490,
    lon: 77.685390,
    bus_id: "BUS-KA-101",
    issue_id: "ISS-1042",
    snapshot_url: null,
    details: { severity: "high", vehicle_density: 18 }
  },
  {
    id: 2,
    event_type: "pothole",
    confidence: 0.94,
    timestamp: new Date(Date.now() - 12 * 3600000).toISOString(),
    lat: 12.915510,
    lon: 77.685410,
    bus_id: "BUS-KA-204",
    issue_id: "ISS-1042",
    snapshot_url: null,
    details: { severity: "high", vehicle_density: 22 }
  },
  {
    id: 3,
    event_type: "pothole",
    confidence: 0.96,
    timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
    lat: 12.915505,
    lon: 77.685405,
    bus_id: "BUS-KA-308",
    issue_id: "ISS-1042",
    snapshot_url: null,
    details: { severity: "critical", vehicle_density: 14 }
  },
  {
    id: 4,
    event_type: "rash_driving",
    confidence: 0.95,
    timestamp: new Date(Date.now() - 25 * 60000).toISOString(),
    lat: 12.941500,
    lon: 77.634200,
    bus_id: "BUS-KA-204",
    issue_id: null,
    snapshot_url: null,
    details: {
      license_plate: "KA03MH4491",
      ocr_confidence: 0.96,
      incident_class: "hit_and_run_suspect"
    }
  }
];

export const MOCK_BUSES = [
  { id: "BUS-KA-101", bus_number: "KA-01-F-1204", route_name: "Route 101: Central Bus Terminal - MG Rd", last_lat: 12.9722, last_lon: 77.5951, status: "active" },
  { id: "BUS-KA-204", bus_number: "KA-01-F-3301", route_name: "Route 204: Outer Ring Road Expressway", last_lat: 12.9158, last_lon: 77.6852, status: "active" },
  { id: "BUS-KA-308", bus_number: "KA-05-D-8822", route_name: "Route 308: Koramangala South Tech Corridor", last_lat: 12.9354, last_lon: 77.6152, status: "active" },
  { id: "BUS-KA-412", bus_number: "KA-03-E-5510", route_name: "Route 412: Indiranagar - Whitefield Arterial", last_lat: 12.9551, last_lon: 77.6405, status: "active" }
];

export const MOCK_ANALYTICS = {
  total_events: 7,
  total_issues: 5,
  verified_issues: 5,
  active_buses: 4,
  duplicate_reduction_ratio: 28.6,
  closure_rate: 20.0,
  reopen_rate: 0.0,
  severity_breakdown: {
    CRITICAL: 1,
    HIGH: 1,
    MEDIUM: 2,
    LOW: 1
  },
  status_breakdown: {
    REPORTED: 2,
    ASSIGNED: 1,
    IN_REPAIR: 0,
    REPAIRED_PENDING_REVERIFY: 1,
    RESOLVED: 1
  },
  defect_breakdown: {
    pothole: 2,
    missing_signage: 1,
    damaged_road: 1,
    waterlogging: 1
  },
  top_congested_nodes: [
    { grid: "12.972, 77.595", score: 48 },
    { grid: "12.915, 77.685", score: 42 },
    { grid: "12.935, 77.615", score: 35 }
  ]
};
