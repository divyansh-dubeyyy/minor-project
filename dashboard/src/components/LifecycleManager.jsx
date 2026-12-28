import React, { useState } from 'react';
import { GitFork, CheckCircle2, Clock, AlertTriangle, ArrowRight, Wrench, ShieldCheck, Bus } from 'lucide-react';

const COLUMNS = [
  { id: 'REPORTED', title: '1. Detected & Reported', color: '#f87171', desc: 'Newly observed by bus cameras, awaiting dispatch' },
  { id: 'ASSIGNED', title: '2. Assigned', color: '#fbbf24', desc: 'Assigned to municipal road/traffic department' },
  { id: 'IN_REPAIR', title: '3. In Repair', color: '#60a5fa', desc: 'Work order executed on ground' },
  { id: 'REPAIRED_PENDING_REVERIFY', title: '4. Repaired (Await Bus Pass)', color: '#c084fc', desc: 'Contractor reports done; awaiting autonomous bus re-check' },
  { id: 'RESOLVED', title: '5. Closed-Loop Verified', color: '#34d399', desc: 'Future bus pass verified road is clean and smooth' }
];

export default function LifecycleManager({ issues, onSelectIssue }) {
  const [filterType, setFilterType] = useState('all');

  const filteredIssues = issues.filter(iss => {
    if (filterType === 'all') return true;
    return iss.issue_type === filterType;
  });

  const getIssuesForColumn = (colId) => {
    if (colId === 'RESOLVED') {
      return filteredIssues.filter(i => i.status === 'RESOLVED' || i.status === 'REOPENED');
    }
    return filteredIssues.filter(i => i.status === colId);
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: '16px', overflow: 'hidden' }}>
      {/* Header & Concept Explanation */}
      <div className="glass-panel" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <GitFork size={20} color="#c084fc" />
            <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>
              Nagar Netra Closed-Loop Issue Lifecycle
            </h2>
            <span style={{ fontSize: '0.7rem', background: 'rgba(124, 58, 237, 0.15)', color: '#c084fc', padding: '2px 8px', borderRadius: '4px', fontWeight: 700 }}>
              Detect → Verify → Track → Prioritize → Repair → Re-verify
            </span>
          </div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Unlike generic alert dashboards, an issue is never simply marked closed by hand. Future bus sensor passes must independently confirm the defect is fixed.
          </p>
        </div>

        {/* Filter Pills */}
        <div style={{ display: 'flex', gap: '6px' }}>
          {['all', 'pothole', 'damaged_road', 'missing_signage', 'waterlogging'].map(cat => (
            <button
              key={cat}
              onClick={() => setFilterType(cat)}
              style={{
                background: filterType === cat ? '#3b82f6' : 'var(--bg-dark)',
                color: filterType === cat ? '#fff' : 'var(--text-muted)',
                border: '1px solid var(--border-color)',
                padding: '4px 10px',
                borderRadius: '4px',
                fontSize: '0.72rem',
                fontWeight: 600,
                cursor: 'pointer',
                textTransform: 'capitalize'
              }}
            >
              {cat.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Kanban Board Columns */}
      <div style={{
        flex: 1,
        display: 'grid',
        gridTemplateColumns: 'repeat(5, 1fr)',
        gap: '12px',
        overflowX: 'auto',
        overflowY: 'hidden'
      }}>
        {COLUMNS.map(col => {
          const colIssues = getIssuesForColumn(col.id);
          return (
            <div
              key={col.id}
              className="glass-panel"
              style={{
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                overflow: 'hidden',
                borderTop: `3px solid ${col.color}`
              }}
            >
              {/* Column Title */}
              <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {col.title}
                  </span>
                  <span style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    background: 'var(--bg-dark)',
                    padding: '2px 8px',
                    borderRadius: '10px',
                    color: col.color,
                    border: '1px solid var(--border-color)'
                  }}>
                    {colIssues.length}
                  </span>
                </div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '4px', lineHeight: 1.3 }}>
                  {col.desc}
                </div>
              </div>

              {/* Column Cards */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {colIssues.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '24px 10px', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                    No issues in this stage
                  </div>
                ) : (
                  colIssues.map(issue => (
                    <div
                      key={issue.id}
                      onClick={() => onSelectIssue(issue)}
                      style={{
                        background: 'var(--bg-dark)',
                        border: issue.status === 'REOPENED' ? '1px solid #ef4444' : '1px solid var(--border-color)',
                        borderRadius: '6px',
                        padding: '10px',
                        cursor: 'pointer',
                        transition: 'all 0.15s'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                        <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#60a5fa' }}>
                          #{issue.id}
                        </span>
                        <span className={`badge badge-${issue.issue_type}`} style={{ fontSize: '0.65rem' }}>
                          {issue.issue_type.replace('_', ' ')}
                        </span>
                      </div>

                      <div style={{ fontSize: '0.74rem', color: 'var(--text-primary)', fontWeight: 600, marginBottom: '4px' }}>
                        {issue.road_segment}
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '8px' }}>
                        <span>{(issue.fused_confidence * 100).toFixed(0)}% conf</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                          <Bus size={10} /> {issue.confirming_buses ? issue.confirming_buses.length : 1} buses ({issue.observations_count} obs)
                        </span>
                      </div>

                      {issue.status === 'REOPENED' && (
                        <div style={{ marginTop: '6px', background: 'rgba(239, 68, 68, 0.2)', color: '#fca5a5', padding: '3px 6px', borderRadius: '4px', fontSize: '0.66rem', fontWeight: 700, textAlign: 'center' }}>
                          ⚠️ RE-VERIFICATION FAILED: PERSISTENT
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
