import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, Info, Loader2, Sparkles } from 'lucide-react';
import { MIN_REPORTS_THRESHOLD } from '../constants/telecom';
import { fetchGeminiBanglaSummary } from '../utils/banglaSummary';
import { EmptyState, ErrorBanner, LoadingState } from '../components/DataStates';
import { StatusBadge } from '../components/StatusBadge';
import { AreaOperatorHeatMap } from '../components/AreaOperatorHeatMap';

export function NetworkInsightsPage({
  reports,
  areaMetrics,
  areaOperatorMatrix,
  issueDistribution,
  banglaInsights,
  loading,
  error,
  onRetry,
  isDemoMode,
  onNavigate,
  onEnableDemoMode,
}) {
  const [aiSummary, setAiSummary] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState(null);
  const hasGeminiProxy = Boolean(import.meta.env.VITE_GEMINI_PROXY_URL?.trim());

  useEffect(() => {
    let active = true;
    if (!hasGeminiProxy || reports.length === 0) {
      setAiSummary(null);
      setAiError(null);
      return () => {
        active = false;
      };
    }

    setAiLoading(true);
    setAiError(null);
    fetchGeminiBanglaSummary(areaMetrics, reports.length)
      .then((text) => {
        if (active) setAiSummary(text);
      })
      .catch((err) => {
        if (active) setAiError(err?.message || 'Unable to reach Gemini summary proxy.');
      })
      .finally(() => {
        if (active) setAiLoading(false);
      });

    return () => {
      active = false;
    };
  }, [hasGeminiProxy, areaMetrics, reports.length]);

  if (loading && !isDemoMode) {
    return <LoadingState message="Calculating network insights..." />;
  }

  if (error && !isDemoMode) {
    return (
      <ErrorBanner
        title="Firestore connection issue"
        message={error}
        onRetry={onRetry}
      />
    );
  }

  if (reports.length === 0) {
    return (
      <EmptyState
        title="No reports available for analysis"
        description="Once community reports are submitted to Firestore, Network Insights will calculate area averages, issue frequency, and Bangla summaries automatically."
        actionLabel="Report a Problem"
        onAction={() => onNavigate('report')}
        secondaryLabel="Preview Demo Data"
        onSecondary={onEnableDemoMode}
      />
    );
  }

  const chartAreaData = areaMetrics.map((a) => ({
    name: a.name,
    Signal: a.avgSignal ?? 0,
    Internet: a.avgInternet ?? 0,
    reports: a.totalReports,
  }));

  return (
    <div className="space-y-6">
      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Area Signal vs Internet Rating Chart */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#142B4A]">
                Area-wise Signal vs Internet Rating
              </h2>
              <p className="text-xs text-slate-500">
                Average community score (1–5 scale) across Cumilla pilot areas
              </p>
            </div>
            <BarChart3 className="h-4 w-4 text-[#2563EB]" />
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartAreaData}
                margin={{ top: 8, right: 12, left: -16, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: '#475569' }}
                  axisLine={{ stroke: '#CBD5E1' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 5]}
                  ticks={[0, 1, 2, 3, 4, 5]}
                  tick={{ fontSize: 11, fill: '#475569' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Signal" fill="#142B4A" radius={[4, 4, 0, 0]} maxBarSize={28} />
                <Bar dataKey="Internet" fill="#06B6D4" radius={[4, 4, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Issue Distribution Chart */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#142B4A]">
                Complaint Category Breakdown
              </h2>
              <p className="text-xs text-slate-500">
                Frequency of each reported problem across {reports.length} reports
              </p>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={issueDistribution}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 20, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#475569' }}
                  axisLine={{ stroke: '#CBD5E1' }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="issue"
                  width={120}
                  tick={{ fontSize: 11, fill: '#1E293B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Reports" radius={[0, 4, 4, 0]} maxBarSize={22}>
                  {issueDistribution.map((entry, idx) => (
                    <Cell
                      key={entry.issue}
                      fill={idx === 0 || entry.count > 0 ? '#2563EB' : '#CBD5E1'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Area Breakdown Table */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-[#142B4A]">
              Cumilla Area-Wise Telemetry Summary
            </h2>
            <p className="text-xs text-slate-500">
              Minimum {MIN_REPORTS_THRESHOLD} community reports required before assigning
              Good, Moderate, or Poor status.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F8FAFC] text-slate-500">
                <th className="px-5 py-3 font-medium">Area</th>
                <th className="px-4 py-3 font-medium">Total Reports</th>
                <th className="px-4 py-3 font-medium">Avg Signal</th>
                <th className="px-4 py-3 font-medium">Avg Internet</th>
                <th className="px-4 py-3 font-medium">Most Frequent Issue</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {areaMetrics.map((area) => (
                <tr key={area.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <div className="font-semibold text-[#142B4A]">{area.name}</div>
                    <div className="text-[11px] text-slate-500">{area.bnName}</div>
                  </td>
                  <td className="px-4 py-3.5 font-medium text-[#1E293B] tabular-nums">
                    {area.totalReports}
                  </td>
                  <td className="px-4 py-3.5 text-slate-700 tabular-nums">
                    {area.avgSignal !== null ? `${area.avgSignal} / 5` : '—'}
                  </td>
                  <td className="px-4 py-3.5 text-slate-700 tabular-nums">
                    {area.avgInternet !== null ? `${area.avgInternet} / 5` : '—'}
                  </td>
                  <td className="px-4 py-3.5 text-slate-700">
                    {area.topIssue ? (
                      <span>
                        {area.topIssue}{' '}
                        <span className="text-slate-400 tabular-nums">
                          ({area.topIssueCount})
                        </span>
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge statusKey={area.statusKey} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Area × Operator Heat Map Matrix */}
      <AreaOperatorHeatMap matrix={areaOperatorMatrix} />

      {/* Bangla AI / Rule-Based Insights Section */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#06B6D4]" />
            <h2 className="text-sm font-semibold text-[#142B4A]">
              Bangla Network Intelligence Summary
            </h2>
          </div>
          <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
            {aiSummary
              ? 'Gemini AI Summary (via Backend Proxy)'
              : 'Rule-Based Bangla Summary (Safe Fallback)'}
          </span>
        </div>

        <div className="mt-4 space-y-4">
          {aiLoading && (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#2563EB]" />
              Generating Gemini Bangla summary...
            </div>
          )}

          {aiError && (
            <p className="text-xs text-amber-700">
              Gemini proxy unavailable ({aiError}). Showing rule-based Bangla summary.
            </p>
          )}

          <div className="rounded-lg border border-blue-100 bg-blue-50/50 p-4">
            <p className="text-sm font-medium leading-relaxed text-[#142B4A]">
              {aiSummary || banglaInsights.headline}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {banglaInsights.areaInsights.map((item) => (
              <div
                key={item.areaId}
                className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#142B4A]">
                    {item.areaName} ({item.bnName})
                  </span>
                  <StatusBadge statusKey={item.statusKey} />
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                  {item.text}
                </p>
              </div>
            ))}
          </div>

          <div className="flex items-start gap-2 text-[11px] text-slate-500">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span>
              No Gemini API keys are exposed in browser code. By default, summaries are
              generated deterministically from community reports in Bangla; set{' '}
              <code>VITE_GEMINI_PROXY_URL</code> to enable server-side Gemini summaries.
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
