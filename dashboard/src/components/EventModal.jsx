import React, { useState } from 'react';
import { X, Camera, Copy, Check, Cpu } from 'lucide-react';

export default function EventModal({ event, onClose }) {
  const [copied, setCopied] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  if (!event) return null;

  const handleCopyCoords = () => {
    navigator.clipboard.writeText(`${event.lat}, ${event.lon}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.7)',
      backdropFilter: 'blur(6px)',
      zIndex: 2000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px'
    }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '620px', borderRadius: '12px', overflow: 'hidden' }}>
        {/* Modal Header */}
        <div style={{ padding: '14px 20px', background: 'var(--bg-dark)', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className={`badge badge-${event.event_type}`}>
              {event.event_type.replaceAll('_', ' ')}
            </span>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Event #{event.id} • Bus {event.bus_id}
            </span>
          </div>

          <button
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Frame Snapshot Viewer */}
          <div style={{
            width: '100%',
            height: '240px',
            background: 'var(--bg-dark)',
            borderRadius: '8px',
            overflow: 'hidden',
            position: 'relative',
            border: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            {event.snapshot_url && !imgFailed ? (
              <img
                src={`http://localhost:8000${event.snapshot_url}`}
                alt="Edge Camera Snapshot"
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                onError={() => setImgFailed(true)}
              />
            ) : (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
                color: 'var(--text-muted)',
                textAlign: 'center'
              }}>
                <Camera size={32} />
                <div style={{ fontSize: '0.82rem' }}>Snapshot Placeholder</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Captured: {new Date(event.timestamp).toISOString()}</div>
              </div>
            )}

            {/* Bounding Box Overlay */}
            {event.details && event.details.bbox && (
              <div style={{
                position: 'absolute',
                top: '25%',
                left: '30%',
                width: '40%',
                height: '45%',
                border: '2px dashed var(--text-muted)',
                borderRadius: '4px',
                pointerEvents: 'none'
              }}>
                <span style={{ position: 'absolute', top: '-16px', left: '0', background: 'var(--bg-card)', color: 'var(--text-secondary)', fontSize: '9px', fontWeight: 700, padding: '1px 4px', borderRadius: '2px' }}>
                  {event.event_type.toUpperCase()} {(event.confidence * 100).toFixed(0)}%
                </span>
              </div>
            )}
          </div>

          {/* Metric Details Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div style={{ background: 'var(--bg-dark)', padding: '12px', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Detection Confidence</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                {(event.confidence * 100).toFixed(1)}%
              </div>
            </div>

            <div style={{ background: 'var(--bg-dark)', padding: '12px', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>GPS Location</div>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span>{event.lat.toFixed(5)}, {event.lon.toFixed(5)}</span>
                <button
                  onClick={handleCopyCoords}
                  style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '2px', fontSize: '0.75rem' }}
                >
                  {copied ? <Check size={14} color="#6abf80" /> : <Copy size={14} />}
                </button>
              </div>
            </div>
          </div>

          {/* Additional Details */}
          {event.details && (
            <div style={{ background: 'var(--bg-dark)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '14px' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Cpu size={13} /> Edge Metadata
              </div>

              {event.details.license_plate && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>License Plate:</span>
                  <span style={{ fontSize: '1rem', fontWeight: 800, background: 'var(--bg-card)', color: 'var(--text-primary)', padding: '4px 10px', borderRadius: '4px', border: '1px solid var(--border-color)', letterSpacing: '0.08em' }}>
                    {event.details.license_plate}
                  </span>
                </div>
              )}

              {event.details.vehicle_density && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginTop: '6px', color: 'var(--text-secondary)' }}>
                  <span>Vehicle Density:</span>
                  <strong style={{ color: 'var(--text-primary)' }}>{event.details.vehicle_density} vehicles / frame</strong>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
