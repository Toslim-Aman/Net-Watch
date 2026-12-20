import { ISSUE_TYPE_BN, MIN_REPORTS_THRESHOLD } from '../constants/telecom.js';

/**
 * Generates deterministic, clear Bangla community summaries from current report metrics.
 * Used as a safe, zero-key fallback whenever no backend Gemini proxy is configured.
 */
export function generateRuleBasedBanglaInsights(reports, areaMetrics) {
  if (!reports || reports.length === 0) {
    return {
      mode: 'rule-based',
      headline: 'এখনো কোনো কমিউনিটি রিপোর্ট পাওয়া যায়নি।',
      areaInsights: [],
    };
  }

  const areaInsights = areaMetrics.map((area) => {
    if (area.totalReports === 0) {
      return {
        areaId: area.id,
        areaName: area.name,
        bnName: area.bnName,
        statusKey: area.statusKey,
        text: `${area.bnName} এলাকায় এখনো কোনো ব্যবহারকারীর রিপোর্ট জমা পড়েনি।`,
      };
    }

    if (area.totalReports < MIN_REPORTS_THRESHOLD) {
      return {
        areaId: area.id,
        areaName: area.name,
        bnName: area.bnName,
        statusKey: area.statusKey,
        text: `${area.bnName} এলাকায় মাত্র ${area.totalReports}টি রিপোর্ট পাওয়া গেছে; নির্ভরযোগ্য মূল্যায়নের জন্য আরও রিপোর্ট প্রয়োজন (Insufficient Data)।`,
      };
    }

    const topIssueLabel = area.topIssue || 'Other';

    if (area.statusKey === 'good') {
      return {
        areaId: area.id,
        areaName: area.name,
        bnName: area.bnName,
        statusKey: area.statusKey,
        text: `${area.bnName} এলাকায় সামগ্রিক নেটওয়ার্ক অভিজ্ঞতা তুলনামূলক ভালো (${area.totalReports}টি রিপোর্ট, গড় স্কোর ${area.overallRating}/5)।`,
      };
    }

    return {
      areaId: area.id,
      areaName: area.name,
      bnName: area.bnName,
      statusKey: area.statusKey,
      text: `${area.bnName} এলাকায় ব্যবহারকারীদের মধ্যে ${topIssueLabel} নিয়ে তুলনামূলক বেশি অভিযোগ পাওয়া গেছে (${area.topIssueCount}টি রিপোর্ট, গড় ইন্টারনেট ${area.avgInternet}/5)।`,
    };
  });

  const mostAffectedArea = [...areaMetrics]
    .filter((a) => a.totalReports >= MIN_REPORTS_THRESHOLD)
    .sort((a, b) => (a.overallRating ?? 5) - (b.overallRating ?? 5))[0];

  const headline = mostAffectedArea
    ? `${mostAffectedArea.bnName} এলাকায় ব্যবহারকারীদের মধ্যে ${ISSUE_TYPE_BN[mostAffectedArea.topIssue] || mostAffectedArea.topIssue} নিয়ে তুলনামূলক বেশি অভিযোগ পাওয়া গেছে।`
    : `কুমিল্লায় মোট ${reports.length}টি কমিউনিটি রিপোর্ট পাওয়া গেছে; প্রতিটি এলাকায় অন্তত ${MIN_REPORTS_THRESHOLD}টি রিপোর্ট হলে পূর্ণাঙ্গ বিশ্লেষণ দেখা যাবে।`;

  return {
    mode: 'rule-based',
    headline,
    areaInsights,
  };
}

/**
 * Optional backend proxy integration for Gemini AI summary.
 * Never exposes API keys in the frontend bundle.
 */
export async function fetchGeminiBanglaSummary(areaMetrics, totalReports) {
  const proxyUrl = import.meta.env.VITE_GEMINI_PROXY_URL?.trim();
  if (!proxyUrl) {
    return null;
  }

  const compactSummary = areaMetrics.map((a) => ({
    area: a.name,
    bnName: a.bnName,
    totalReports: a.totalReports,
    avgSignal: a.avgSignal,
    avgInternet: a.avgInternet,
    topIssue: a.topIssue,
    status: a.status.label,
  }));

  const response = await fetch(proxyUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      city: 'Cumilla, Bangladesh',
      totalReports,
      areas: compactSummary,
      language: 'bn',
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini summary endpoint returned ${response.status}`);
  }

  const data = await response.json();
  return data?.summary || null;
}
