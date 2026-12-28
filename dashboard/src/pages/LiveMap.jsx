import React from 'react';
import { Map as MapIcon } from 'lucide-react';
import StatusBadge from '../components/common/StatusBadge';

export default function LiveMap() {
  return (
    <section aria-label="Live GIS">
      <div className="nn-page-header">
        <div>
          <h3 className="nn-page-heading">Live GIS</h3>
          <p className="nn-page-description">
            Dedicated geospatial command view for road corridors, issues, and transit fleet.
          </p>
        </div>
        <StatusBadge status="warning" label="Awaiting GIS Integration" />
      </div>

      <div className="nn-card">
        <div className="nn-map-placeholder" style={{ minHeight: '460px' }}>
          <div className="nn-placeholder-icon" aria-hidden="true">
            <MapIcon size={24} />
          </div>
          <h4 className="nn-placeholder-title">GIS Map Not Yet Integrated</h4>
          <p className="nn-placeholder-desc">
            This page is a placeholder for the live GIS canvas, layer toggles, and spatial
            filtering controls. No live map data is rendered in this build.
          </p>
        </div>
      </div>
    </section>
  );
}
