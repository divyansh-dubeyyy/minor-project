import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area
} from 'recharts';
import {
  Layers,
  AlertTriangle,
  CheckCircle2,
  Percent,
  ShieldCheck,
  Sparkles,
  BarChart3,
  PieChart as PieChartIcon,
  TrendingUp,
  Lightbulb
} from 'lucide-react';
import { ISSUE_TYPES, ISSUE_PRIORITIES } from '../utils/mockData';

const PRIORITY_COLORS = {
  Low: '#0d9488',
  Medium: '#2563eb',
  High: '#d97706',
  Critical: '#dc2626'
};

function getWeekStartKey(isoString) {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return null;
  const utc = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = utc.getUTCDay(); // 0=Sun..6=Sat
  const diffToMonday = day === 0 ? -6 : 1 - day;
  utc.setUTCDate(utc.getUTCDate() + diffToMonday);
  return utc.toISOString().slice(0, 10);
}

function formatWeekLabel(isoDate) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

export default function Analytics({ analyticsData, issues = [] }) {
  const safeIssues = Array.isArray(issues) ? issues : [];

  const typeChartData = useMemo(() => {
    const counts = {};
    ISSUE_TYPES.forEach((t) => {
      counts[t] = 0;
    });
    safeIssues.forEach((issue) => {
      if (counts[issue.type] !== undefined) {
        counts[issue.type] += 1;
      }
    });
    return ISSUE_TYPES.map((type) => ({
      name: type,
      count: counts[type]
    }));
  }, [safeIssues]);

  const priorityChartData = useMemo(() => {
    const counts = { Low: 0, Medium: 0, High: 0, Critical: 0 };
    safeIssues.forEach((issue) => {
      if (counts[issue.priority] !== undefined) {
        counts[issue.priority] += 1;
      }
    });
    const total = safeIssues.length;
    return ISSUE_PRIORITIES.map((priority) => ({
      name: priority,
      value: counts[priority],
      percentage: total ? Number(((counts[priority] / total) * 100).toFixed(1)) : 0
    }));
  }, [safeIssues]);

  const timeSeriesData = useMemo(() => {
    const buckets = new Map();
    safeIssues.forEach((issue) => {
      const weekKey = getWeekStartKey(issue.created_at);
      if (!weekKey) return;
      buckets.set(weekKey, (buckets.get(weekKey) || 0) + 1);
    });
    return Array.from(buckets.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([weekKey, count]) => ({
        weekKey,
        date: formatWeekLabel(weekKey),
        count
      }));
  }, [safeIssues]);

  const insights = useMemo(() => {
    const total = safeIssues.length;
    if (!total) return [];

    const topType = [...typeChartData].sort((a, b) => b.count - a.count)[0];
    const topTypePct = ((topType.count / total) * 100).toFixed(1);

    const topPriority = [...priorityChartData].sort((a, b) => b.value - a.value)[0];

    const resolvedCount = safeIssues.filter((i) => i.status === 'Resolved').length;
    const activeCount = total - resolvedCount;
    const resolutionPct = ((resolvedCount / total) * 100).toFixed(1);

    const typeQuality = {};
    safeIssues.forEach((issue) => {
      if (!typeQuality[issue.type]) {
        typeQuality[issue.type] = { sum: 0, count: 0 };
      }
      typeQuality[issue.type].sum += Number(issue.quality_score) || 0;
      typeQuality[issue.type].count += 1;
    });
    const bestQualityType = Object.entries(typeQuality)
      .map(([type, v]) => ({ type, avg: v.sum / v.count }))
      .sort((a, b) => b.avg - a.avg)[0];

    return [
      {
        label: 'Most Reported Issue Type',
        value: `${topType.name} (${topType.count} issues, ${topTypePct}%)`
      },
      {
        label: 'Most Common Priority',
        value: `${topPriority.name} (${topPriority.value} issues, ${topPriority.percentage}%)`
      },
      {
        label: 'Resolution Progress',
        value: `${resolutionPct}% resolved (${resolvedCount} resolved, ${activeCount} active)`
      },
      {
        label: 'Highest Average Quality Score',
        value: `${bestQualityType.type} (${bestQualityType.avg.toFixed(1)}% avg)`
      }
    ];
  }, [safeIssues, typeChartData, priorityChartData]);

  if (!analyticsData || safeIssues.length === 0) {
    return (
      <div className="card" style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
        No issue data available to render analytics.
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Six Compact Data Science Metric Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: '12px'
        }}
      >
        <div className="card" style={{ padding: '14px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
            <Layers size={14} color="var(--accent-teal)" /> Total Issues
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: '4px' }}>
            {analyticsData.total_issues}
          </div>
        </div>

        <div className="card" style={{ padding: '14px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
            <AlertTriangle size={14} color="var(--status-high)" /> Active Issues
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: '4px', color: 'var(--status-high)' }}>
            {analyticsData.active_issues}
          </div>
        </div>

        <div className="card" style={{ padding: '14px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
            <CheckCircle2 size={14} color="var(--status-resolved)" /> Resolved Issues
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: '4px', color: 'var(--status-resolved)' }}>
            {analyticsData.resolved_issues}
          </div>
        </div>

        <div className="card" style={{ padding: '14px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
            <Percent size={14} color="var(--accent-teal)" /> Resolution Rate
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: '4px', color: 'var(--accent-teal)' }}>
            {analyticsData.resolution_rate}%
          </div>
        </div>

        <div className="card" style={{ padding: '14px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
            <ShieldCheck size={14} color="var(--status-medium)" /> Avg Confidence
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: '4px' }}>
            {analyticsData.avg_confidence}%
          </div>
        </div>

        <div className="card" style={{ padding: '14px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
            <Sparkles size={14} color="var(--accent-teal)" /> Avg Quality Score
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: '4px' }}>
            {analyticsData.avg_quality_score}%
          </div>
        </div>
      </div>

      {/* Charts Row: Issues by Type & Issues by Priority */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '16px'
        }}
      >
        {/* Issues by Type BarChart */}
        <div className="card" style={{ padding: '16px' }}>
          <h3 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BarChart3 size={16} color="var(--accent-teal)" /> Issues by Type
          </h3>
          <div style={{ width: '100%', height: '280px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={typeChartData} margin={{ top: 10, right: 16, left: 0, bottom: 32 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: '#475569' }}
                  angle={-25}
                  textAnchor="end"
                  interval={0}
                  height={65}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#475569' }}
                  label={{ value: 'Issues', angle: -90, position: 'insideLeft', style: { fontSize: 11, fill: '#64748b' } }}
                />
                <Tooltip
                  formatter={(value) => [value, 'Issues']}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                />
                <Bar dataKey="count" fill="#0d9488" radius={[6, 6, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Issues by Priority Donut Chart */}
        <div className="card" style={{ padding: '16px' }}>
          <h3 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <PieChartIcon size={16} color="var(--accent-teal)" /> Issues by Priority
          </h3>
          <div style={{ width: '100%', height: '280px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={priorityChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={56}
                  outerRadius={88}
                  paddingAngle={2}
                  isAnimationActive={false}
                  label={({ name, percentage }) => `${name} (${percentage}%)`}
                  labelLine={true}
                >
                  {priorityChartData.map((entry) => (
                    <Cell key={entry.name} fill={PRIORITY_COLORS[entry.name] || '#64748b'} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name, props) => [`${value} (${props.payload.percentage}%)`, name]}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                />
                <Legend
                  verticalAlign="bottom"
                  formatter={(value) => {
                    const item = priorityChartData.find((p) => p.name === value);
                    return `${value}: ${item ? item.value : 0} (${item ? item.percentage : 0}%)`;
                  }}
                  wrapperStyle={{ fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Issues Over Time AreaChart */}
      <div className="card" style={{ padding: '16px' }}>
        <h3 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <TrendingUp size={16} color="var(--accent-teal)" /> Issues Over Time (Weekly)
        </h3>
        <div style={{ width: '100%', height: '260px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={timeSeriesData} margin={{ top: 10, right: 20, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#475569' }} />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: '#475569' }}
                label={{ value: 'Issues', angle: -90, position: 'insideLeft', style: { fontSize: 11, fill: '#64748b' } }}
              />
              <Tooltip
                formatter={(value) => [value, 'Issues Logged']}
                labelFormatter={(label) => `Week of ${label}`}
                contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}
              />
              <Area
                type="monotone"
                dataKey="count"
                stroke="#0d9488"
                strokeWidth={2.5}
                fill="rgba(13, 148, 136, 0.16)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Dynamic Insights Section */}
      <div className="card" style={{ padding: '16px' }}>
        <h3 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Lightbulb size={16} color="var(--accent-teal)" /> Key Data Insights
        </h3>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '10px'
          }}
        >
          {insights.map((item) => (
            <div
              key={item.label}
              style={{
                background: '#f8fafc',
                border: '1px solid var(--border-color)',
                borderLeft: '3px solid var(--accent-teal)',
                borderRadius: '8px',
                padding: '10px 12px'
              }}
            >
              <div style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                {item.label}
              </div>
              <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px' }}>
                {item.value}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
