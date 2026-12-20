import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  AlertTriangle,
  Clock,
  Flame,
  Info,
  LayoutGrid,
  Map as MapIcon,
  MapPin,
  MessageSquareText,
  Signal,
  SlidersHorizontal,
  Wifi,
} from 'lucide-react';
import { MIN_REPORTS_THRESHOLD, OPERATORS } from '../constants/telecom';
import {
  computeAreaMetrics,
  filterReportsByOperator,
  formatDateTime,
  formatRelativeTime,
  getMostFrequentIssue,
} from '../utils/analytics';
import { StatusBadge } from './StatusBadge';

const CUMILLA_CENTER = [23.4607, 91.1809];

const STATUS_COLORS = {
  good: {
    core: '#16A34A',
    mid: '#22C55E',
    outer: '#4ADE80',
  },
  moderate: {
    core: '#EAB308',
    mid: '#F59E0B',
    outer: '#FDE047',
  },
  poor: {
    core: '#DC2626',
    mid: '#EA580C',
    outer: '#F97316',
  },
  insufficient: {
    core: '#64748B',
    mid: '#94A3B8',
    outer: '#CBD5E1',
  },
};

function getSmoothHeatPalette(area) {
  if (area.statusKey === 'insufficient' || area.overallRating === null) {
    return STATUS_COLORS.insufficient;
  }
  const score = area.overallRating;
  if (score >= 4) {
    return STATUS_COLORS.good;
  }
  if (score >= 3.2) {
    return {
      core: '#CA8A04',
      mid: '#EAB308',
      outer: '#FEF08A',
    };
  }
  if (score >= 2.5) {
    return {
      core: '#D97706',
      mid: '#F59E0B',
      outer: '#FDBA74',
    };
  }
  if (score >= 1.8) {
    return {
      core: '#EA580C',
      mid: '#F97316',
      outer: '#FCA5A5',
    };
  }
  return STATUS_COLORS.poor;
}

