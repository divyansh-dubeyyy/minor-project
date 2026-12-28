import React from 'react';
import StatusBadge from './StatusBadge';

export default function MetricCard({
  label,
  value = '--',
  icon: Icon,
  status = 'neutral',
  statusLabel = 'Awaiting Data',
  description,
}) {
  return (
    <article className="nn-metric-card">
      <div className="nn-metric-top">
        <span className="nn-metric-label">{label}</span>
        {Icon && (
          <div className="nn-metric-icon" aria-hidden="true">
            <Icon size={18} />
          </div>
        )}
      </div>

      <div className="nn-metric-value">{value}</div>

      <div className="nn-metric-footer">
        <span>{description || 'Live feed not connected yet'}</span>
        <StatusBadge status={status} label={statusLabel} />
      </div>
    </article>
  );
}
