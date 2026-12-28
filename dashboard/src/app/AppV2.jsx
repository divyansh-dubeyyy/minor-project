import React, { useMemo, useState } from 'react';
import AppLayout from '../components/layout/AppLayout';
import { DEFAULT_PAGE_ID, NAV_ITEMS } from './navigation';
import Overview from '../pages/Overview';
import LiveMap from '../pages/LiveMap';
import Issues from '../pages/Issues';
import Fleet from '../pages/Fleet';
import Analytics from '../pages/Analytics';
import SystemHealth from '../pages/SystemHealth';
import '../styles/global.css';

const PAGE_COMPONENTS = {
  overview: Overview,
  'live-map': LiveMap,
  issues: Issues,
  fleet: Fleet,
  analytics: Analytics,
  'system-health': SystemHealth,
};

export default function AppV2() {
  const [activePage, setActivePage] = useState(DEFAULT_PAGE_ID);
  const [searchQuery, setSearchQuery] = useState('');

  const currentNav = useMemo(
    () => NAV_ITEMS.find((item) => item.id === activePage) || NAV_ITEMS[0],
    [activePage]
  );

  const ActivePageComponent = PAGE_COMPONENTS[activePage] || Overview;

  return (
    <AppLayout
      activePage={activePage}
      pageTitle={currentNav.title}
      onNavigate={setActivePage}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <ActivePageComponent searchQuery={searchQuery} />
    </AppLayout>
  );
}
