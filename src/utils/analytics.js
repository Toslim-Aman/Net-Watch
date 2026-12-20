import {
  ISSUE_TYPES,
  MIN_REPORTS_THRESHOLD,
  OPERATORS,
  PILOT_AREAS,
  STATUS_CONFIG,
} from '../constants/telecom.js';

export function getAreaStatusKey(reportCount, overallRating) {
  if (reportCount < MIN_REPORTS_THRESHOLD || overallRating === null) {
    return 'insufficient';
  }
  if (overallRating >= 4) return 'good';
  if (overallRating >= 2.5) return 'moderate';
  return 'poor';
}

export function filterReportsByOperator(reports, operatorFilter = 'ALL') {
  if (!Array.isArray(reports)) return [];
  if (!operatorFilter || operatorFilter === 'ALL') return reports;
  return reports.filter((r) => r.operator === operatorFilter);
}

export function getMostFrequentIssue(reports) {
  if (!reports || !reports.length) return null;
  const counts = {};
  for (const r of reports) {
    const key = r.issueType || 'Other';
    counts[key] = (counts[key] || 0) + 1;
  }
  let topIssue = null;
  let topCount = 0;
  for (const [issue, count] of Object.entries(counts)) {
    if (count > topCount) {
      topIssue = issue;
      topCount = count;
    }
  }
  return topIssue ? { issue: topIssue, count: topCount } : null;
}

export function getLatestReportDate(reports) {
  if (!reports || !reports.length) return null;
  let latestMs = -Infinity;
  for (const r of reports) {
    if (!r.createdAt) continue;
    const d = r.createdAt instanceof Date ? r.createdAt : new Date(r.createdAt);
    const ms = d.getTime();
    if (!Number.isNaN(ms) && ms > latestMs) {
      latestMs = ms;
    }
  }
  return latestMs > -Infinity ? new Date(latestMs) : null;
}

export function computeAreaMetrics(reports, operatorFilter = 'ALL') {
  const scopedReports = filterReportsByOperator(reports, operatorFilter);

  const groupedByArea = new Map(PILOT_AREAS.map((area) => [area.id, []]));
  for (const report of scopedReports) {
    if (groupedByArea.has(report.area)) {
      groupedByArea.get(report.area).push(report);
    }
  }

  return PILOT_AREAS.map((area) => {
    const areaReports = groupedByArea.get(area.id) || [];
    const totalReports = areaReports.length;

    if (totalReports === 0) {
      return {
        ...area,
        selectedOperator: operatorFilter,
        totalReports: 0,
        avgSignal: null,
        avgInternet: null,
        overallRating: null,
        topIssue: null,
        topIssueCount: 0,
        issueCounts: {},
        lastReportAt: null,
        statusKey: 'insufficient',
        status: STATUS_CONFIG.insufficient,
        reports: [],
      };
    }

    const sumSignal = areaReports.reduce((acc, r) => acc + Number(r.signalRating || 0), 0);
    const sumInternet = areaReports.reduce((acc, r) => acc + Number(r.internetRating || 0), 0);

    const avgSignalRaw = sumSignal / totalReports;
    const avgInternetRaw = sumInternet / totalReports;
    const overallRaw = (avgSignalRaw + avgInternetRaw) / 2;

    const avgSignal = Number(avgSignalRaw.toFixed(2));
    const avgInternet = Number(avgInternetRaw.toFixed(2));
    const overallRating = Number(overallRaw.toFixed(2));
    const statusKey = getAreaStatusKey(totalReports, overallRaw);
    const topIssueInfo = getMostFrequentIssue(areaReports);

    const issueCounts = {};
    for (const r of areaReports) {
      const key = r.issueType || 'Other';
      issueCounts[key] = (issueCounts[key] || 0) + 1;
    }

    return {
      ...area,
      selectedOperator: operatorFilter,
      totalReports,
      avgSignal,
      avgInternet,
      overallRating,
      topIssue: topIssueInfo?.issue || null,
      topIssueCount: topIssueInfo?.count || 0,
      issueCounts,
      lastReportAt: getLatestReportDate(areaReports),
      statusKey,
      status: STATUS_CONFIG[statusKey],
      reports: areaReports,
    };
  });
}

