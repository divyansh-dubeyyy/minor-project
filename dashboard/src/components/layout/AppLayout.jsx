import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function AppLayout({
  activePage,
  pageTitle,
  onNavigate,
  searchQuery,
  onSearchChange,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="nn-root">
      <div className="nn-shell">
        <Sidebar
          activePage={activePage}
          onNavigate={onNavigate}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <div className="nn-main">
          <Topbar
            pageTitle={pageTitle}
            searchQuery={searchQuery}
            onSearchChange={onSearchChange}
            onOpenMenu={() => setSidebarOpen(true)}
            connectionStatus="warning"
            connectionLabel="Offline / Placeholder"
          />

          <main className="nn-content">{children}</main>
        </div>
      </div>
    </div>
  );
}
