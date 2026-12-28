import React, { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Plus, Minus, Focus } from 'lucide-react';

// Create Raw Event Marker
function createCustomElement(eventType) {
  let color = 'var(--text-secondary)';
  if (eventType === 'pothole') color = 'var(--status-critical)';
  if (eventType === 'damaged_road') color = 'var(--status-warning)';
  
  const el = document.createElement('div');
  el.className = 'custom-maplibre-marker';
  el.innerHTML = `
      <div style="
        background: var(--bg-dark);
        width: 14px;
        height: 14px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 2px solid ${color};
        cursor: pointer;
        opacity: 0.8;
      "></div>
  `;
  return el;
}

// Persistent Physical Issue Pin
function createIssueElement(issue) {
  let color = 'var(--status-info)'; // Default green/neutral
  if (issue.priority === 'P1_IMMEDIATE') color = 'var(--status-critical)'; // Red
  else if (issue.priority === 'P2_HIGH') color = 'var(--status-warning)'; // Amber

  let symbol = '⚠️';
  if (issue.issue_type === 'pothole') symbol = 'A';
  if (issue.issue_type === 'missing_signage') symbol = 'T';
  else if (issue.issue_type === 'waterlogging') symbol = 'W';
  else if (issue.issue_type === 'damaged_road') symbol = 'R';

  const busCount = issue.confirming_buses ? issue.confirming_buses.length : 1;

  const el = document.createElement('div');
  el.className = 'custom-issue-marker';
  el.style.zIndex = '1000';
  
  el.innerHTML = `
      <div style="
        position: relative;
        background: var(--bg-dark);
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 2px solid ${color};
        font-size: 13px;
        color: ${color};
        font-weight: 800;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(0,0,0,0.5);
      ">
        ${symbol}
        <span style="
          position: absolute;
          top: -4px;
          right: -8px;
          background: ${color};
          color: var(--bg-dark);
          font-size: 9px;
          font-weight: 800;
          padding: 2px 5px;
          border-radius: 12px;
          border: 1px solid var(--bg-dark);
        ">
          ${busCount}
        </span>
      </div>
  `;
  return el;
}

function createBusElement() {
  const el = document.createElement('div');
  el.className = 'custom-bus-marker';
  el.style.zIndex = '500';
  el.innerHTML = `
      <div style="
        background: var(--bg-dark);
        width: 22px;
        height: 22px;
        border-radius: 50%;
        border: 1px solid var(--accent-green);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 10px;
        cursor: pointer;
        color: var(--accent-green);
      ">
        B
      </div>
  `;
  return el;
}

