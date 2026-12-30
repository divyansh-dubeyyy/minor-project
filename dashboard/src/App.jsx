import React, { useState, useMemo, useCallback } from 'react';
import { LayoutDashboard, BarChart3, Eye, RotateCcw } from 'lucide-react';

import Header from './components/Header';
import GISMap from './components/GISMap';
import AlertPanel from './components/AlertPanel';
import IssueDetailDrawer from './components/IssueDetailDrawer';
import Analytics from './components/Analytics';

import {
  getIssues,
  updateIssueStatus,
  resetSampleData
} from './utils/api';
import {
  ISSUE_TYPES,
  ISSUE_PRIORITIES,
  computeAnalytics
} from './utils/mockData';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  // Single centralized source of truth for all components
  const [issues, setIssues] = useState(() => getIssues());
  const [selectedIssueId, setSelectedIssueId] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [focusTrigger, setFocusTrigger] = useState(0);

  const [filters, setFilters] = useState({
    priority: 'All',
    type: 'All'
  });

  const analyticsData = useMemo(() => computeAnalytics(issues), [issues]);

  const selectedIssue = useMemo(
    () => issues.find((i) => i.id === selectedIssueId) || null,
    [issues, selectedIssueId]
  );

  const handleSelectIssue = useCallback((issue) => {
    setSelectedIssueId(issue ? issue.id : null);
    setFocusTrigger((prev) => prev + 1);
  }, []);

  const handleUpdateStatus = useCallback((id, status) => {
    updateIssueStatus(id, status);
    setIssues(getIssues());
  }, []);

  const handleResetData = useCallback(() => {
    const restored = resetSampleData();
    setIssues(restored);
    setFilters({ priority: 'All', type: 'All' });
    setSearchQuery('');
  }, []);

  const query = searchQuery.trim().toLowerCase();

  const filteredIssues = useMemo(() => {
    return issues.filter((issue) => {
      const matchesSearch =
        !query ||
        issue.id.toLowerCase().includes(query) ||
        issue.type.toLowerCase().includes(query) ||
        issue.location.toLowerCase().includes(query) ||
        issue.description.toLowerCase().includes(query);

      const matchesPriority =
        filters.priority === 'All' || issue.priority === filters.priority;

      const matchesType =
        filters.type === 'All' || issue.type === filters.type;

      return matchesSearch && matchesPriority && matchesType;
    });
  }, [issues, query, filters]);

  const renderDashboard = () => (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, gap: '16px' }}>
      {/* Three KPI Cards */}
      <div className="kpi-grid">
        <div className="card" style={{ padding: '16px' }}>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.78rem', fontWeight: 600 }}>
            Total Issues
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '4px', color: 'var(--text-primary)' }}>
            {analyticsData.total_issues}
          </div>
        </div>

        <div className="card" style={{ padding: '16px' }}>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.78rem', fontWeight: 600 }}>
            Active Issues
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '4px', color: 'var(--status-high)' }}>
            {analyticsData.active_issues}
          </div>
        </div>

        <div className="card" style={{ padding: '16px' }}>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.78rem', fontWeight: 600 }}>
            Resolved Issues
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '4px', color: 'var(--status-resolved)' }}>
            {analyticsData.resolved_issues}
          </div>
        </div>
      </div>

      {/* Filters & Reset */}
      <div
        className="card"
        style={{
          padding: '12px 16px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px'
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <label htmlFor="priority-filter" style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Priority
            </label>
            <select
              id="priority-filter"
              className="filter-select"
              value={filters.priority}
              onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
            >
              <option value="All">All Priorities</option>
              {ISSUE_PRIORITIES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <label htmlFor="type-filter" style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Issue Type
            </label>
            <select
              id="type-filter"
              className="filter-select"
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            >
              <option value="All">All Types</option>
              {ISSUE_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={handleResetData}
          className="filter-select"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            color: 'var(--accent-teal)',
            borderColor: 'rgba(13, 148, 136, 0.35)',
            fontWeight: 600
          }}
        >
          <RotateCcw size={14} />
          Reset Sample Data
        </button>
      </div>

      {/* Map and Issue List */}
      <div className="dashboard-split">
        <div className="card map-card" style={{ overflow: 'hidden', minHeight: '380px' }}>
          <GISMap
            issues={filteredIssues}
            onSelectIssue={handleSelectIssue}
            selectedIssue={selectedIssue}
            focusTrigger={focusTrigger}
          />
        </div>

        <div style={{ minHeight: '380px' }}>
          <AlertPanel
            issues={filteredIssues}
            onSelectIssue={handleSelectIssue}
            selectedIssue={selectedIssue}
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="app-shell">
      {/* Dark Navy Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-logo">
            <Eye size={18} />
          </div>
          <span className="sidebar-title">Nagar Netra</span>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          <button
            className={`nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <LayoutDashboard size={17} />
            Dashboard
          </button>

          <button
            className={`nav-btn ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            <BarChart3 size={17} />
            Analytics
          </button>
        </nav>

        <div className="sidebar-footer">
          Phase 2 Dataset
          <br />
          Illustrative Sample Data
          <br />
          Indore, Madhya Pradesh
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-area">
        <Header searchQuery={searchQuery} setSearchQuery={setSearchQuery} />

        {activeTab === 'dashboard' && renderDashboard()}

        {activeTab === 'analytics' && (
          <Analytics
            analyticsData={analyticsData}
            issues={issues}
            onSelectIssue={handleSelectIssue}
          />
        )}
      </main>

      {/* Issue Detail Panel */}
      {selectedIssue && (
        <IssueDetailDrawer
          issue={selectedIssue}
          onClose={() => setSelectedIssueId(null)}
          onUpdateStatus={handleUpdateStatus}
        />
      )}
    </div>
  );
}
