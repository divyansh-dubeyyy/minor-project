// Illustrative Sample Data for Nagar Netra (Data Science Minor Project)
// NOTE: All issues, coordinates, scores, and observations below are synthetic
// illustrative sample data around Indore, Madhya Pradesh — not real-world detections.

export const DATA_SOURCE_LABEL = 'Illustrative Sample Data';

export const ISSUE_TYPES = [
  'Pothole',
  'Garbage',
  'Waterlogging',
  'Broken Streetlight',
  'Road Damage',
  'Faded Road Marking'
];

export const ISSUE_PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];

export const ISSUE_STATUSES = ['Active', 'Resolved'];

const INDORE_LOCATIONS = [
  { name: 'AB Road, Vijay Nagar', lat: 22.7533, lon: 75.8937 },
  { name: 'MG Road, Rajwada', lat: 22.7185, lon: 75.8554 },
  { name: 'Ring Road, Bhawarkuan', lat: 22.6921, lon: 75.8673 },
  { name: 'Sapna Sangeeta Road', lat: 22.6998, lon: 75.8756 },
  { name: 'Palasia Square', lat: 22.7244, lon: 75.8839 },
  { name: 'Geeta Bhawan Square', lat: 22.7166, lon: 75.8845 },
  { name: 'Annapurna Road', lat: 22.6975, lon: 75.8348 },
  { name: 'RNT Marg', lat: 22.7162, lon: 75.8689 },
  { name: 'Khandwa Road, IT Park', lat: 22.6812, lon: 75.8768 },
  { name: 'Nipania Main Road', lat: 22.7689, lon: 75.9125 },
  { name: 'MR-10 Road, Scheme 54', lat: 22.7614, lon: 75.8856 },
  { name: 'Patnipura Square', lat: 22.7429, lon: 75.8751 },
  { name: 'LIG Square', lat: 22.7358, lon: 75.8891 },
  { name: 'Rajendra Nagar Main Rd', lat: 22.6774, lon: 75.8261 },
  { name: 'Airport Road, Kalani Nagar', lat: 22.7242, lon: 75.8152 },
  { name: 'Bhanwarkua Main Road', lat: 22.6945, lon: 75.8629 },
  { name: 'Saket Nagar Road', lat: 22.7145, lon: 75.8998 },
  { name: 'Khajrana Main Road', lat: 22.7347, lon: 75.9082 },
  { name: 'Sudama Nagar Sector D', lat: 22.6942, lon: 75.8309 },
  { name: 'Pipliyahana Square', lat: 22.7073, lon: 75.9038 }
];

const DESCRIPTIONS_BY_TYPE = {
  Pothole: 'Localized asphalt cavity observed in the active driving lane.',
  Garbage: 'Uncollected roadside waste accumulation obstructing the shoulder.',
  Waterlogging: 'Standing rainwater pooling near the curb due to slow drainage.',
  'Broken Streetlight': 'Non-functioning streetlight pole reducing nighttime visibility.',
  'Road Damage': 'Cracked and uneven pavement surface requiring patchwork.',
  'Faded Road Marking': 'Worn lane divider and zebra crossing paint with low contrast.'
};

const OBSERVATION_NOTES = [
  'Initial illustrative sample record logged.',
  'Follow-up visual check noted similar condition.',
  'Condition confirmed during routine corridor review.',
  'Secondary verification entry added to sample log.'
];

