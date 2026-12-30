import { INITIAL_ISSUES, ISSUE_STATUSES, cloneIssues } from './mockData.js';

// Centralized in-memory data store (Phase 2 — no backend dependencies)
let issuesStore = cloneIssues(INITIAL_ISSUES);

export function getIssues() {
  return cloneIssues(issuesStore);
}

export function getIssueById(id) {
  const found = issuesStore.find((issue) => issue.id === id);
  if (!found) return null;
  return {
    ...found,
    observations: found.observations.map((obs) => ({ ...obs }))
  };
}

export function updateIssueStatus(id, status) {
  if (!ISSUE_STATUSES.includes(status)) {
    throw new Error(`Invalid status "${status}". Expected one of: ${ISSUE_STATUSES.join(', ')}`);
  }

  let updated = null;
  issuesStore = issuesStore.map((issue) => {
    if (issue.id !== id) return issue;
    updated = { ...issue, status };
    return updated;
  });

  return updated ? getIssueById(updated.id) : null;
}

export function resetSampleData() {
  issuesStore = cloneIssues(INITIAL_ISSUES);
  return getIssues();
}
