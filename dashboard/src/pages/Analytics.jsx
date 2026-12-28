import React from 'react';
import { BarChart3 } from 'lucide-react';
import StatusBadge from '../components/common/StatusBadge';

export default function Analytics() {
  return (
    <section aria-label="Analytics">
      <div className="nn-page-header">
        <div>
          <h3 className="nn-page-heading">Analytics & Insights</h3>
          <p className="nn-page-description">
            Corridor trends, defect distributions, and resolution SLA performance.
          </p>
        </div>
        <StatusBadge status="neutral" label="Placeholder" />
      </div>

      <div className="nn-card">
        <div className="nn-map-placeholder">
          <div className="nn-placeholder-icon" aria-hidden="true">
            <BarChart3 size={24} />
          </div>
          <h4 className="nn-placeholder-title">Analytics Workspace Placeholder</h4>
          <p className="nn-placeholder-desc">
            Charts and corridor summaries will be populated here once connected to the
            analytics API. No synthetic metrics are displayed.
          </p>
        </div>
      </div>
    </section>
  );
}