function buildDeterministicIssues() {
  const issues = [];
  // Deterministic anchor date: 2026-12-28T09:00:00.000Z
  const anchorMs = Date.parse('2026-12-28T09:00:00.000Z');
  const dayMs = 86400000;

  for (let i = 0; i < 40; i++) {
    const id = `NN-${String(i + 1).padStart(3, '0')}`;
    const type = ISSUE_TYPES[i % ISSUE_TYPES.length];
    const locBase = INDORE_LOCATIONS[i % INDORE_LOCATIONS.length];

    // Small deterministic offset so all 40 coordinates are unique
    const pass = Math.floor(i / INDORE_LOCATIONS.length);
    const latOffset = pass * 0.0032 + ((i % 5) - 2) * 0.0009;
    const lonOffset = pass * 0.0028 + ((i % 4) - 1.5) * 0.0011;
    const latitude = Number((locBase.lat + latOffset).toFixed(5));
    const longitude = Number((locBase.lon + lonOffset).toFixed(5));

    const priority = ISSUE_PRIORITIES[(i * 3 + Math.floor(i / 4)) % ISSUE_PRIORITIES.length];
    const status = i % 3 === 0 ? 'Resolved' : 'Active';

    const confidence = 68 + ((i * 7) % 31); // 68..98
    const quality_score = 62 + ((i * 11) % 36); // 62..97

    // Spread dates across ~6 weeks (42 days)
    const daysAgo = 42 - i;
    const createdMs = anchorMs - daysAgo * dayMs - (i % 6) * 3600000;
    const created_at = new Date(createdMs).toISOString();

    const obsCount = 2 + (i % 3); // strictly 2, 3, or 4 observations
    const observations = [];
    for (let j = 0; j < obsCount; j++) {
      const obsMs = createdMs + j * (18 * 3600000 + (i % 5) * 1200000);
      observations.push({
        id: `${id}-OBS-${j + 1}`,
        timestamp: new Date(obsMs).toISOString(),
        note: OBSERVATION_NOTES[(i + j) % OBSERVATION_NOTES.length],
        confidence: Math.min(100, Math.max(0, confidence - (obsCount - 1 - j) * 2)),
        quality_score: Math.min(100, Math.max(0, quality_score - (obsCount - 1 - j) * 1))
      });
    }

    issues.push({
      id,
      type,
      latitude,
      longitude,
      priority,
      status,
      confidence,
      quality_score,
      created_at,
      location: pass === 0 ? locBase.name : `${locBase.name} (Sector ${pass + 1})`,
      description: `${DESCRIPTIONS_BY_TYPE[type]} (Illustrative sample record #${i + 1}.)`,
      observations
    });
  }

  return issues;
}

export const INITIAL_ISSUES = buildDeterministicIssues();

export function cloneIssues(issues = INITIAL_ISSUES) {
  return issues.map((issue) => ({
    ...issue,
    observations: issue.observations.map((obs) => ({ ...obs }))
  }));
}

export function computeAnalytics(issues = []) {
  const safeIssues = Array.isArray(issues) ? issues : [];
  const total_issues = safeIssues.length;
  const resolved_issues = safeIssues.filter((i) => i.status === 'Resolved').length;
  const active_issues = total_issues - resolved_issues;

  const avg_confidence = total_issues
    ? Number(
        (
          safeIssues.reduce((sum, i) => sum + (Number(i.confidence) || 0), 0) /
          total_issues
        ).toFixed(1)
      )
    : 0;

  const avg_quality_score = total_issues
    ? Number(
        (
          safeIssues.reduce((sum, i) => sum + (Number(i.quality_score) || 0), 0) /
          total_issues
        ).toFixed(1)
      )
    : 0;

  const priority_breakdown = { Low: 0, Medium: 0, High: 0, Critical: 0 };
  const status_breakdown = { Active: 0, Resolved: 0 };
  const type_breakdown = {};

  ISSUE_TYPES.forEach((t) => {
    type_breakdown[t] = 0;
  });

  safeIssues.forEach((issue) => {
    if (priority_breakdown[issue.priority] !== undefined) {
      priority_breakdown[issue.priority] += 1;
    }
    if (status_breakdown[issue.status] !== undefined) {
      status_breakdown[issue.status] += 1;
    }
    if (type_breakdown[issue.type] !== undefined) {
      type_breakdown[issue.type] += 1;
    }
  });

  return {
    total_issues,
    active_issues,
    resolved_issues,
    resolution_rate: total_issues
      ? Number(((resolved_issues / total_issues) * 100).toFixed(1))
      : 0,
    avg_confidence,
    avg_quality_score,
    priority_breakdown,
    status_breakdown,
    type_breakdown
  };
}
