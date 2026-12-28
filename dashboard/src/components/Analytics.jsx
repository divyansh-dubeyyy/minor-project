import React from 'react';
import { Layers, Activity, CheckCircle2, RotateCcw, Bus, ShieldAlert, Navigation } from 'lucide-react';

export default function Analytics({ analyticsData, buses, onSelectIssue, issues }) {
  if (!analyticsData) return null;

  const metricCardStyle = {
    padding: '12px',
    background: 'var(--bg-card)',
    borderRadius: '6px',
    border: '1px solid var(--border-color)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between'
  };

  const labelStyle = {
    fontSize: '0.7rem',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    fontWeight: 700
  };

  const valueStyle = {
    fontSize: '1.25rem',
    fontWeight: 800,
    color: 'var(--text-primary)',
    marginTop: '4px'
  };

  // Get active high-priority issues
  const activeIssues = (issues || []).filter(i => 
    i.status !== 'RESOLVED' && 
    (i.priority === 'P1_IMMEDIATE' || i.priority === 'P2_HIGH')
  ).slice(0, 5); // top 5

  return (
    <div style={{ padding: '0', display: 'flex', flexDirection: 'column', gap: '16px', height: '100%', overflowY: 'auto' }}>
      
      {/* SYSTEM OVERVIEW */}
      <div className="glass-panel" style={{ padding: '16px', border: 'none', background: 'transparent' }}>
        <h3 style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-secondary)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          System Overview
        </h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          <div style={metricCardStyle}>
            <div style={labelStyle}>Persistent Issues</div>
            <div style={valueStyle}>{analyticsData.total_issues}</div>
          </div>
          
          <div style={metricCardStyle}>
            <div style={labelStyle}>Raw Events</div>
            <div style={{...valueStyle, color: 'var(--text-muted)'}}>{analyticsData.total_events}</div>
          </div>

          <div style={metricCardStyle}>
            <div style={labelStyle}>Fusion Effic.</div>
            <div style={{...valueStyle, color: 'var(--status-resolved)'}}>{analyticsData.duplicate_reduction_ratio}%</div>
          </div>

          <div style={metricCardStyle}>
            <div style={labelStyle}>Active Fleet</div>
            <div style={{...valueStyle, color: 'var(--accent)'}}>{analyticsData.active_buses} / {buses ? buses.length : 0}</div>
          </div>
        </div>
      </div>

      {/* NEEDS ATTENTION */}
      <div className="glass-panel" style={{ padding: '16px', border: 'none', background: 'transparent', flex: 1 }}>
        <h3 style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--status-high)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <ShieldAlert size={14} /> Needs Attention
        </h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {activeIssues.length > 0 ? activeIssues.map(issue => (
            <div 
              key={issue.id}
              onClick={() => onSelectIssue && onSelectIssue(issue)}
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                borderLeft: `3px solid ${issue.priority === 'P1_IMMEDIATE' ? 'var(--status-critical)' : 'var(--status-high)'}`,
                borderRadius: '4px',
                padding: '10px 12px',
                cursor: 'pointer',
                transition: 'background 0.2s ease'
              }}
              onMouseOver={(e) => e.currentTarget.style.background = 'var(--bg-card-hover)'}
              onMouseOut={(e) => e.currentTarget.style.background = 'var(--bg-card)'}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <span style={{ fontSize: '0.65rem', fontWeight: 800, color: issue.priority === 'P1_IMMEDIATE' ? 'var(--status-critical)' : 'var(--status-high)' }}>
                  {issue.priority === 'P1_IMMEDIATE' ? 'CRITICAL' : 'HIGH'}
                </span>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>#{issue.id}</span>
              </div>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {issue.issue_type.replace('_', ' ').toUpperCase()}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Navigation size={10} /> {issue.road_segment}
              </div>
            </div>
          )) : (
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic', padding: '8px' }}>
              No critical active issues.
            </div>
          )}
        </div>
      </div>

      {/* FLEET STATUS */}
      <div className="glass-panel" style={{ padding: '16px', border: 'none', background: 'transparent' }}>
        <h3 style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-secondary)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Bus size={14} /> Fleet Status
        </h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {(buses || []).map(bus => (
            <div key={bus.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 8px', background: 'var(--bg-card)', borderRadius: '4px', border: '1px solid var(--border-color)' }}>
              <span style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'monospace' }}>{bus.id}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: bus.status === 'active' ? 'var(--status-resolved)' : 'var(--text-muted)' }}></span>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{bus.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
