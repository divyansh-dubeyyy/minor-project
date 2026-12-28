import {
  LayoutDashboard,
  Map,
  AlertTriangle,
  Bus,
  BarChart3,
  Activity,
} from 'lucide-react';

export const NAV_ITEMS = [
  {
    id: 'overview',
    label: 'Overview',
    title: 'Urban Intelligence Overview',
    icon: LayoutDashboard,
  },
  {
    id: 'live-map',
    label: 'Live GIS',
    title: 'Live GIS Command Map',
    icon: Map,
  },
  {
    id: 'issues',
    label: 'Issue Management',
    title: 'Issue Management',
    icon: AlertTriangle,
  },
  {
    id: 'fleet',
    label: 'Fleet Monitoring',
    title: 'Fleet Monitoring',
    icon: Bus,
  },
  {
    id: 'analytics',
    label: 'Analytics',
    title: 'Analytics & Insights',
    icon: BarChart3,
  },
  {
    id: 'system-health',
    label: 'System Health',
    title: 'System Health',
    icon: Activity,
  },
];

export const DEFAULT_PAGE_ID = 'overview';
