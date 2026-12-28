import React from 'react';
import { Search, Info } from 'lucide-react';

export default function Header({ searchQuery, setSearchQuery }) {
  return (
    <header
      className="card"
      style={{
        padding: '14px 18px',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>
          Nagar Netra
        </h1>
        <span className="sample-badge">
          <Info size={13} />
          Illustrative Sample Data
        </span>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '8px 12px',
          width: '100%',
          maxWidth: '320px',
          background: '#f8fafc',
          border: '1px solid var(--border-color)',
          borderRadius: '8px'
        }}
      >
        <Search size={16} color="var(--text-muted)" />
        <input
          type="text"
          placeholder="Search issues by ID, type, or road..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: 'var(--text-primary)',
            fontSize: '0.82rem',
            width: '100%'
          }}
        />
      </div>
    </header>
  );
}
