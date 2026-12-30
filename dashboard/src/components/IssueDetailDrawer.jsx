import React from 'react';
import { X, MapPin, Calendar, ClipboardList, CheckCircle2 } from 'lucide-react';
import { ISSUE_STATUSES } from '../utils/mockData';

export default function IssueDetailDrawer({ issue, onClose, onUpdateStatus }) {
  if (!issue) return null;

  const handleStatusChange = (e) => {
    const newStatus = e.target.value;
    if (onUpdateStatus) onUpdateStatus(issue.id, newStatus);
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        right: 0,
        bottom: 0,
        width: '100%',
        maxWidth: '460px',
        background: '#ffffff',
        boxShadow: '-8px 0 30px rgba(15, 23, 42, 0.14)',
        borderLeft: '1px solid var(--border-color)',
        zIndex: 2500,
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '16px 20px',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#f8fafc'
        }}
      >
        <div>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>
            {issue.id} · {issue.type}
          </h2>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            {issue.location}
          </p>
        </div>

        <button
          onClick={onClose}
          aria-label="Close issue detail panel"
          style={{
            background: '#ffffff',
            border: '1px solid var(--border-color)',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            padding: '6px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <X size={18} />
        </button>
      </div>

      {/* Body */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Editable Status Dropdown */}
        <div style={{ background: '#f8fafc', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '14px' }}>
          <label
            htmlFor="issue-status-select"
            style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '8px' }}
          >
            <CheckCircle2 size={14} color="var(--accent-teal)" />
            Issue Status
          </label>
          <select
            id="issue-status-select"
            className="filter-select"
            value={issue.status}
            onChange={handleStatusChange}
            style={{ width: '100%' }}
          >
            {ISSUE_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        {/* Key Metrics */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
          <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Priority</div>
            <div style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '4px' }}>
              {issue.priority}
            </div>
          </div>

          <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Confidence</div>
            <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--accent-teal)', marginTop: '4px' }}>
              {issue.confidence}%
            </div>
          </div>

          <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Quality Score</div>
            <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '4px' }}>
              {issue.quality_score}%
            </div>
          </div>
        </div>

        {/* Metadata */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            <MapPin size={15} color="var(--accent-teal)" />
            <span>
              GPS: <strong>{issue.latitude.toFixed(5)}, {issue.longitude.toFixed(5)}</strong>
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            <Calendar size={15} color="var(--accent-teal)" />
            <span>
              Logged: <strong>{new Date(issue.created_at).toLocaleDateString()}</strong>
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            <ClipboardList size={15} color="var(--accent-teal)" style={{ marginTop: '2px', flexShrink: 0 }} />
            <span>{issue.description}</span>
          </div>
        </div>

        {/* Observations */}
        <div>
          <h3 style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '8px' }}>
            Observations ({issue.observations.length})
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {issue.observations.map((obs) => (
              <div
                key={obs.id}
                style={{
                  background: '#f8fafc',
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                  padding: '10px 12px',
                  fontSize: '0.76rem'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, color: 'var(--text-primary)' }}>
                  <span>{obs.id}</span>
                  <span>
                    Conf: {obs.confidence}% · Quality: {obs.quality_score}%
                  </span>
                </div>
                <div style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>
                  {obs.note}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  {new Date(obs.timestamp).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
