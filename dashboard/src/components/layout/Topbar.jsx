import React from 'react';
import { Bell, Menu, Search } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';

export default function Topbar({
  pageTitle,
  searchQuery,
  onSearchChange,
  onOpenMenu,
  connectionStatus = 'neutral',
  connectionLabel = 'API Not Connected',
}) {
  return (
    <header className="nn-topbar">
      <div className="nn-topbar-left">
        <button
          type="button"
          className="nn-menu-btn"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={18} />
        </button>
        <h2 className="nn-page-title">{pageTitle}</h2>
      </div>

      <div className="nn-topbar-right">
        <label className="nn-search" aria-label="Global search">
          <Search size={16} color="var(--nn-text-muted)" aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search issues, fleet, corridors..."
          />
        </label>

        <button
          type="button"
          className="nn-icon-btn"
          aria-label="Notifications"
          title="Notifications"
        >
          <Bell size={18} />
          <span className="nn-notif-dot" aria-hidden="true" />
        </button>

        <StatusBadge status={connectionStatus} label={connectionLabel} />
      </div>
    </header>
  );
}
