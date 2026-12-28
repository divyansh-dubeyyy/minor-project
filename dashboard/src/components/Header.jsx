import React, { useState } from 'react';
import { Search, Bell, ChevronDown, Settings, LogOut } from 'lucide-react';

export default function Header({ onRefresh, searchQuery, setSearchQuery }) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  return (
    <header style={{ padding: '0 0 16px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative' }}>
      
      {/* Left side: Search Context */}
      <div>
        <div style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          EVIDENCE-FUSED URBAN INTELLIGENCE
        </div>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Nagar Netra
        </h2>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
          Turning Public Transport into a Smarter, Safer, Cleaner City
        </div>
      </div>

      {/* Right side: Search, Profile, Live */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        
        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 16px', width: '300px' }}>
          <Search size={16} color="var(--text-secondary)" />
          <input 
            type="text" 
            placeholder="Search issues, buses, locations..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ background: 'transparent', border: 'none', outline: 'none', color: 'var(--text-primary)', fontSize: '0.75rem', width: '100%' }}
          />
        </div>

        {/* Notifications */}
        <div style={{ position: 'relative' }}>
          <div 
            className="glass-panel glass-panel-hover" 
            onClick={() => setShowNotifications(!showNotifications)}
            style={{ padding: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
          >
            <Bell size={16} color="var(--text-primary)" />
            <div style={{ position: 'absolute', top: '8px', right: '8px', width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent-green)' }} />
          </div>
          
          {showNotifications && (
            <div className="glass-panel" style={{ position: 'absolute', top: '100%', right: '0', marginTop: '8px', width: '250px', padding: '12px', zIndex: 2000 }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, marginBottom: '8px', color: 'var(--text-primary)' }}>Notifications</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', padding: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', marginBottom: '4px' }}>
                <span style={{ color: 'var(--accent-green)', fontWeight: 600 }}>ISS-1042</span> fused 3 new observations.
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', padding: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }}>
                <span style={{ color: 'var(--status-critical)', fontWeight: 600 }}>BUS-KA-101</span> detected critical pothole.
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        <div style={{ position: 'relative' }}>
          <div 
            className="glass-panel-hover"
            onClick={() => setShowProfile(!showProfile)}
            style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', padding: '4px 8px', borderRadius: '8px' }}
          >
            <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 600 }}>
              D
            </div>
            <div>
              <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>Divyansh</div>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>Team Member</div>
            </div>
            <ChevronDown size={14} color="var(--text-secondary)" />
          </div>

          {showProfile && (
            <div className="glass-panel" style={{ position: 'absolute', top: '100%', right: '0', marginTop: '8px', width: '180px', padding: '8px', zIndex: 2000 }}>
              <button style={{ width: '100%', padding: '10px', display: 'flex', alignItems: 'center', gap: '8px', background: 'transparent', border: 'none', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '0.75rem', borderRadius: '4px' }} className="glass-panel-hover">
                <Settings size={14} /> Settings
              </button>
              <button style={{ width: '100%', padding: '10px', display: 'flex', alignItems: 'center', gap: '8px', background: 'transparent', border: 'none', color: 'var(--status-critical)', cursor: 'pointer', fontSize: '0.75rem', borderRadius: '4px' }} className="glass-panel-hover">
                <LogOut size={14} /> Log Out
              </button>
            </div>
          )}
        </div>

        <div className="glass-panel" style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '8px', marginLeft: '12px' }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-green)', animation: 'pulse-green 2s infinite' }} />
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-green)' }}>LIVE</span>
        </div>

      </div>
    </header>
  );
}
