import React, { useState, useEffect } from 'react';
import {
  X, CheckCircle, AlertTriangle, RefreshCw, Bus, Clock,
  Calendar, Building2, Wrench, ShieldAlert, ArrowRight, ExternalLink
} from 'lucide-react';
import { fetchIssueDetail, updateIssueStatus, reverifyIssue } from '../utils/api';

export default function IssueDetailDrawer({ issueId, onClose, onIssueUpdated }) {
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [reverifyNotes, setReverifyNotes] = useState('');

  const loadDetails = async () => {
    if (!issueId) return;
    setLoading(true);
    try {
      const data = await fetchIssueDetail(issueId);
      setIssue(data);
    } catch (e) {
      console.error('Error fetching issue detail:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetails();
  }, [issueId]);

  if (!issueId) return null;

  const handleStatusChange = async (newStatus) => {
    setActionLoading(true);
    try {
      const updated = await updateIssueStatus(issue.id, newStatus, issue.assigned_department || 'BBMP Central Works', 'Updated from command dashboard');
      setIssue(prev => ({ ...prev, status: updated.status }));
      if (onIssueUpdated) onIssueUpdated();
    } catch (e) {
      console.error('Status update failed:', e);
    } finally {
      setActionLoading(false);
    }
  };

  const handleReverify = async (defectDetected) => {
    setActionLoading(true);
    try {
      const busId = 'BUS-KA-412';
      const notes = defectDetected
        ? 'Defect still detected on road surface by autonomous bus vision pass. Reopening issue.'
        : 'Surface smooth. Zero defects detected on bus route pass. Closed-loop verified resolved.';
      
      const updated = await reverifyIssue(issue.id, busId, defectDetected, notes);
      if (updated) {
        setIssue(updated);
      } else {
        await loadDetails();
      }
      if (onIssueUpdated) onIssueUpdated();
    } catch (e) {
      console.error('Re-verification failed:', e);
    } finally {
      setActionLoading(false);
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'P1_IMMEDIATE': return '#ef4444';
      case 'P2_HIGH': return '#f59e0b';
      case 'P3_SCHEDULED': return '#3b82f6';
      default: return '#10b981';
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'REPORTED':
        return <span style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '3px 8px', borderRadius: '4px', fontSize: '0.72rem', fontWeight: 700 }}>REPORTED</span>;
      case 'ASSIGNED':
        return <span style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24', border: '1px solid rgba(245, 158, 11, 0.3)', padding: '3px 8px', borderRadius: '4px', fontSize: '0.72rem', fontWeight: 700 }}>ASSIGNED</span>;
      case 'IN_REPAIR':
        return <span style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#60a5fa', border: '1px solid rgba(59, 130, 246, 0.3)', padding: '3px 8px', borderRadius: '4px', fontSize: '0.72rem', fontWeight: 700 }}>IN REPAIR</span>;
      case 'REPAIRED_PENDING_REVERIFY':
        return <span style={{ background: 'rgba(168, 85, 247, 0.15)', color: '#c084fc', border: '1px solid rgba(168, 85, 247, 0.3)', padding: '3px 8px', borderRadius: '4px', fontSize: '0.72rem', fontWeight: 700 }}>REPAIRED (PENDING RE-VERIFY)</span>;
      case 'RESOLVED':
        return <span style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#34d399', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '3px 8px', borderRadius: '4px', fontSize: '0.72rem', fontWeight: 700 }}>RESOLVED (SELF-VERIFIED)</span>;
      case 'REOPENED':
        return <span style={{ background: 'rgba(220, 38, 38, 0.2)', color: '#fca5a5', border: '1px solid #ef4444', padding: '3px 8px', borderRadius: '4px', fontSize: '0.72rem', fontWeight: 800 }}>REOPENED / ESCALATED</span>;
      default:
        return <span style={{ padding: '3px 8px', borderRadius: '4px', fontSize: '0.72rem' }}>{status}</span>;
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      right: 0,
      bottom: 0,
      width: '100%',
      maxWidth: '680px',
      background: 'rgba(17, 17, 19, 0.98)',
      backdropFilter: 'blur(16px)',
      boxShadow: '-8px 0 32px rgba(0, 0, 0, 0.7)',
      borderLeft: '1px solid var(--border-color)',
      zIndex: 2500,
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden'
    }}>
      {/* Header */}
      <div style={{
        padding: '16px 20px',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'rgba(255, 255, 255, 0.8)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
            width: '32px',
            height: '32px',
            borderRadius: '6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 800,
            fontSize: '0.85rem'
          }}>
            #
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h2 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                {issue ? issue.id : issueId}
              </h2>
              {issue && getStatusBadge(issue.status)}
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {issue ? issue.road_segment : 'Loading road segment...'}
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            padding: '6px',
            borderRadius: '4px'
          }}
        >
          <X size={20} />
        </button>
      </div>

      {/* Drawer Body */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {loading || !issue ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            <RefreshCw size={24} className="spin" />
            <div style={{ marginTop: '8px', fontSize: '0.85rem' }}>Fusing multi-bus evidence...</div>
          </div>
        ) : (
          <>
            {/* Top Metrics Banner */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '10px'
            }}>
              <div style={{ background: 'var(--bg-card)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Action Priority</div>
                <div style={{ fontSize: '1rem', fontWeight: 800, color: getPriorityColor(issue.priority), marginTop: '4px' }}>
                  {issue.priority.replace('_', ' ')}
                </div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Severity: {issue.severity}
                </div>
              </div>

              <div style={{ background: 'var(--bg-card)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Fused Confidence</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#60a5fa', marginTop: '4px' }}>
                  {(issue.fused_confidence * 100).toFixed(0)}%
                </div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Trend: {issue.deterioration_trend}
                </div>
              </div>

              <div style={{ background: 'var(--bg-card)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Confirming Buses</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#a855f7', marginTop: '4px' }}>
                  {issue.confirming_buses.length} buses
                </div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  {issue.observations_count} total observations
                </div>
              </div>
            </div>

            {/* Novelty Card: Evidence Fusion Summary */}
            <div style={{
              background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.08), rgba(124, 58, 237, 0.08))',
              border: '1px solid rgba(124, 58, 237, 0.25)',
              borderRadius: '8px',
              padding: '14px'
            }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#c084fc', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ShieldAlert size={14} /> Multi-Bus Evidence Fusion Engine
              </div>
              <p style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                This is a <strong>single persistent physical issue</strong> tracked across continuous bus journeys. Repeated passes by
                different public transit buses (<strong>{issue.confirming_buses.join(', ')}</strong>) automatically fused into Issue #{issue.id},
                eliminating duplicate reports and establishing historical deterioration.
              </p>
            </div>

            {/* Multi-Bus Observation Feed */}
            <div>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span>Multi-Bus Observation Gallery ({issue.evidence_items ? issue.evidence_items.length : 0})</span>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>GPS: {issue.lat.toFixed(5)}, {issue.lon.toFixed(5)}</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {issue.evidence_items && issue.evidence_items.length > 0 ? (
                  issue.evidence_items.map((ev, idx) => (
                    <div key={idx} style={{
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '6px',
                      padding: '10px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ background: 'var(--bg-dark)', padding: '6px 8px', borderRadius: '4px', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Bus size={13} color="#60a5fa" />
                          <span style={{ fontSize: '0.75rem', fontWeight: 700 }}>{ev.bus_id}</span>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.76rem', fontWeight: 600 }}>
                            Confidence: <strong style={{ color: '#34d399' }}>{(ev.confidence * 100).toFixed(0)}%</strong>
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginLeft: '8px' }}>
                              Quality Gate: {(ev.quality_score * 100).toFixed(0)}%
                            </span>
                          </div>
                          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                            {new Date(ev.timestamp).toLocaleString()}
                          </div>
                        </div>
                      </div>

                      <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                        Obs #{idx + 1}
                      </div>
                    </div>
                  ))
                ) : (
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>No individual raw frames recorded.</div>
                )}
              </div>
            </div>

            {/* Closed-Loop Repair Re-verification Workflow */}
            <div style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              padding: '16px'
            }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Wrench size={15} color="#fbbf24" /> Closed-Loop Municipal Action & Re-verification
              </div>
              <p style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                Municipal teams report repairs, but issues are <strong>only resolved when future bus sensor passes independently verify</strong> that the defect is gone.
              </p>

              {/* Status Transition Action Buttons */}
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
                <button
                  disabled={actionLoading}
                  onClick={() => handleStatusChange('ASSIGNED')}
                  style={{
                    background: issue.status === 'ASSIGNED' ? '#f59e0b' : 'transparent',
                    color: issue.status === 'ASSIGNED' ? '#fff' : 'var(--text-secondary)',
                    border: '1px solid var(--border-color)',
                    padding: '6px 12px',
                    borderRadius: '4px',
                    fontSize: '0.74rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  1. Assign Department
                </button>

                <button
                  disabled={actionLoading}
                  onClick={() => handleStatusChange('IN_REPAIR')}
                  style={{
                    background: issue.status === 'IN_REPAIR' ? '#3b82f6' : 'transparent',
                    color: issue.status === 'IN_REPAIR' ? '#fff' : 'var(--text-secondary)',
                    border: '1px solid var(--border-color)',
                    padding: '6px 12px',
                    borderRadius: '4px',
                    fontSize: '0.74rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  2. Mark In Repair
                </button>

                <button
                  disabled={actionLoading}
                  onClick={() => handleStatusChange('REPAIRED_PENDING_REVERIFY')}
                  style={{
                    background: issue.status === 'REPAIRED_PENDING_REVERIFY' ? '#8b5cf6' : 'transparent',
                    color: issue.status === 'REPAIRED_PENDING_REVERIFY' ? '#fff' : 'var(--text-secondary)',
                    border: '1px solid var(--border-color)',
                    padding: '6px 12px',
                    borderRadius: '4px',
                    fontSize: '0.74rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  3. Repaired (Await Bus Pass)
                </button>
              </div>

              {/* Live Bus Re-verification Trigger */}
              <div style={{
                background: 'var(--bg-dark)',
                border: '1px dashed rgba(168, 85, 247, 0.4)',
                borderRadius: '6px',
                padding: '12px'
              }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#c084fc', marginBottom: '6px' }}>
                  🚌 Simulate Next Bus Route Pass at this Location:
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    disabled={actionLoading}
                    onClick={() => handleReverify(false)}
                    style={{
                      flex: 1,
                      background: 'rgba(16, 185, 129, 0.2)',
                      border: '1px solid #10b981',
                      color: '#34d399',
                      padding: '8px',
                      borderRadius: '6px',
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    ✓ Defect Cleared → RESOLVED
                  </button>

                  <button
                    disabled={actionLoading}
                    onClick={() => handleReverify(true)}
                    style={{
                      flex: 1,
                      background: 'rgba(239, 68, 68, 0.2)',
                      border: '1px solid #ef4444',
                      color: '#f87171',
                      padding: '8px',
                      borderRadius: '6px',
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    ✗ Defect Still Present → REOPEN & ESCALATE
                  </button>
                </div>
              </div>

              {/* Re-verification History Log */}
              {issue.reverify_history && issue.reverify_history.length > 0 && (
                <div style={{ marginTop: '14px' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '6px' }}>
                    Re-verification Audit Trail:
                  </div>
                  {issue.reverify_history.map((h, i) => (
                    <div key={i} style={{
                      fontSize: '0.72rem',
                      background: 'var(--bg-dark)',
                      padding: '6px 10px',
                      borderRadius: '4px',
                      border: '1px solid var(--border-color)',
                      marginBottom: '4px',
                      display: 'flex',
                      justifyContent: 'space-between'
                    }}>
                      <span>{h.bus_id}: {h.notes}</span>
                      <strong style={{ color: h.result === 'SUCCESS' ? '#34d399' : '#f87171' }}>{h.result}</strong>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
