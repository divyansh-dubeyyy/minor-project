import React, { useState } from 'react';
import { Play, RotateCcw, AlertTriangle, ShieldAlert, Waves, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import { simulateEvent, reverifyIssue, updateIssueStatus, clearAllDemoData } from '../utils/api';

export default function SimulationBar({ onEventTriggered, onRefresh }) {
  const [loading, setLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  // DEMO FLOW STEP 1: Bus A detects pothole
  const handleStep1 = async () => {
    setLoading(true);
    try {
      const payload = {
        event_type: 'pothole',
        confidence: 0.91,
        lat: 12.925000,
        lon: 77.671000,
        bus_id: 'BUS-KA-101',
        details: { vehicle_density: 16, bbox: [180, 240, 360, 390], camera: 'front_cctv' },
        quality_score: 0.95
      };
      await simulateEvent(payload);
      setActiveStep(1);
      if (onRefresh) onRefresh();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // DEMO FLOW STEP 2: Bus B passes same location -> Evidence Fusion!
  const handleStep2 = async () => {
    setLoading(true);
    try {
      const payload = {
        event_type: 'pothole',
        confidence: 0.95,
        lat: 12.925000,
        lon: 77.671000,
        bus_id: 'BUS-KA-204',
        details: { vehicle_density: 22, bbox: [185, 235, 370, 400], camera: 'front_cctv' },
        quality_score: 0.98
      };
      await simulateEvent(payload);
      setActiveStep(2);
      if (onRefresh) onRefresh();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // DEMO FLOW STEP 3: Municipality marks Repaired (Pending Re-verify)
  const handleStep3 = async () => {
    setLoading(true);
    try {
      await updateIssueStatus('ISS-1042', 'REPAIRED_PENDING_REVERIFY', 'BBMP Road Maintenance', 'Patch completed at 10:00 AM');
      setActiveStep(3);
      if (onRefresh) onRefresh();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // DEMO FLOW STEP 4A: Bus C verifies Defect Cleared -> RESOLVED
  const handleStep4Resolved = async () => {
    setLoading(true);
    try {
      await reverifyIssue('ISS-1042', 'BUS-KA-308', false, 'Autonomous bus vision: Road smooth, defect eliminated.');
      setActiveStep(4);
      if (onRefresh) onRefresh();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // DEMO FLOW STEP 4B: Bus C verifies Defect Persists -> REOPENED
  const handleStep4Reopened = async () => {
    setLoading(true);
    try {
      await reverifyIssue('ISS-1042', 'BUS-KA-308', true, 'Autonomous bus vision: Defect still detected on road surface.');
      setActiveStep(4);
      if (onRefresh) onRefresh();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Quick event injection
  const handleQuickInject = async (type) => {
    setLoading(true);
    try {
      // predefined main routes to avoid random galleys, using exact verified road coordinates
      const routes = [
        { id: 'BUS-KA-101', lat: 12.925000, lon: 77.671000 }, // Outer Ring Road
        { id: 'BUS-KA-204', lat: 12.974000, lon: 77.607000 }, // MG Road
        { id: 'BUS-KA-308', lat: 12.935500, lon: 77.625000 }, // Koramangala 80ft Rd
        { id: 'BUS-KA-412', lat: 12.972500, lon: 77.640500 }  // Indiranagar 100ft Rd
      ];
      // Select the first route deterministically for the demo, or cycle through them based on time to avoid random behavior
      const route = routes[new Date().getSeconds() % routes.length];
      
      // No offset – use exact route coordinates
        let payload = {
          event_type: type,
          confidence: 0.92,
          lat: route.lat,
          lon: route.lon,
          bus_id: route.id,
          details: {},
          quality_score: 0.92
        };

      if (type === 'missing_signage') {
        payload.details = { sign_type: 'stop_sign', defect: 'damaged' };
      } else if (type === 'waterlogging') {
        payload.details = { water_depth_cm: 22, level: 'severe' };
      } else if (type === 'rash_driving') {
        payload.details = { license_plate: 'KA01MH7719', ocr_confidence: 0.96, incident_class: 'rash_overtaking' };
      }

      await simulateEvent(payload);
      if (onRefresh) onRefresh();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    if (window.confirm('Reset all demo events and restart?')) {
      await clearAllDemoData();
      setActiveStep(0);
      if (onRefresh) onRefresh();
    }
  };

  return (
    <div className="glass-panel" style={{
      margin: '0 16px 16px 16px',
      padding: '12px 20px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: '12px',
      background: 'rgba(255, 255, 255, 0.95)',
      border: '1px solid rgba(124, 58, 237, 0.3)'
    }}>
      {/* Live SIH Demo Flow Sequence */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <div style={{
          background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
          color: '#fff',
          padding: '4px 8px',
          borderRadius: '4px',
          fontSize: '0.72rem',
          fontWeight: 800,
          letterSpacing: '0.04em'
        }}>
          SIH LIVE DEMO:
        </div>

        <button
          disabled={loading}
          onClick={handleStep1}
          style={{
            background: activeStep === 1 ? 'linear-gradient(135deg, #2563eb, #3b82f6)' : 'var(--bg-dark)',
            color: activeStep === 1 ? '#fff' : 'var(--text-secondary)',
            border: activeStep === 1 ? '1px solid #60a5fa' : '1px solid var(--border-color)',
            padding: '5px 10px',
            borderRadius: '4px',
            fontSize: '0.72rem',
            fontWeight: 700,
            cursor: 'pointer'
          }}
        >
          1. Bus A Detects
        </button>

        <ArrowRight size={12} color="var(--text-muted)" />

        <button
          disabled={loading}
          onClick={handleStep2}
          style={{
            background: activeStep === 2 ? 'linear-gradient(135deg, #7c3aed, #a855f7)' : 'var(--bg-dark)',
            color: activeStep === 2 ? '#fff' : 'var(--text-secondary)',
            border: activeStep === 2 ? '1px solid #c084fc' : '1px solid var(--border-color)',
            padding: '5px 10px',
            borderRadius: '4px',
            fontSize: '0.72rem',
            fontWeight: 700,
            cursor: 'pointer'
          }}
        >
          2. Bus B Fuses (P1)
        </button>

        <ArrowRight size={12} color="var(--text-muted)" />

        <button
          disabled={loading}
          onClick={handleStep3}
          style={{
            background: activeStep === 3 ? 'linear-gradient(135deg, #d97706, #f59e0b)' : 'var(--bg-dark)',
            color: activeStep === 3 ? '#fff' : 'var(--text-secondary)',
            border: activeStep === 3 ? '1px solid #fbbf24' : '1px solid var(--border-color)',
            padding: '5px 10px',
            borderRadius: '4px',
            fontSize: '0.72rem',
            fontWeight: 700,
            cursor: 'pointer'
          }}
        >
          3. Repair Marked
        </button>

        <ArrowRight size={12} color="var(--text-muted)" />

        <button
          disabled={loading}
          onClick={handleStep4Resolved}
          style={{
            background: 'rgba(16, 185, 129, 0.15)',
            color: '#34d399',
            border: '1px solid #10b981',
            padding: '5px 10px',
            borderRadius: '4px',
            fontSize: '0.72rem',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '3px'
          }}
        >
          <CheckCircle2 size={12} /> 4A. Re-verify Clean
        </button>

        <button
          disabled={loading}
          onClick={handleStep4Reopened}
          style={{
            background: 'rgba(239, 68, 68, 0.15)',
            color: '#f87171',
            border: '1px solid #ef4444',
            padding: '5px 10px',
            borderRadius: '4px',
            fontSize: '0.72rem',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '3px'
          }}
        >
          <XCircle size={12} /> 4B. Re-verify Failed
        </button>
      </div>

      {/* Quick Injection Tools */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Quick Ingest:</span>

        <button
          disabled={loading}
          onClick={() => handleQuickInject('missing_signage')}
          style={{
            background: 'transparent',
            border: '1px solid var(--border-color)',
            color: 'var(--text-secondary)',
            padding: '4px 8px',
            borderRadius: '4px',
            fontSize: '0.7rem',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          Signage
        </button>

        <button
          disabled={loading}
          onClick={() => handleQuickInject('waterlogging')}
          style={{
            background: 'transparent',
            border: '1px solid var(--border-color)',
            color: 'var(--text-secondary)',
            padding: '4px 8px',
            borderRadius: '4px',
            fontSize: '0.7rem',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          Waterlog
        </button>

        <button
          disabled={loading}
          onClick={() => handleQuickInject('rash_driving')}
          style={{
            background: 'transparent',
            border: '1px solid var(--border-color)',
            color: 'var(--text-secondary)',
            padding: '4px 8px',
            borderRadius: '4px',
            fontSize: '0.7rem',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          ANPR
        </button>

        <button
          onClick={handleReset}
          title="Reset Demo Data"
          style={{
            background: 'transparent',
            border: '1px solid var(--border-color)',
            color: 'var(--text-muted)',
            padding: '4px 8px',
            borderRadius: '4px',
            fontSize: '0.7rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '3px'
          }}
        >
          <RotateCcw size={11} /> Reset
        </button>
      </div>
    </div>
  );
}

