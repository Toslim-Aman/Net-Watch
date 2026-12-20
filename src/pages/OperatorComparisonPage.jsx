import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, Info, Signal, Users, Wifi } from 'lucide-react';
import { PILOT_AREAS } from '../constants/telecom';
import { computeOperatorMetrics } from '../utils/analytics';
import { EmptyState, ErrorBanner, LoadingState } from '../components/DataStates';

export function OperatorComparisonPage({
  reports,
  loading,
  error,
  onRetry,
  isDemoMode,
  onNavigate,
  onEnableDemoMode,
}) {
  const [selectedArea, setSelectedArea] = useState('ALL');

  const filteredReports = useMemo(() => {
    if (selectedArea === 'ALL') return reports;
    return reports.filter((r) => r.area === selectedArea);
  }, [reports, selectedArea]);

  const operatorMetrics = useMemo(
    () => computeOperatorMetrics(filteredReports),
    [filteredReports]
  );

  if (loading && !isDemoMode) {
    return <LoadingState message="Loading operator comparison data..." />;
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
        title="No community operator data yet"
        description="Submit mobile network reports to compare Grameenphone, Robi, Banglalink, and Teletalk based on real user feedback."
        actionLabel="Submit a Report"
        onAction={() => onNavigate('report')}
        secondaryLabel="Preview Demo Data"
        onSecondary={onEnableDemoMode}
      />
    );
  }

  const chartData = operatorMetrics.map((op) => ({
    name: op.name,
    Signal: op.avgSignal ?? 0,
    Internet: op.avgInternet ?? 0,
  }));

  return (
    <div className="space-y-6">
      {/* Disclaimer + Filter Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
          <div>
            <p className="text-xs font-semibold text-[#142B4A]">
              Community-Reported Experience — Not Official Operator Performance
            </p>
            <p className="text-[11px] text-slate-500">
              Scores reflect subjective 1–5 ratings submitted by Cumilla users, not
              official carrier benchmarks or speed tests.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="operator-area-filter"
            className="text-xs font-medium text-slate-600 shrink-0"
          >
            Filter area:
          </label>
          <select
            id="operator-area-filter"
            value={selectedArea}
            onChange={(e) => setSelectedArea(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-[#142B4A] outline-none focus:border-[#2563EB]"
          >
            <option value="ALL">All Cumilla Pilot Areas</option>
            {PILOT_AREAS.map((area) => (
              <option key={area.id} value={area.id}>
                {area.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 4 Operator Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {operatorMetrics.map((op) => (
          <div
            key={op.id}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: op.color }}
                  />
                  <h3 className="text-sm font-semibold text-[#142B4A]">
                    {op.name}
                  </h3>
                </div>
                <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 tabular-nums">
                  {op.totalReports} {op.totalReports === 1 ? 'report' : 'reports'}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-lg border border-slate-100 bg-[#F8FAFC] p-2.5">
                <div>
                  <div className="flex items-center gap-1 text-[11px] text-slate-500">
                    <Signal className="h-3 w-3 text-[#2563EB]" />
                    Avg Signal
                  </div>
                  <div className="mt-0.5 text-sm font-semibold text-[#142B4A] tabular-nums">
                    {op.avgSignal !== null ? `${op.avgSignal} / 5` : '—'}
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-1 text-[11px] text-slate-500">
                    <Wifi className="h-3 w-3 text-[#06B6D4]" />
                    Avg Internet
                  </div>
                  <div className="mt-0.5 text-sm font-semibold text-[#142B4A] tabular-nums">
                    {op.avgInternet !== null ? `${op.avgInternet} / 5` : '—'}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-3.5 border-t border-slate-100 pt-3">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1 text-slate-500">
                  <AlertTriangle className="h-3 w-3 text-[#F59E0B]" />
                  Top complaint
                </span>
                <span className="font-medium text-[#1E293B]">
                  {op.topIssue || 'None reported'}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Comparison Bar Chart */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#142B4A]">
              Operator Rating Comparison
            </h2>
            <p className="text-xs text-slate-500">
              {selectedArea === 'ALL'
                ? 'Combined community ratings across all 5 Cumilla areas'
                : `Community ratings in ${selectedArea}`}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 tabular-nums">
            <Users className="h-3.5 w-3.5" />
            {filteredReports.length} matching reports
          </span>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 16, left: -16, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12, fill: '#1E293B' }}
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
              <Bar dataKey="Signal" fill="#142B4A" radius={[4, 4, 0, 0]} maxBarSize={36} />
              <Bar dataKey="Internet" fill="#2563EB" radius={[4, 4, 0, 0]} maxBarSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Detailed Comparison Table */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-3.5">
          <h2 className="text-sm font-semibold text-[#142B4A]">
            Operator Breakdown Table
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F8FAFC] text-slate-500">
                <th className="px-5 py-3 font-medium">Operator</th>
                <th className="px-4 py-3 font-medium">Community Reports</th>
                <th className="px-4 py-3 font-medium">Avg Signal</th>
                <th className="px-4 py-3 font-medium">Avg Internet</th>
                <th className="px-4 py-3 font-medium">Composite Score</th>
                <th className="px-5 py-3 font-medium">Most Common Complaint</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {operatorMetrics.map((op) => (
                <tr key={op.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 font-semibold text-[#142B4A]">
                    {op.name}
                  </td>
                  <td className="px-4 py-3.5 text-slate-700 tabular-nums">
                    {op.totalReports}
                  </td>
                  <td className="px-4 py-3.5 text-slate-700 tabular-nums">
                    {op.avgSignal !== null ? `${op.avgSignal} / 5` : '—'}
                  </td>
                  <td className="px-4 py-3.5 text-slate-700 tabular-nums">
                    {op.avgInternet !== null ? `${op.avgInternet} / 5` : '—'}
                  </td>
                  <td className="px-4 py-3.5 font-medium text-[#142B4A] tabular-nums">
                    {op.overallRating !== null ? `${op.overallRating} / 5` : '—'}
                  </td>
                  <td className="px-5 py-3.5 text-slate-700">
                    {op.topIssue
                      ? `${op.topIssue} (${op.topIssueCount})`
                      : 'No complaints yet'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
