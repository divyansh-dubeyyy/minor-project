import { MOCK_EVENTS, MOCK_BUSES, MOCK_ANALYTICS, MOCK_ISSUES } from './mockData';

const BASE_URL = 'http://localhost:8000/api/v1';
const EDGE_API_KEY = import.meta.env.VITE_EDGE_API_KEY || 'bel-sih26124-secret-key-2026';

export async function fetchIssues(filters = {}) {
  try {
    const params = new URLSearchParams();
    if (filters.status) params.append('status', filters.status);
    if (filters.severity) params.append('severity', filters.severity);
    if (filters.priority) params.append('priority', filters.priority);

    const res = await fetch(`${BASE_URL}/issues?${params.toString()}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data.length ? data : MOCK_ISSUES;
  } catch (err) {
    console.warn('[API] FastAPI server offline, using fallback mock issues.', err);
    return MOCK_ISSUES;
  }
}

export async function fetchIssueDetail(issueId) {
  try {
    const res = await fetch(`${BASE_URL}/issues/${issueId}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('[API] Failed to fetch issue detail, fallback to mock.', err);
    const found = MOCK_ISSUES.find(i => i.id === issueId) || MOCK_ISSUES[0];
    return {
      ...found,
      evidence_items: MOCK_EVENTS.filter(e => e.issue_id === issueId || !e.issue_id),
      reverify_history: []
    };
  }
}

export async function updateIssueStatus(issueId, status, assignedDepartment = null, repairNotes = null) {
  try {
    const res = await fetch(`${BASE_URL}/issues/${issueId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status,
        assigned_department: assignedDepartment,
        repair_notes: repairNotes
      })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('[API] Error updating issue status fallback:', err);
    return { id: issueId, status };
  }
}

export async function reverifyIssue(issueId, busId, defectDetected, notes = null) {
  try {
    const res = await fetch(`${BASE_URL}/issues/${issueId}/reverify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bus_id: busId,
        defect_detected: defectDetected,
        observed_confidence: defectDetected ? 0.94 : 0.05,
        notes: notes
      })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('[API] Error reverifying issue fallback:', err);
    return null;
  }
}

export async function fetchEvents(filters = {}) {
  try {
    const params = new URLSearchParams();
    if (filters.event_type) params.append('event_type', filters.event_type);
    if (filters.bus_id) params.append('bus_id', filters.bus_id);

    const res = await fetch(`${BASE_URL}/events?${params.toString()}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data.length ? data : MOCK_EVENTS;
  } catch (err) {
    console.warn('[API] FastAPI server offline, using fallback mock events.', err);
    return MOCK_EVENTS;
  }
}

export async function fetchHeatmapData() {
  try {
    const res = await fetch(`${BASE_URL}/events/heatmap`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    return MOCK_EVENTS.map(ev => ({
      lat: ev.lat,
      lon: ev.lon,
      weight: ev.confidence,
      event_type: ev.event_type,
      count: 1
    }));
  }
}

export async function fetchBuses() {
  try {
    const res = await fetch(`${BASE_URL}/buses`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    return MOCK_BUSES;
  }
}

export async function fetchAnalytics() {
  try {
    const res = await fetch(`${BASE_URL}/analytics/overview`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    return MOCK_ANALYTICS;
  }
}

export async function simulateEvent(eventData) {
  try {
    const res = await fetch(`${BASE_URL}/events`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': EDGE_API_KEY
      },
      body: JSON.stringify(eventData)
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('[API] Direct simulation payload fallback.', err);
    return {
      id: Date.now(),
      ...eventData,
      timestamp: new Date().toISOString()
    };
  }
}

export async function clearAllDemoData() {
  try {
    const res = await fetch(`${BASE_URL}/events/clear`, { method: 'DELETE' });
    return await res.json();
  } catch (err) {
    console.warn('[API] Clear demo data error:', err);
    return { message: 'Offline clear' };
  }
}

