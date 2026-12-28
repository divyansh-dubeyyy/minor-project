import React, { useState } from 'react';
import { Camera, ShieldAlert, Navigation, Bus, GitFork, Layers } from 'lucide-react';

export default function AlertPanel({ issues = [], events = [], onSelectIssue, onSelectEvent, selectedIssue, selectedEvent }) {
  const [viewMode, setViewMode] = useState('issues'); // 'issues' or 'raw_events'
  const [filterType, setFilterType] = useState('all');

  const filteredIssues = issues.filter(iss => {
    if (filterType === 'all') return true;
    return iss.issue_type === filterType;
  });

  const filteredEvents = events.filter(ev => {
    if (filterType === 'all') return true;
    if (filterType === 'pothole') return ev.event_type === 'pothole';
    if (filterType === 'missing_signage') return ev.event_type === 'missing_signage';
    if (filterType === 'waterlogging') return ev.event_type === 'waterlogging';
    if (filterType === 'anpr') return ['rash_driving', 'hit_and_run'].includes(ev.event_type);
    return true;
  });

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'P1_IMMEDIATE':
        return <span style={{ background: '#ef4444', color: '#ffffff', padding: '2px 6px', borderRadius: '4px', fontSize: '0.68rem', fontWeight: 800 }}>P1 IMMEDIATE</span>;
      case 'P2_HIGH':
        return <span style={{ background: '#f59e0b', color: '#ffffff', padding: '2px 6px', borderRadius: '4px', fontSize: '0.68rem', fontWeight: 800 }}>P2 HIGH</span>;
      case 'P3_SCHEDULED':
        return <span style={{ background: '#3b82f6', color: '#ffffff', padding: '2px 6px', borderRadius: '4px', fontSize: '0.68rem', fontWeight: 700 }}>P3 SCHEDULED</span>;
      default:
        return <span style={{ background: '#9ca3af', color: '#ffffff', padding: '2px 6px', borderRadius: '4px', fontSize: '0.68rem', fontWeight: 700 }}>P4 MONITOR</span>;
    }
  };

  return (
    <div className="glass-panel" style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Panel Header */}
      <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldAlert size={18} color="#c084fc" />
          <h2 style={{ fontSize: '0.92rem', fontWeight: 800 }}>Urban Intelligence Feed</h2>
        </div>

        {/* View Mode Toggle: Issues vs Raw */}
        <div style={{ display: 'flex', background: 'var(--bg-dark)', borderRadius: '6px', padding: '2px', border: '1px solid var(--border-color)' }}>
          <button
            onClick={() => setViewMode('issues')}
            style={{
              padding: '3px 8px',
              borderRadius: '4px',
              border: 'none',
              fontSize: '0.7rem',
              fontWeight: 700,
              cursor: 'pointer',
              background: viewMode === 'issues' ? '#7c3aed' : 'transparent',
              color: viewMode === 'issues' ? '#fff' : 'var(--text-muted)'
            }}
          >
            Issues ({issues.length})
          </button>
          <button
            onClick={() => setViewMode('raw_events')}
            style={{
              padding: '3px 8px',
              borderRadius: '4px',
              border: 'none',
              fontSize: '0.7rem',
              fontWeight: 700,
              cursor: 'pointer',
              background: viewMode === 'raw_events' ? '#2563eb' : 'transparent',
              color: viewMode === 'raw_events' ? '#fff' : 'var(--text-muted)'
            }}
          >
            Raw Stream ({events.length})
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div style={{ padding: '8px 14px', borderBottom: '1px solid var(--border-color)', display: 'flex', gap: '6px', overflowX: 'auto' }}>
        {[
          { id: 'all', label: 'All' },
          { id: 'pothole', label: 'Potholes' },
          { id: 'missing_signage', label: 'Signage' },
          { id: 'waterlogging', label: 'Waterlogging' },
          { id: 'anpr', label: 'ANPR' }
        ].map(btn => (
          <button
            key={btn.id}
            onClick={() => setFilterType(btn.id)}
            style={{
              padding: '4px 12px',
              borderRadius: '16px',
              border: filterType === btn.id ? '1px solid #3b82f6' : '1px solid rgba(255, 255, 255, 0.1)',
              fontSize: '0.72rem',
              fontWeight: 600,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              background: filterType === btn.id ? '#3b82f6' : 'transparent',
              color: filterType === btn.id ? '#ffffff' : 'rgba(255, 255, 255, 0.6)'
            }}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* List Feed */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '12px', alignContent: 'start' }}>
        {viewMode === 'issues' ? (
          /* PERSISTENT ISSUES VIEW (Nagar Netra Novelty) */
          filteredIssues.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              No persistent issues match the selected filter.
            </div>
          ) : (
            filteredIssues.map(issue => {
              const isSelected = selectedIssue && selectedIssue.id === issue.id;
              const busCount = issue.confirming_buses ? issue.confirming_buses.length : 1;

              return (
                <div
                  key={issue.id}
                  onClick={() => onSelectIssue(issue)}
                  style={{
                    background: isSelected ? 'rgba(124, 58, 237, 0.2)' : 'rgba(255, 255, 255, 0.03)',
                    border: isSelected ? '1px solid #a855f7' : '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '12px',
                    padding: '12px',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <strong style={{ color: '#60a5fa', fontSize: '0.82rem' }}>#{issue.id}</strong>
                      <span className={`badge badge-${issue.issue_type}`} style={{ fontSize: '0.65rem' }}>
                        {issue.issue_type.replace('_', ' ')}
                      </span>
                    </div>
                    {getPriorityBadge(issue.priority)}
                  </div>

                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                    {issue.road_segment}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '6px', fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                    <span>Fused Conf: <strong style={{ color: '#34d399' }}>{(issue.fused_confidence * 100).toFixed(0)}%</strong></span>
                    <span style={{ color: 'var(--text-muted)' }}>Status: <strong>{issue.status.replace('_', ' ')}</strong></span>
                  </div>

                  <div style={{
                    marginTop: '8px',
                    padding: '4px 8px',
                    background: 'rgba(37, 99, 235, 0.08)',
                    borderRadius: '4px',
                    border: '1px solid rgba(59, 130, 246, 0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '0.7rem',
                    color: '#93c5fd'
                  }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Bus size={11} /> {busCount} Confirming Bus{busCount > 1 ? 'es' : ''}
                    </span>
                    <span>{issue.observations_count} Observations</span>
                  </div>
                </div>
              );
            })
          )
        ) : (
          /* RAW TELEMETRY VIEW */
          filteredEvents.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              No raw telemetry events recorded.
            </div>
          ) : (
            filteredEvents.map(ev => {
              const isSelected = selectedEvent && selectedEvent.id === ev.id;
              return (
                <div
                  key={ev.id}
                  onClick={() => onSelectEvent(ev)}
                  style={{
                    background: isSelected ? 'rgba(59, 130, 246, 0.2)' : 'rgba(255, 255, 255, 0.03)',
                    border: isSelected ? '1px solid #3b82f6' : '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '12px',
                    padding: '10px 12px',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span className={`badge badge-${ev.event_type}`} style={{ fontSize: '0.65rem' }}>
                      {ev.event_type.replaceAll('_', ' ')}
                    </span>
                    <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                      {new Date(ev.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                  </div>

                  <div style={{ fontSize: '0.76rem', color: 'var(--text-primary)', marginTop: '4px' }}>
                    Conf: {(ev.confidence * 100).toFixed(0)}% • Quality: {((ev.quality_score || 1.0) * 100).toFixed(0)}%
                  </div>

                  {ev.issue_id && (
                    <div style={{ fontSize: '0.7rem', color: '#c084fc', marginTop: '4px' }}>
                      ↳ Fused into Issue #{ev.issue_id}
                    </div>
                  )}

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '6px', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    <span><Navigation size={10} /> {ev.lat.toFixed(4)}, {ev.lon.toFixed(4)}</span>
                    <span><Bus size={10} /> {ev.bus_id}</span>
                  </div>
                </div>
              );
            })
          )
        )}
      </div>
    </div>
  );
}

