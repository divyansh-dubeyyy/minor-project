import React from 'react';
import { Bus } from 'lucide-react';
import StatusBadge from '../components/common/StatusBadge';

export default function Fleet() {
  return (
    <section aria-label="Fleet Monitoring">
      <div className="nn-page-header">
        <div>
          <h3 className="nn-page-heading">Fleet Monitoring</h3>
          <p className="nn-page-description">
            Monitor connected public transit buses, route coverage, and edge-camera status.
          </p>
        </div>
        <StatusBadge status="neutral" label="Placeholder" />
      </div>

      <div className="nn-card">
        <div className="nn-map-placeholder">
          <div className="nn-placeholder-icon" aria-hidden="true">
            <Bus size={24} />
          </div>
          <h4 className="nn-placeholder-title">Fleet Telemetry Awaiting Integration</h4>
          <p className="nn-placeholder-desc">
            Active bus rosters, route assignments, and last-seen GPS heartbeats will appear
            here when connected to the backend fleet endpoint.
          </p>
        </div>
      </div>
    </section>
  );
}
