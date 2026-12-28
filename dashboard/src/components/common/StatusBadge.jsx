import React from 'react';

const VALID_STATUSES = new Set([
  'healthy',
  'warning',
  'critical',
  'neutral',
  'accent',
]);

export default function StatusBadge({ status = 'neutral', label, showDot = true }) {
  const normalized = VALID_STATUSES.has(status) ? status : 'neutral';

  return (
    <span className={`nn-badge nn-badge--${normalized}`}>
      {showDot && <span className="nn-badge-dot" aria-hidden="true" />}
      <span>{label}</span>
    </span>
  );
}
