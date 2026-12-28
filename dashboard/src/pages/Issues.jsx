import React from 'react';
import { AlertTriangle } from 'lucide-react';
import StatusBadge from '../components/common/StatusBadge';

export default function Issues() {
  return (
    <section aria-label="Issue Management">
      <div className="nn-page-header">
        <div>
          <h3 className="nn-page-heading">Issue Management</h3>
          <p className="nn-page-description">
            Track, prioritize, assign, and re-verify fused urban infrastructure issues.
          </p>
        </div>
        <StatusBadge status="neutral" label="Placeholder" />
      </div>

      <div className="nn-card">
        <div className="nn-map-placeholder">
          <div className="nn-placeholder-icon" aria-hidden="true">
            <AlertTriangle size={24} />
          </div>
          <h4 className="nn-placeholder-title">Issue Queue Awaiting API Integration</h4>
          <p className="nn-placeholder-desc">
            The issue table, lifecycle workflow actions, and evidence detail panel will be
            connected here once API integration begins.
          </p>
        </div>
      </div>
    </section>
  );
}