export default function GISMap({ issues = [], events = [], buses = [], filters, setFilters, onSelectIssue, onSelectEvent, selectedIssue, selectedEvent, focusTrigger }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  
  const issuesMarkersRef = useRef([]);
  const eventsMarkersRef = useRef([]);
  const busesMarkersRef = useRef([]);

  const [showIssues, setShowIssues] = useState(true);
  const [showEvents, setShowEvents] = useState(false);
  const [showBuses, setShowBuses] = useState(true);
  
  const [mapStyle, setMapStyle] = useState('dark'); // 'dark' or 'satellite'

  const defaultCenter = [77.594562, 12.971598];
  const defaultZoom = 13;

  const DARK_STYLE = {
    version: 8,
    sources: {
      'osm-standard': {
        type: 'raster',
        tiles: [
          'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
        ],
        tileSize: 256,
        attribution: '&copy; OpenStreetMap contributors'
      }
    },
    layers: [{ id: 'osm-standard-layer', type: 'raster', source: 'osm-standard', minzoom: 0, maxzoom: 19 }]
  };

  const SATELLITE_STYLE = {
    version: 8,
    sources: {
      'esri-satellite': {
        type: 'raster',
        tiles: [
          'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
        ],
        tileSize: 256,
        attribution: '&copy; Esri'
      }
    },
    layers: [{ id: 'esri-satellite-layer', type: 'raster', source: 'esri-satellite', minzoom: 0, maxzoom: 22 }]
  };

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: DARK_STYLE,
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

  // Update Map Style on Toggle
  useEffect(() => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setStyle(mapStyle === 'dark' ? DARK_STYLE : SATELLITE_STYLE);
    }
  }, [mapStyle]);

  // Highlight Selected Issue Ring Effect
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    
    issuesMarkersRef.current.forEach((m) => {
      const el = m.getElement();
      const markerContent = el?.firstElementChild;
      if (markerContent) {
        if (selectedIssue && m.issueId === selectedIssue.id) {
          markerContent.style.boxShadow = '0 0 0 4px rgba(255,255,255,0.8)';
          markerContent.style.transform = 'scale(1.1)';
        } else {
          markerContent.style.boxShadow = '0 4px 12px rgba(0,0,0,0.5)';
          markerContent.style.transform = 'scale(1)';
        }
      }
    });
  }, [selectedIssue]);

  // Render Persistent Issues
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    issuesMarkersRef.current.forEach(m => m.remove());
    issuesMarkersRef.current = [];

    if (!showIssues || !issues) return;

    issues.forEach(issue => {
      const el = createIssueElement(issue);

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([issue.lon, issue.lat])
        .addTo(map);

      marker.issueId = issue.id;
      el.onclick = () => { if (onSelectIssue) onSelectIssue(issue); };

      issuesMarkersRef.current.push(marker);
    });
  }, [issues, showIssues, onSelectIssue]);

  // Render Raw Events
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    eventsMarkersRef.current.forEach(m => m.remove());
    eventsMarkersRef.current = [];

    if (!showEvents || !events) return;

    events.forEach(ev => {
      const el = createCustomElement(ev.event_type);
      
      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([ev.lon, ev.lat])
        .addTo(map);

      el.onclick = () => { if (onSelectEvent) onSelectEvent(ev); };

      eventsMarkersRef.current.push(marker);
    });
  }, [events, showEvents, onSelectEvent]);

  // Render Buses
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    busesMarkersRef.current.forEach(m => m.remove());
    busesMarkersRef.current = [];

    if (!showBuses || !buses) return;

    buses.forEach(bus => {
      if (bus.last_lat && bus.last_lon) {
        const el = createBusElement();
        
        const marker = new maplibregl.Marker({ element: el })
          .setLngLat([bus.last_lon, bus.last_lat])
          .addTo(map);

        busesMarkersRef.current.push(marker);
      }
    });
  }, [buses, showBuses]);

  // Focus on Selected Issue/Event
  useEffect(() => {
    if (selectedIssue && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo({ center: [selectedIssue.lon, selectedIssue.lat], zoom: 15.5, duration: 1000 });
    }
  }, [selectedIssue, focusTrigger]);

  useEffect(() => {
    if (selectedEvent && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo({ center: [selectedEvent.lon, selectedEvent.lat], zoom: 15.5, duration: 1000 });
    }
  }, [selectedEvent, focusTrigger]);

  // Custom Zoom Handlers
  const handleZoomIn = () => mapInstanceRef.current?.zoomIn();
  const handleZoomOut = () => mapInstanceRef.current?.zoomOut();
  const handleRecenter = () => mapInstanceRef.current?.flyTo({ center: defaultCenter, zoom: defaultZoom, duration: 1000 });

  return (
    <>
      <div ref={mapContainerRef} style={{ width: '100%', height: '100%' }} />

      {/* Map / Satellite Toggle */}
      <div className="glass-panel" style={{
        position: 'absolute',
        top: '16px',
        left: '16px',
        zIndex: 1000,
        padding: '4px',
        display: 'flex',
        gap: '4px'
      }}>
        <button
          onClick={() => setMapStyle('dark')}
          style={{
            background: mapStyle === 'dark' ? '#fff' : 'transparent',
            color: mapStyle === 'dark' ? '#000' : 'var(--text-primary)',
            border: 'none',
            padding: '6px 12px',
            borderRadius: '8px',
            fontSize: '0.75rem',
            fontWeight: 700,
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
        >
          Map
        </button>
        <button
          onClick={() => setMapStyle('satellite')}
          style={{
            background: mapStyle === 'satellite' ? '#fff' : 'transparent',
            color: mapStyle === 'satellite' ? '#000' : 'var(--text-primary)',
            border: 'none',
            padding: '6px 12px',
            borderRadius: '8px',
            fontSize: '0.75rem',
            fontWeight: 700,
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
        >
          Satellite
        </button>
      </div>

      {/* Glass Map Controls (Layers + Filters) */}
      <div className="glass-panel" style={{
        position: 'absolute',
        top: '16px',
        right: '16px',
        zIndex: 1000,
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        minWidth: '200px',
        background: 'rgba(11, 15, 14, 0.94)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        boxShadow: '0 8px 30px rgba(0, 0, 0, 0.35)'
      }}>
        
        {/* Layers Section */}
        <div>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '10px' }}>Layers</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
              Persistent Issues
              <label className="toggle-switch">
                <input type="checkbox" checked={showIssues} onChange={(e) => setShowIssues(e.target.checked)} />
                <span className="toggle-slider"></span>
              </label>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
              Bus Fleet
              <label className="toggle-switch">
                <input type="checkbox" checked={showBuses} onChange={(e) => setShowBuses(e.target.checked)} />
                <span className="toggle-slider"></span>
              </label>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
              Raw Detections
              <label className="toggle-switch">
                <input type="checkbox" checked={showEvents} onChange={(e) => setShowEvents(e.target.checked)} />
                <span className="toggle-slider"></span>
              </label>
            </label>
          </div>
        </div>

        {/* Filters Section */}
        {filters && setFilters && (
          <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '16px' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '10px' }}>Filters</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>Priority</span>
                <select 
                  value={filters.priority} 
                  onChange={e => setFilters({...filters, priority: e.target.value})}
                  style={{ background: 'rgba(0,0,0,0.4)', color: 'var(--text-primary)', border: '1px solid var(--glass-border)', borderRadius: '4px', padding: '4px', fontSize: '0.7rem', outline: 'none' }}
                >
                  <option value="All">All</option>
                  <option value="P1_IMMEDIATE">P1 (Critical)</option>
                  <option value="P2_HIGH">P2 (High)</option>
                  <option value="P3_SCHEDULED">P3 (Medium)</option>
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>Issue Type</span>
                <select 
                  value={filters.issueType} 
                  onChange={e => setFilters({...filters, issueType: e.target.value})}
                  style={{ background: 'rgba(0,0,0,0.4)', color: 'var(--text-primary)', border: '1px solid var(--glass-border)', borderRadius: '4px', padding: '4px', fontSize: '0.7rem', outline: 'none' }}
                >
                  <option value="All">All</option>
                  <option value="pothole">Pothole</option>
                  <option value="waterlogging">Waterlogging</option>
                  <option value="missing_signage">Missing Signage</option>
                  <option value="damaged_road">Damaged Road</option>
                </select>
              </div>

            </div>
          </div>
        )}
      </div>

      {/* Custom Zoom Controls */}
      <div style={{
        position: 'absolute',
        bottom: '24px',
        right: '16px',
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        gap: '4px'
      }}>
        <button onClick={handleZoomIn} className="glass-panel glass-panel-hover" style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', border: '1px solid var(--glass-border)', color: 'var(--text-primary)' }}>
          <Plus size={16} />
        </button>
        <button onClick={handleZoomOut} className="glass-panel glass-panel-hover" style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', border: '1px solid var(--glass-border)', color: 'var(--text-primary)' }}>
          <Minus size={16} />
        </button>
        <button onClick={handleRecenter} className="glass-panel glass-panel-hover" style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', border: '1px solid var(--glass-border)', color: 'var(--text-primary)', marginTop: '4px' }}>
          <Focus size={16} />
        </button>
      </div>

    </>
  );
}
