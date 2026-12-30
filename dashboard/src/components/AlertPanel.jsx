import React from 'react';
import { ShieldAlert, MapPin } from 'lucide-react';

export default function AlertPanel({ issues = [], onSelectIssue, selectedIssue }) {
  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'Critical':
        return (
          <span style={{ background: '#fee2e2', color: '#b91c1c', border: '1px solid #fecaca', padding: '2px 7px', borderRadius: '999px', fontSize: '0.65rem', fontWeight: 700 }}>
            Critical
          </span>
        );
      case 'High':
        return (
          <span style={{ background: '#fef3c7', color: '#b45309', border: '1px solid #fde68a', padding: '2px 7px', borderRadius: '999px', fontSize: '0.65rem', fontWeight: 700 }}>
            High
          </span>
        );
      case 'Medium':
        return (
          <span style={{ background: '#dbeafe', color: '#1d4ed8', border: '1px solid #bfdbfe', padding: '2px 7px', borderRadius: '999px', fontSize: '0.65rem', fontWeight: 700 }}>
            Medium
          </span>
        );
      default:
        return (
          <span style={{ background: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0', padding: '2px 7px', borderRadius: '999px', fontSize: '0.65rem', fontWeight: 700 }}>
            Low
          </span>
        );
    }
  };

  return (
    <div
      className="card"
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}
    >
      {/* Panel Header */}
      <div
        style={{
          padding: '14px 16px',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldAlert size={18} color="var(--accent-teal)" />
          <h2 style={{ fontSize: '0.92rem', fontWeight: 700 }}>Issue List</h2>
        </div>
        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>
          {issues.length} shown
        </span>
      </div>

      {/* Issue Feed */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          maxHeight: '520px'
        }}
      >
        {issues.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            No issues match the selected filters.
          </div>
        ) : (
          issues.map((issue) => {
            const isSelected = selectedIssue && selectedIssue.id === issue.id;
            const isResolved = issue.status === 'Resolved';

            return (
              <div
                key={issue.id}
                onClick={() => onSelectIssue(issue)}
                style={{
                  background: isSelected ? 'var(--accent-teal-soft)' : '#ffffff',
                  border: isSelected ? '1px solid var(--accent-teal)' : '1px solid var(--border-color)',
                  borderRadius: '10px',
                  padding: '12px',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                    <strong style={{ color: 'var(--accent-teal)', fontSize: '0.8rem' }}>{issue.id}</strong>
                    <span className="badge">{issue.type}</span>
                  </div>
                  {getPriorityBadge(issue.priority)}
                </div>

                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <MapPin size={13} color="var(--text-muted)" />
                  {issue.location}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.73rem', color: 'var(--text-secondary)', marginTop: '6px' }}>
                  <span>
                    Conf: <strong>{issue.confidence}%</strong> · Quality: <strong>{issue.quality_score}%</strong>
                  </span>
                  <span
                    style={{
                      fontWeight: 700,
                      color: isResolved ? 'var(--status-resolved)' : 'var(--status-high)'
                    }}
                  >
                    {issue.status}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
