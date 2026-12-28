import React from 'react';
import { Activity } from 'lucide-react';
import StatusBadge from '../components/common/StatusBadge';

export default function SystemHealth() {
  return (
    <section aria-label="System Health">
      <div className="nn-page-header">
        <div>
          <h3 className="nn-page-heading">System Health</h3>
          <p className="nn-page-description">
            Operational readiness of backend services, edge-AI nodes, and data pipelines.
          </p>
        </div>
        <StatusBadge status="warning" label="Checks Not Connected" />
      </div>

      <div className="nn-card">
        <div className="nn-map-placeholder">
          <div className="nn-placeholder-icon" aria-hidden="true">
            <Activity size={24} />
          </div>
          <h4 className="nn-placeholder-title">Health Monitoring Placeholder</h4>
          <p className="nn-placeholder-desc">
            Live API latency, database status, and edge-AI device heartbeats will be wired
            here in a subsequent phase.
          </p>
        </div>
      </div>
    </section>
  );
}