export function computeOperatorMetrics(reports) {
  return OPERATORS.map((op) => {
    const opReports = reports.filter((r) => r.operator === op.id);
    const totalReports = opReports.length;

    if (totalReports === 0) {
      return {
        ...op,
        totalReports: 0,
        avgSignal: null,
        avgInternet: null,
        overallRating: null,
        topIssue: null,
        topIssueCount: 0,
        meetsThreshold: false,
      };
    }

    const sumSignal = opReports.reduce((acc, r) => acc + Number(r.signalRating || 0), 0);
    const sumInternet = opReports.reduce((acc, r) => acc + Number(r.internetRating || 0), 0);

    const avgSignalRaw = sumSignal / totalReports;
    const avgInternetRaw = sumInternet / totalReports;
    const overallRaw = (avgSignalRaw + avgInternetRaw) / 2;

    const avgSignal = Number(avgSignalRaw.toFixed(2));
    const avgInternet = Number(avgInternetRaw.toFixed(2));
    const overallRating = Number(overallRaw.toFixed(2));
    const topIssueInfo = getMostFrequentIssue(opReports);

    return {
      ...op,
      totalReports,
      avgSignal,
      avgInternet,
      overallRating,
      topIssue: topIssueInfo?.issue || null,
      topIssueCount: topIssueInfo?.count || 0,
      meetsThreshold: totalReports >= MIN_REPORTS_THRESHOLD,
    };
  });
}

export function computeIssueDistribution(reports) {
  const counts = Object.fromEntries(ISSUE_TYPES.map((type) => [type, 0]));
  for (const r of reports) {
    const key = counts[r.issueType] !== undefined ? r.issueType : 'Other';
    counts[key] += 1;
  }
  return ISSUE_TYPES.map((issue) => ({
    issue,
    count: counts[issue],
  }));
}

export function computeDashboardSummary(reports, areaMetrics, operatorMetrics) {
  const totalReports = reports.length;
  const monitoredAreasCount = PILOT_AREAS.length;
  const activeAreasCount = areaMetrics.filter((a) => a.totalReports >= MIN_REPORTS_THRESHOLD).length;

  const topIssueInfo = getMostFrequentIssue(reports);

  const ratedOperators = operatorMetrics
    .filter((op) => op.totalReports > 0 && op.overallRating !== null)
    .sort((a, b) => {
      if (b.overallRating !== a.overallRating) return b.overallRating - a.overallRating;
      return b.totalReports - a.totalReports;
    });

  const bestOperator = ratedOperators.length > 0 ? ratedOperators[0] : null;

  return {
    totalReports,
    monitoredAreasCount,
    activeAreasCount,
    mostReportedIssue: topIssueInfo,
    bestOperator,
  };
}

export function computeAreaOperatorMatrix(reports) {
  return PILOT_AREAS.map((area) => {
    const cells = OPERATORS.map((op) => {
      const matches = reports.filter(
        (r) => r.area === area.id && r.operator === op.id
      );
      const count = matches.length;
      if (count === 0) {
        return {
          operatorId: op.id,
          operatorName: op.name,
          count: 0,
          avgScore: null,
          statusKey: 'insufficient',
        };
      }
      const total = matches.reduce(
        (acc, r) =>
          acc + (Number(r.signalRating || 0) + Number(r.internetRating || 0)) / 2,
        0
      );
      const avgScoreRaw = total / count;
      const avgScore = Number(avgScoreRaw.toFixed(2));
      const statusKey = getAreaStatusKey(count, avgScoreRaw);

      return {
        operatorId: op.id,
        operatorName: op.name,
        count,
        avgScore,
        statusKey,
      };
    });

    return {
      areaId: area.id,
      areaName: area.name,
      bnName: area.bnName,
      cells,
    };
  });
}

export function formatRelativeTime(date) {
  if (!date) return 'No reports yet';
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return 'Unknown';
  const diffSec = Math.floor((Date.now() - d.getTime()) / 1000);
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

export function formatDateTime(date) {
  if (!date) return '—';
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}
