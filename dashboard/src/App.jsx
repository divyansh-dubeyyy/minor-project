import React, { useState, useEffect, useCallback } from 'react';

import Header from './components/Header';
import GISMap from './components/GISMap';
import AlertPanel from './components/AlertPanel';
import IssueDetailDrawer from './components/IssueDetailDrawer';
import SimulationBar from './components/SimulationBar';
import Analytics from './components/Analytics';
import LifecycleManager from './components/LifecycleManager';

import {
  fetchIssues,
  fetchEvents,
  fetchBuses,
  fetchAnalytics
} from './utils/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const [issues, setIssues] = useState([]);
  const [events, setEvents] = useState([]);
  const [buses, setBuses] = useState([]);
  const [analyticsData, setAnalyticsData] = useState(null);

  const [selectedIssue, setSelectedIssue] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [focusTrigger, setFocusTrigger] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({
    issueType: 'All',
    severity: 'All',
    status: 'All',
    priority: 'All'
  });

  // Load dashboard data from backend
  const loadData = useCallback(async () => {
    try {
      const [issueData, eventData, busData, statsData] =
        await Promise.all([
          fetchIssues(),
          fetchEvents(),
          fetchBuses(),
          fetchAnalytics()
        ]);

      setIssues(Array.isArray(issueData) ? issueData : []);
      setEvents(Array.isArray(eventData) ? eventData : []);
      setBuses(Array.isArray(busData) ? busData : []);
      setAnalyticsData(statsData);

      setError('');
    } catch (err) {
      console.error('Nagar Netra data loading failed:', err);
      setError(err.message || 'Unable to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();

    const timer = setInterval(loadData, 6000);

    return () => clearInterval(timer);
  }, [loadData]);

  // Issue selection
  const handleSelectIssue = (issue) => {
    setSelectedIssue(issue);
    setSelectedEvent(null);
  };

  // Event selection
  const handleSelectEvent = (event) => {
    setSelectedEvent(event);
    setSelectedIssue(null);
  };

  // Global search and filters
  const query = searchQuery.trim().toLowerCase();

  const filteredIssues = issues.filter((issue) => {
    const matchesSearch =
      !query ||
      String(issue.id ?? '').toLowerCase().includes(query) ||
      String(issue.issue_type ?? '').toLowerCase().includes(query) ||
      String(issue.road_segment ?? '').toLowerCase().includes(query);

    const matchesType =
      filters.issueType === 'All' ||
      issue.issue_type === filters.issueType;

    const matchesSeverity =
      filters.severity === 'All' ||
      issue.severity === filters.severity;

    const matchesStatus =
      filters.status === 'All' ||
      issue.status === filters.status;

    const matchesPriority =
      filters.priority === 'All' ||
      issue.priority === filters.priority;

    return (
      matchesSearch &&
      matchesType &&
      matchesSeverity &&
      matchesStatus &&
      matchesPriority
    );
  });

  const filteredEvents = events.filter((event) => {
    if (!query) return true;

    return (
      String(event.bus_id ?? '').toLowerCase().includes(query) ||
      String(event.event_type ?? '').toLowerCase().includes(query)
    );
  });

  const filteredBuses = buses.filter((bus) => {
    if (!query) return true;

    return (
      String(bus.id ?? '').toLowerCase().includes(query) ||
      String(bus.route_name ?? '').toLowerCase().includes(query)
    );
  });

  const statCardStyle = {
    flex: 1,
    padding: '16px',
    minWidth: 0
  };

  const renderDashboard = () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        minHeight: 0,
        gap: '14px'
      }}
    >
      {/* Dashboard statistics */}
      <div style={{ display: 'flex', gap: '12px', flexShrink: 0 }}>
        <div className="glass-panel" style={statCardStyle}>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>
            Total Issues
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800 }}>
            {issues.length}
          </div>
        </div>

        <div className="glass-panel" style={statCardStyle}>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>
            Raw Detections
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800 }}>
            {events.length}
          </div>
        </div>

        <div className="glass-panel" style={statCardStyle}>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>
            Fleet Buses
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800 }}>
            {buses.length}
          </div>
        </div>

        <div className="glass-panel" style={statCardStyle}>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>
            Active Issues
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800 }}>
            {issues.filter(
              issue => !['RESOLVED', 'CLOSED'].includes(issue.status)
            ).length}
          </div>
        </div>
      </div>

      {/* Map and intelligence feed */}
      <div
        style={{
          display: 'flex',
          flex: 1,
          minHeight: '350px',
          gap: '14px'
        }}
      >
        <div
          className="glass-panel"
          style={{
            flex: 1,
            minWidth: 0,
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <GISMap
            issues={filteredIssues}
            events={filteredEvents}
            buses={filteredBuses}
            filters={filters}
            setFilters={setFilters}
            onSelectIssue={handleSelectIssue}
            onSelectEvent={handleSelectEvent}
            selectedIssue={selectedIssue}
            selectedEvent={selectedEvent}
            focusTrigger={focusTrigger}
          />
        </div>

        <div
          style={{
            width: '360px',
            flexShrink: 0,
            minHeight: 0
          }}
        >
          <AlertPanel
            issues={filteredIssues}
            events={filteredEvents}
            onSelectIssue={handleSelectIssue}
            onSelectEvent={handleSelectEvent}
            selectedIssue={selectedIssue}
            selectedEvent={selectedEvent}
          />
        </div>
      </div>

      {/* Simulation controls */}
      <div className="glass-panel" style={{ padding: '10px', flexShrink: 0 }}>
        <SimulationBar onRefresh={loadData} />
      </div>
    </div>
  );

  return (
    <>
      {/* Background */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: -2,
          backgroundImage: 'url(/bg.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed'
        }}
      />

      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: -1,
          background: 'rgba(0,0,0,0.4)'
        }}
      />

      {/* Main application */}
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          height: '100vh',
          width: '100%',
          overflow: 'hidden',
          padding: '16px',
          gap: '14px',
          boxSizing: 'border-box'
        }}
      >
        {/* Header */}
        <Header
          onRefresh={loadData}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />

        {/* Navigation */}
        <div
          style={{
            display: 'flex',
            gap: '8px',
            flexShrink: 0
          }}
        >
          {[
            { id: 'dashboard', label: 'Dashboard' },
            { id: 'analytics', label: 'Analytics' },
            { id: 'lifecycle', label: 'Issue Lifecycle' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '9px 18px',
                borderRadius: '8px',
                border: '1px solid var(--glass-border)',
                background:
                  activeTab === tab.id
                    ? 'var(--accent-green)'
                    : 'var(--glass-bg)',
                color:
                  activeTab === tab.id
                    ? '#000'
                    : 'var(--text-primary)',
                cursor: 'pointer',
                fontWeight: 700,
                fontSize: '0.78rem'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Backend connection error */}
        {error && (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: '8px',
              background: 'rgba(239,68,68,0.15)',
              border: '1px solid rgba(239,68,68,0.4)',
              color: '#fca5a5',
              fontSize: '0.8rem',
              flexShrink: 0
            }}
          >
            Backend connection error: {error}
          </div>
        )}

        {/* Loading indicator */}
        {loading && (
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
            Loading Nagar Netra data...
          </div>
        )}

        {/* Page content */}
        {activeTab === 'dashboard' && renderDashboard()}

        {activeTab === 'analytics' && (
          <div
            className="glass-panel"
            style={{
              flex: 1,
              minHeight: 0,
              padding: '16px',
              overflow: 'auto'
            }}
          >
            <Analytics
              analyticsData={analyticsData}
              buses={buses}
              onSelectIssue={handleSelectIssue}
              issues={filteredIssues}
            />
          </div>
        )}

        {activeTab === 'lifecycle' && (
          <div
            className="glass-panel"
            style={{
              flex: 1,
              minHeight: 0,
              padding: '16px',
              overflow: 'auto'
            }}
          >
            <LifecycleManager
              issues={filteredIssues}
              onSelectIssue={handleSelectIssue}
            />
          </div>
        )}
      </div>

      {/* Issue detail drawer */}
      {selectedIssue && (
        <IssueDetailDrawer
          issueId={selectedIssue.id}
          onClose={() => setSelectedIssue(null)}
          onIssueUpdated={loadData}
        />
      )}
    </>
  );
}
