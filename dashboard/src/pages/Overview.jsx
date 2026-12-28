import React from 'react';
import {
  AlertTriangle,
  Bus,
  CheckCircle2,
  Map as MapIcon,
  ShieldAlert,
} from 'lucide-react';
import MetricCard from '../components/common/MetricCard';
import StatusBadge from '../components/common/StatusBadge';

export default function Overview() {
  return (
    <section aria-label="Overview dashboard">
      <div className="nn-page-header">
        <div>
          <h3 className="nn-page-heading">Command Center Overview</h3>
          <p className="nn-page-description">
            Structural shell for Nagar Netra 2.0. Live telemetry and API data are not connected yet.
          </p>
        </div>
        <StatusBadge status="accent" label="UI Foundation" />
      </div>

      <div className="nn-kpi-grid">
        <MetricCard
          label="Active Urban Issues (Placeholder)"
          value="--"
          icon={AlertTriangle}
          status="neutral"
          statusLabel="No Feed"
          description="Pending issues API"
        />
        <MetricCard
          label="Critical P1 Alerts (Placeholder)"
          value="--"
          icon={ShieldAlert}
          status="critical"
          statusLabel="Awaiting Data"
          description="Pending priority stream"
        />
        <MetricCard
          label="Active Bus Fleet (Placeholder)"
          value="--"
          icon={Bus}
          status="warning"
          statusLabel="Pending GPS"
          description="Pending fleet endpoint"
        />
        <MetricCard
          label="Resolved & Verified (Placeholder)"
          value="--"
          icon={CheckCircle2}
          status="healthy"
          statusLabel="Placeholder"
          description="Pending lifecycle stats"
        />
      </div>

      <div className="nn-card">
        <div className="nn-card-header">
          <div>
            <h4 className="nn-card-title">GIS Map Workspace</h4>
            <p className="nn-card-subtitle">
              Awaiting GIS integration — no live map tiles or telemetry are loaded yet.
            </p>
          </div>
          <StatusBadge status="warning" label="Awaiting GIS Integration" />
        </div>

        <div className="nn-map-placeholder">
          <div className="nn-placeholder-icon" aria-hidden="true">
            <MapIcon size={24} />
          </div>
          <h5 className="nn-placeholder-title">Awaiting GIS Integration</h5>
          <p className="nn-placeholder-desc">
            This workspace is reserved for the interactive MapLibre GIS layer displaying
            persistent urban issues, fleet positions, and raw detections once connected.
          </p>
        </div>
      </div>
    </section>
  );
}