export function CumillaHeatMap({
  reports,
  isDemoMode,
  onSelectAreaForReport,
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layerGroupRef = useRef(null);
  const markersByIdRef = useRef({});

  const [selectedOperator, setSelectedOperator] = useState('ALL');
  const [selectedAreaId, setSelectedAreaId] = useState('Kandirpar');
  const [viewMode, setViewMode] = useState('map'); // 'map' | 'grid'

  // Count reports per operator without extra Firestore reads
  const operatorReportCounts = useMemo(() => {
    const counts = { ALL: reports.length };
    for (const op of OPERATORS) {
      counts[op.id] = 0;
    }
    for (const r of reports) {
      if (counts[r.operator] !== undefined) {
        counts[r.operator] += 1;
      }
    }
    return counts;
  }, [reports]);

  // Filter reports by selected operator and compute area-wise metrics
  const filteredReports = useMemo(
    () => filterReportsByOperator(reports, selectedOperator),
    [reports, selectedOperator]
  );

  const areaMetrics = useMemo(
    () => computeAreaMetrics(reports, selectedOperator),
    [reports, selectedOperator]
  );

  const operatorIssueSummary = useMemo(() => {
    const topIssue = getMostFrequentIssue(filteredReports);
    const activeAreas = areaMetrics.filter(
      (a) => a.totalReports >= MIN_REPORTS_THRESHOLD
    ).length;
    return {
      totalReports: filteredReports.length,
      activeAreas,
      topIssue,
    };
  }, [filteredReports, areaMetrics]);

  const selectedArea = useMemo(
    () => areaMetrics.find((a) => a.id === selectedAreaId) || areaMetrics[0] || null,
    [areaMetrics, selectedAreaId]
  );

  const selectedOperatorLabel =
    selectedOperator === 'ALL'
      ? 'All Operators (Aggregated)'
      : selectedOperator;

  // Initialize Leaflet map when in map view
  useEffect(() => {
    if (viewMode !== 'map') return undefined;
    if (!mapContainerRef.current || mapInstanceRef.current) return undefined;

    const container = mapContainerRef.current;
    const map = L.map(container, {
      center: CUMILLA_CENTER,
      zoom: 13,
      minZoom: 10,
      maxZoom: 18,
      dragging: true,
      touchZoom: true,
      doubleClickZoom: true,
      scrollWheelZoom: true,
      boxZoom: true,
      keyboard: true,
      zoomControl: true,
      inertia: true,
      attributionControl: true,
    });

    // Explicitly ensure interactive handlers are active
    map.dragging.enable();
    map.touchZoom.enable();
    map.doubleClickZoom.enable();
    map.scrollWheelZoom.enable();

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    layerGroupRef.current = layerGroup;

    // Ensure Leaflet recalculates container bounds after grid/CSS layout settles
    const rafId = requestAnimationFrame(() => {
      map.invalidateSize({ pan: false });
    });

    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        map.invalidateSize({ pan: false });
      });
      resizeObserver.observe(container);
    }

    return () => {
      cancelAnimationFrame(rafId);
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      map.remove();
      mapInstanceRef.current = null;
      layerGroupRef.current = null;
      markersByIdRef.current = {};
    };
  }, [viewMode]);

  // Re-render heatmap overlays and markers whenever filtered area metrics or selection changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup || viewMode !== 'map') return;

    layerGroup.clearLayers();
    markersByIdRef.current = {};

    areaMetrics.forEach((area) => {
      if (!area.coords) return;

      const palette = getSmoothHeatPalette(area);
      const isSelected = area.id === selectedAreaId;
      const reportCountFactor = Math.min(Math.max(area.totalReports, 1), 8);

      const severityMultiplier =
        area.statusKey === 'poor'
          ? 1.28
          : area.statusKey === 'moderate'
          ? 1.05
          : area.statusKey === 'good'
          ? 0.9
          : 0.72;

      const baseRadius = 310 + reportCountFactor * 42 * severityMultiplier;

      // Smooth 3-stop radial translucent heat plume
      const rings = [
        { radius: baseRadius * 1.48, color: palette.outer, opacity: 0.14 },
        { radius: baseRadius * 1.04, color: palette.mid, opacity: 0.24 },
        { radius: baseRadius * 0.62, color: palette.core, opacity: 0.36 },
      ];

      rings.forEach((ring) => {
        L.circle(area.coords, {
          radius: ring.radius,
          stroke: isSelected && ring === rings[1],
          color: palette.core,
          weight: isSelected ? 1.5 : 0,
          opacity: 0.65,
          fillColor: ring.color,
          fillOpacity: ring.opacity,
          className: 'netwatch-heat-ring',
          interactive: false,
        }).addTo(layerGroup);
      });

      const marker = L.circleMarker(area.coords, {
        radius: isSelected ? 10 : 8,
        color: isSelected ? '#142B4A' : '#FFFFFF',
        weight: isSelected ? 3 : 2,
        fillColor: palette.core,
        fillOpacity: 1,
        className: 'netwatch-area-marker',
      }).addTo(layerGroup);

      const scoreText =
        area.overallRating !== null ? `${area.overallRating}/5` : 'Insufficient';
      marker.bindTooltip(
        `${area.name} • ${selectedOperatorLabel}: ${scoreText} (${area.totalReports} ${
          area.totalReports === 1 ? 'report' : 'reports'
        })`,
        {
          direction: 'top',
          offset: [0, -10],
        }
      );

      marker.on('click', () => {
        setSelectedAreaId(area.id);
      });

      markersByIdRef.current[area.id] = marker;
    });
  }, [areaMetrics, selectedAreaId, selectedOperatorLabel, viewMode]);

  const handleSelectArea = (area) => {
    setSelectedAreaId(area.id);
    const map = mapInstanceRef.current;
    if (map && area.coords && viewMode === 'map') {
      map.flyTo(area.coords, 14, { duration: 0.45 });
    }
  };

  const handleResetZoom = () => {
    const map = mapInstanceRef.current;
    if (map && viewMode === 'map') {
      map.flyTo(CUMILLA_CENTER, 13, { duration: 0.45 });
    }
  };

  const issueBreakdownList = useMemo(() => {
    if (!selectedArea || !selectedArea.issueCounts) return [];
    return Object.entries(selectedArea.issueCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);
  }, [selectedArea]);

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      {/* Header + View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3.5 sm:px-5">
        <div>
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-[#DC2626]" />
            <h2 className="text-sm font-semibold text-[#142B4A]">
              Cumilla Operator-Specific Network Heat Map
            </h2>
            {isDemoMode && (
              <span className="rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                DEMO DATA
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Filter by mobile operator to inspect carrier-specific signal and internet
            experience across Cumilla pilot areas.
          </p>
        </div>

        <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F8FAFC] p-1">
          <button
            type="button"
            onClick={() => setViewMode('map')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
              viewMode === 'map'
                ? 'bg-[#142B4A] text-white shadow-sm'
                : 'text-slate-600 hover:text-[#142B4A]'
            }`}
          >
            <MapIcon className="h-3.5 w-3.5" />
            Map View
          </button>
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
              viewMode === 'grid'
                ? 'bg-[#142B4A] text-white shadow-sm'
                : 'text-slate-600 hover:text-[#142B4A]'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Area Grid
          </button>
        </div>
      </div>

      {/* Operator Filter Bar */}
      <div className="border-b border-slate-200 bg-[#F8FAFC] px-4 py-3 sm:px-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter heatmap by mobile operator">
            <span className="mr-1 inline-flex items-center gap-1 text-xs font-medium text-slate-600">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#2563EB]" />
              Operator:
            </span>

            <button
              type="button"
              onClick={() => setSelectedOperator('ALL')}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                selectedOperator === 'ALL'
                  ? 'border-[#142B4A] bg-[#142B4A] text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              All Operators
              <span
                className={`rounded px-1 text-[10px] tabular-nums ${
                  selectedOperator === 'ALL'
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {operatorReportCounts.ALL}
              </span>
            </button>

            {OPERATORS.map((op) => {
              const active = selectedOperator === op.id;
              return (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => setSelectedOperator(op.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                    active
                      ? 'border-[#2563EB] bg-[#2563EB] text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: active ? '#FFFFFF' : op.color }}
                  />
                  {op.name}
                  <span
                    className={`rounded px-1 text-[10px] tabular-nums ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {operatorReportCounts[op.id] || 0}
                  </span>
                </button>
              );
            })}
          </div>

          {viewMode === 'map' && (
            <button
              type="button"
              onClick={handleResetZoom}
              className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 transition hover:bg-slate-50"
            >
              Reset Map View
            </button>
          )}
        </div>

        {/* Scope Clarification & Filtered Operator Issue Summary */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="inline-flex items-center gap-1.5 text-slate-600">
            <Info className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
            {selectedOperator === 'ALL' ? (
              <span>
                <strong>Overall community-reported experience</strong> across all 4
                operators combined. Select an operator to isolate carrier quality.
              </span>
            ) : (
              <span>
                Showing <strong>{selectedOperator}</strong> reports only — ratings,
                colors, and issue summaries exclude other operators.
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-slate-600 tabular-nums">
            <span>
              Filtered reports: <strong className="text-[#142B4A]">{operatorIssueSummary.totalReports}</strong>
            </span>
            <span>
              Areas with &ge;{MIN_REPORTS_THRESHOLD} reports:{' '}
              <strong className="text-[#142B4A]">{operatorIssueSummary.activeAreas}/5</strong>
            </span>
            <span>
              Top issue:{' '}
              <strong className="text-[#142B4A]">
                {operatorIssueSummary.topIssue
                  ? `${operatorIssueSummary.topIssue.issue} (${operatorIssueSummary.topIssue.count})`
                  : 'None yet'}
              </strong>
            </span>
          </div>
        </div>
      </div>

      {/* Main Split Body: Map/Grid + Area Detail Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Interactive Map or Area Grid */}
        <div className="border-b border-slate-200 lg:col-span-7 lg:border-b-0 lg:border-r">
          {/* Quick Area Selector Chips */}
          <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-100 bg-white px-4 py-2.5">
            {areaMetrics.map((area) => {
              const isSelected = area.id === selectedArea?.id;
              const palette = getSmoothHeatPalette(area);
              return (
                <button
                  key={area.id}
                  type="button"
                  onClick={() => handleSelectArea(area)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                    isSelected
                      ? 'border-[#2563EB] bg-blue-50 text-[#142B4A] ring-1 ring-[#2563EB]/30'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: palette.core }}
                  />
                  <span>{area.name}</span>
                  <span className="text-[10px] text-slate-500 tabular-nums">
                    {area.statusKey === 'insufficient'
                      ? `(${area.totalReports})`
                      : `${area.overallRating}/5 (${area.totalReports})`}
                  </span>
                </button>
              );
            })}
          </div>

          {viewMode === 'map' ? (
            <div className="relative w-full bg-slate-100" style={{ height: '460px' }}>
              <div
                ref={mapContainerRef}
                style={{ height: '100%', width: '100%', position: 'relative', touchAction: 'none' }}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2">
              {areaMetrics.map((area) => {
                const isSelected = area.id === selectedArea?.id;
                const palette = getSmoothHeatPalette(area);
                return (
                  <button
                    key={area.id}
                    type="button"
                    onClick={() => handleSelectArea(area)}
                    className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition ${
                      isSelected
                        ? 'border-[#2563EB] bg-blue-50/40 ring-1 ring-[#2563EB]'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: palette.core }}
                          />
                          <span className="text-sm font-semibold text-[#142B4A]">
                            {area.name}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {area.bnName}
                        </p>
                      </div>
                      <StatusBadge statusKey={area.statusKey} />
                    </div>

                    <div className="mt-3 flex items-center justify-between text-xs text-slate-600 tabular-nums">
                      <span>
                        Score:{' '}
                        <strong className="text-[#142B4A]">
                          {area.overallRating !== null
                            ? `${area.overallRating}/5`
                            : '—'}
                        </strong>
                      </span>
                      <span>
                        Reports: <strong className="text-[#142B4A]">{area.totalReports}</strong>
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Legend */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-[11px] text-slate-600">
            <div className="flex flex-wrap items-center gap-3.5">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#16A34A]" />
                Good (&ge;4.0)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#EAB308]" />
                Moderate (2.5–3.99)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#DC2626]" />
                Poor (&lt;2.5)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#94A3B8]" />
                Insufficient Data (&lt;{MIN_REPORTS_THRESHOLD} reports)
              </span>
            </div>
            <span className="text-[10px] text-slate-400">
              Approximate neighborhood markers • Not RF tower coverage
            </span>
          </div>
        </div>

        {/* Right: Area Details Panel */}
        <div className="flex flex-col justify-between bg-white p-4 sm:p-5 lg:col-span-5">
          {selectedArea ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3.5">
                <div>
                  <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    Area Details
                  </span>
                  <h3 className="mt-0.5 text-base font-semibold text-[#142B4A]">
                    {selectedArea.name}{' '}
                    <span className="text-xs font-normal text-slate-500">
                      ({selectedArea.bnName})
                    </span>
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Operator:{' '}
                    <span className="font-semibold text-[#142B4A]">
                      {selectedOperatorLabel}
                    </span>
                  </p>
                </div>
                <StatusBadge statusKey={selectedArea.statusKey} size="md" />
              </div>

              {/* Ratings Grid */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-2.5">
                  <div className="flex items-center gap-1 text-[11px] text-slate-500">
                    <Signal className="h-3 w-3 text-[#2563EB]" />
                    Signal
                  </div>
                  <div className="mt-1 text-base font-semibold text-[#142B4A] tabular-nums">
                    {selectedArea.avgSignal !== null
                      ? `${selectedArea.avgSignal}/5`
                      : '—'}
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-2.5">
                  <div className="flex items-center gap-1 text-[11px] text-slate-500">
                    <Wifi className="h-3 w-3 text-[#06B6D4]" />
                    Internet
                  </div>
                  <div className="mt-1 text-base font-semibold text-[#142B4A] tabular-nums">
                    {selectedArea.avgInternet !== null
                      ? `${selectedArea.avgInternet}/5`
                      : '—'}
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-2.5">
                  <div className="text-[11px] text-slate-500">Overall Score</div>
                  <div className="mt-1 text-base font-semibold text-[#142B4A] tabular-nums">
                    {selectedArea.overallRating !== null
                      ? `${selectedArea.overallRating}/5`
                      : '—'}
                  </div>
                </div>
              </div>

              {/* Threshold Notice when < 3 reports */}
              {selectedArea.statusKey === 'insufficient' && (
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
                  <strong>Insufficient Data:</strong>{' '}
                  {selectedArea.totalReports === 0
                    ? `No ${
                        selectedOperator === 'ALL' ? '' : `${selectedOperator} `
                      }reports submitted for ${selectedArea.name} yet.`
                    : `Only ${selectedArea.totalReports} ${
                        selectedArea.totalReports === 1 ? 'report' : 'reports'
                      } found for ${selectedOperatorLabel}. At least ${MIN_REPORTS_THRESHOLD} reports are required before classifying status.`}
                </div>
              )}

              {/* Metrics List */}
              <dl className="divide-y divide-slate-100 rounded-lg border border-slate-200 text-xs">
                <div className="flex items-center justify-between px-3 py-2.5">
                  <dt className="flex items-center gap-1.5 text-slate-500">
                    <MessageSquareText className="h-3.5 w-3.5 text-[#2563EB]" />
                    Total community reports
                  </dt>
                  <dd className="font-semibold text-[#142B4A] tabular-nums">
                    {selectedArea.totalReports}
                  </dd>
                </div>

                <div className="flex items-center justify-between px-3 py-2.5">
                  <dt className="flex items-center gap-1.5 text-slate-500">
                    <AlertTriangle className="h-3.5 w-3.5 text-[#F59E0B]" />
                    Most common issue
                  </dt>
                  <dd className="font-semibold text-[#142B4A]">
                    {selectedArea.topIssue
                      ? `${selectedArea.topIssue} (${selectedArea.topIssueCount})`
                      : 'None reported'}
                  </dd>
                </div>

                <div className="flex items-center justify-between px-3 py-2.5">
                  <dt className="flex items-center gap-1.5 text-slate-500">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    Last report time
                  </dt>
                  <dd className="font-medium text-slate-700 tabular-nums">
                    {selectedArea.lastReportAt
                      ? `${formatRelativeTime(selectedArea.lastReportAt)} • ${formatDateTime(
                          selectedArea.lastReportAt
                        )}`
                      : 'No reports yet'}
                  </dd>
                </div>
              </dl>

              {/* Issue Breakdown for Selected Area + Operator */}
              {issueBreakdownList.length > 0 && (
                <div>
                  <div className="text-[11px] font-medium text-slate-500">
                    Issue breakdown ({selectedArea.name} • {selectedOperatorLabel})
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {issueBreakdownList.map(([issue, count]) => (
                      <span
                        key={issue}
                        className="rounded-md border border-slate-200 bg-[#F8FAFC] px-2 py-0.5 text-[11px] text-slate-700 tabular-nums"
                      >
                        {issue}: <strong>{count}</strong>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : null}

          {selectedArea && onSelectAreaForReport && (
            <button
              type="button"
              onClick={() =>
                onSelectAreaForReport(
                  selectedArea.id,
                  selectedOperator === 'ALL' ? '' : selectedOperator
                )
              }
              className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-blue-700"
            >
              <MapPin className="h-3.5 w-3.5" />
              Report {selectedOperator === 'ALL' ? 'Issue' : selectedOperator} in{' '}
              {selectedArea.name}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
