import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Award,
  MapPin,
  MessageSquareText,
  Signal,
  Sparkles,
  Wifi,
} from 'lucide-react';
import { MIN_REPORTS_THRESHOLD } from '../constants/telecom';
import { formatRelativeTime } from '../utils/analytics';
import { EmptyState, ErrorBanner, LoadingState } from '../components/DataStates';
import { StatusBadge } from '../components/StatusBadge';
import { CumillaHeatMap } from '../components/CumillaHeatMap';

export function DashboardPage({
  reports,
  areaMetrics,
  summary,
  banglaInsights,
  loading,
  error,
  onRetry,
  isDemoMode,
  onNavigate,
  onPreselectAreaForReport,
  onEnableDemoMode,
}) {
  if (loading && !isDemoMode) {
    return <LoadingState message="Loading live Cumilla network reports..." />;
  }

  return (
    <div className="space-y-6">
      {error && !isDemoMode && (
        <ErrorBanner
          title="Firestore connection issue"
          message={error}
          onRetry={onRetry}
        />
      )}

      {/* KPI Metrics Row */}
      <section aria-label="Key metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Total Community Reports
            </span>
            <MessageSquareText className="h-4 w-4 text-[#2563EB]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-[#142B4A] tabular-nums">
              {summary.totalReports}
            </span>
            <span className="text-xs text-slate-500">
              {isDemoMode ? 'sample records' : 'submissions'}
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-slate-500">
            Aggregated across Cumilla pilot zones
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Monitored Areas
            </span>
            <MapPin className="h-4 w-4 text-[#06B6D4]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-[#142B4A] tabular-nums">
              {summary.monitoredAreasCount}
            </span>
            <span className="text-xs text-slate-500">Cumilla zones</span>
          </div>
          <p className="mt-1.5 text-[11px] text-slate-500">
            {summary.activeAreasCount} of {summary.monitoredAreasCount} meet{' '}
            {MIN_REPORTS_THRESHOLD}-report threshold
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Most Reported Issue
            </span>
            <AlertTriangle className="h-4 w-4 text-[#F59E0B]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="truncate text-lg font-semibold text-[#142B4A]">
              {summary.mostReportedIssue
                ? summary.mostReportedIssue.issue
                : 'No reports yet'}
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-slate-500 tabular-nums">
            {summary.mostReportedIssue
              ? `${summary.mostReportedIssue.count} reported occurrences`
              : 'Submit a report to track issues'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Best-Rated Operator
            </span>
            <Award className="h-4 w-4 text-[#16A34A]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="truncate text-lg font-semibold text-[#142B4A]">
              {summary.bestOperator ? summary.bestOperator.name : 'No data yet'}
            </span>
            {summary.bestOperator && (
              <span className="text-xs font-medium text-[#16A34A] tabular-nums">
                {summary.bestOperator.overallRating}/5
              </span>
            )}
          </div>
          <p className="mt-1.5 text-[11px] text-slate-500">
            {summary.bestOperator
              ? `Based on ${summary.bestOperator.totalReports} community reports`
              : 'Community-reported operator score'}
          </p>
        </div>
      </section>

      {/* Network Experience Across Cumilla */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#142B4A]">
              Network Experience Across Cumilla
            </h2>
            <p className="text-xs text-slate-500">
              Community-reported status across 5 pilot areas. Areas with fewer than{' '}
              {MIN_REPORTS_THRESHOLD} reports display Insufficient Data.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('insights')}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:text-blue-700"
          >
            Full area breakdown
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {areaMetrics.map((area) => (
            <div
              key={area.id}
              className={`flex flex-col justify-between rounded-xl border border-slate-200 border-l-4 ${area.status.borderAccent} bg-white p-4 shadow-sm transition hover:border-slate-300`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-[#142B4A]">
                      {area.name}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {area.bnName} • {area.zone}
                    </p>
                  </div>
                  <StatusBadge statusKey={area.statusKey} />
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg bg-[#F8FAFC] p-2.5 border border-slate-100">
                  <div>
                    <div className="flex items-center gap-1 text-[11px] text-slate-500">
                      <Signal className="h-3 w-3 text-[#2563EB]" />
                      Avg Signal
                    </div>
                    <div className="mt-0.5 text-sm font-semibold text-[#142B4A] tabular-nums">
                      {area.avgSignal !== null ? `${area.avgSignal} / 5` : '—'}
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-[11px] text-slate-500">
                      <Wifi className="h-3 w-3 text-[#06B6D4]" />
                      Avg Internet
                    </div>
                    <div className="mt-0.5 text-sm font-semibold text-[#142B4A] tabular-nums">
                      {area.avgInternet !== null ? `${area.avgInternet} / 5` : '—'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-3.5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                <div className="text-slate-600">
                  <span className="font-medium text-[#142B4A] tabular-nums">
                    {area.totalReports}
                  </span>{' '}
                  {area.totalReports === 1 ? 'report' : 'reports'}
                  {area.topIssue && (
                    <span className="text-slate-400"> • Top: {area.topIssue}</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onPreselectAreaForReport(area.id)}
                  className="font-medium text-[#2563EB] hover:underline"
                >
                  Report
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Cumilla Heat Map */}
      <CumillaHeatMap
        reports={reports}
        isDemoMode={isDemoMode}
        onSelectAreaForReport={onPreselectAreaForReport}
      />

      {/* Bottom Grid: Recent Reports + Bangla Summary Preview */}
      {reports.length === 0 ? (
        <EmptyState
          title="No live community reports in Firestore yet"
          description="Submit a real network experience report for Kandirpar, Tomchom Bridge, Shashongacha, Kotbari, or Dharmasagar — or preview the clearly labeled sample dataset."
          actionLabel="Submit First Report"
          onAction={() => onNavigate('report')}
          secondaryLabel="Preview Demo Data"
          onSecondary={onEnableDemoMode}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Recent Community Reports */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-[#2563EB]" />
                <h2 className="text-sm font-semibold text-[#142B4A]">
                  Recent Community Submissions
                </h2>
              </div>
              <span className="text-xs text-slate-500">
                Latest {Math.min(reports.length, 6)} of {reports.length}
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {reports.slice(0, 6).map((report) => (
                <div
                  key={report.id}
                  className="flex flex-col gap-1.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-[#142B4A]">
                        {report.area}
                      </span>
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-700">
                        {report.operator}
                      </span>
                      <span className="rounded border border-slate-200 px-1.5 py-0.5 text-[11px] text-slate-600">
                        {report.issueType}
                      </span>
                      {report.isDemo && (
                        <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-700">
                          DEMO
                        </span>
                      )}
                    </div>
                    {report.comment && (
                      <p className="mt-1 truncate text-xs text-slate-500">
                        {report.comment}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-3 text-xs text-slate-500 tabular-nums">
                    <span>Signal {report.signalRating}/5</span>
                    <span>Net {report.internetRating}/5</span>
                    <span className="text-[11px] text-slate-400">
                      {formatRelativeTime(report.createdAt)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bangla Summary Card */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#06B6D4]" />
                  <h2 className="text-sm font-semibold text-[#142B4A]">
                    Bangla Summary
                  </h2>
                </div>
                <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                  Rule-Based
                </span>
              </div>

              <div className="mt-3 rounded-lg border border-slate-200 bg-[#F8FAFC] p-3">
                <p className="text-xs leading-relaxed text-[#1E293B]">
                  {banglaInsights.headline}
                </p>
              </div>

              <ul className="mt-3 space-y-2">
                {banglaInsights.areaInsights.slice(0, 3).map((item) => (
                  <li
                    key={item.areaId}
                    className="text-xs leading-relaxed text-slate-600 border-l-2 border-slate-200 pl-2.5"
                  >
                    {item.text}
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('insights')}
              className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-[#142B4A] transition hover:bg-slate-50"
            >
              View All Area Insights
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
