import React from 'react';
import { X } from 'lucide-react';
import { NAV_ITEMS } from '../../app/navigation';

export default function Sidebar({ activePage, onNavigate, isOpen, onClose }) {
  return (
    <>
      <div
        className={`nn-sidebar-backdrop ${isOpen ? 'is-open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`nn-sidebar ${isOpen ? 'is-open' : ''}`}
        aria-label="Primary navigation"
      >
        <div className="nn-sidebar-brand">
          <div className="nn-brand-group">
            <div className="nn-brand-mark" aria-hidden="true">
              NN
            </div>
            <div>
              <h1 className="nn-brand-title">Nagar Netra</h1>
              <div className="nn-brand-subtitle">Command 2.0</div>
            </div>
          </div>

          <button
            type="button"
            className="nn-sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="nn-sidebar-nav">
          <div className="nn-nav-section-label">Workspace</div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nn-nav-item ${isActive ? 'is-active' : ''}`}
                onClick={() => {
                  onNavigate(item.id);
                  if (onClose) onClose();
                }}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="nn-sidebar-footer">
          <div>Nagar Netra Frontend v2.0</div>
          <div>Awaiting live API wiring</div>
        </div>
      </aside>
    </>
  );
}
