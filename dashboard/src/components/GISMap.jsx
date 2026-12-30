import React, { useEffect, useRef } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Plus, Minus, Focus } from 'lucide-react';

function getMarkerColor(issue) {
  if (issue.status === 'Resolved') return '#059669';
  switch (issue.priority) {
    case 'Critical':
      return '#dc2626';
    case 'High':
      return '#d97706';
    case 'Medium':
      return '#2563eb';
    default:
      return '#0d9488';
  }
}

function getMarkerSymbol(type) {
  switch (type) {
    case 'Pothole':
      return 'P';
    case 'Garbage':
      return 'G';
    case 'Waterlogging':
      return 'W';
    case 'Broken Streetlight':
      return 'L';
    case 'Road Damage':
      return 'R';
    case 'Faded Road Marking':
      return 'M';
    default:
      return 'I';
  }
}

function createIssueElement(issue) {
  const color = getMarkerColor(issue);
  const symbol = issue.status === 'Resolved' ? '✓' : getMarkerSymbol(issue.type);
  const opacity = issue.status === 'Resolved' ? '0.88' : '1';

  const el = document.createElement('div');
  el.className = 'custom-issue-marker';
  el.dataset.issueId = issue.id;
  el.dataset.status = issue.status;
  el.style.zIndex = issue.status === 'Resolved' ? '500' : '1000';
  el.title = `${issue.id} · ${issue.type} (${issue.status})`;

  el.innerHTML = `
    <div style="
      background: ${issue.status === 'Resolved' ? '#ecfdf5' : '#ffffff'};
      width: 28px;
      height: 28px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 3px solid ${color};
      font-size: 12px;
      color: ${color};
      font-weight: 800;
      cursor: pointer;
      opacity: ${opacity};
      box-shadow: 0 2px 8px rgba(15, 23, 42, 0.25);
      transition: transform 0.15s ease, box-shadow 0.15s ease;
    ">
      ${symbol}
    </div>
  `;
  return el;
}

const OSM_STYLE = {
  version: 8,
  sources: {
    'osm-standard': {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '&copy; OpenStreetMap contributors'
    }
  },
  layers: [
    {
      id: 'osm-standard-layer',
      type: 'raster',
      source: 'osm-standard',
      minzoom: 0,
      maxzoom: 19
    }
  ]
};

export default function GISMap({ issues = [], onSelectIssue, selectedIssue, focusTrigger }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const issuesMarkersRef = useRef([]);

  // Indore, Madhya Pradesh center
  const defaultCenter = [75.868, 22.72];
  const defaultZoom = 12;

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: OSM_STYLE,
      center: defaultCenter,
      zoom: defaultZoom
    });

    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    issuesMarkersRef.current.forEach((m) => m.remove());
    issuesMarkersRef.current = [];

    issues.forEach((issue) => {
      const el = createIssueElement(issue);
      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([issue.longitude, issue.latitude])
        .addTo(map);

      marker.issueId = issue.id;
      el.onclick = () => {
        if (onSelectIssue) onSelectIssue(issue);
      };

      issuesMarkersRef.current.push(marker);
    });
  }, [issues, onSelectIssue]);

  useEffect(() => {
    issuesMarkersRef.current.forEach((m) => {
      const markerContent = m.getElement()?.firstElementChild;
      if (!markerContent) return;
      if (selectedIssue && m.issueId === selectedIssue.id) {
        markerContent.style.boxShadow = '0 0 0 4px rgba(13, 148, 136, 0.38)';
        markerContent.style.transform = 'scale(1.18)';
      } else {
        markerContent.style.boxShadow = '0 2px 8px rgba(15, 23, 42, 0.25)';
        markerContent.style.transform = 'scale(1)';
      }
    });
  }, [selectedIssue, issues]);

  useEffect(() => {
    if (selectedIssue && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo({
        center: [selectedIssue.longitude, selectedIssue.latitude],
        zoom: 14.5,
        duration: 750
      });
    }
  }, [selectedIssue?.id, focusTrigger]);

  const handleZoomIn = () => mapInstanceRef.current?.zoomIn();
  const handleZoomOut = () => mapInstanceRef.current?.zoomOut();
  const handleRecenter = () =>
    mapInstanceRef.current?.flyTo({ center: defaultCenter, zoom: defaultZoom, duration: 750 });

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: '360px' }}>
      <div ref={mapContainerRef} style={{ width: '100%', height: '100%' }} />

      {/* Custom Zoom Controls */}
      <div
        style={{
          position: 'absolute',
          bottom: '16px',
          right: '16px',
          zIndex: 1000,
          display: 'flex',
          flexDirection: 'column',
          gap: '4px'
        }}
      >
        <button
          onClick={handleZoomIn}
          aria-label="Zoom in"
          className="card"
          style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-primary)' }}
        >
          <Plus size={16} />
        </button>
        <button
          onClick={handleZoomOut}
          aria-label="Zoom out"
          className="card"
          style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-primary)' }}
        >
          <Minus size={16} />
        </button>
        <button
          onClick={handleRecenter}
          aria-label="Recenter map"
          className="card"
          style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-primary)', marginTop: '4px' }}
        >
          <Focus size={16} />
        </button>
      </div>
    </div>
  );
}
