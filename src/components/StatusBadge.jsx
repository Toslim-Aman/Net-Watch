import { STATUS_CONFIG } from '../constants/telecom';

export function StatusBadge({ statusKey, size = 'sm' }) {
  const cfg = STATUS_CONFIG[statusKey] || STATUS_CONFIG.insufficient;
  const sizeClass =
    size === 'md' ? 'px-2.5 py-1 text-xs' : 'px-2 py-0.5 text-[11px]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border font-medium ${sizeClass} ${cfg.badgeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dotClass}`} />
      {cfg.label}
    </span>
  );
}

export function DataSourceBadge({ isDemoMode }) {
  if (isDemoMode) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">
        <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
        DEMO DATA
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
      <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
      LIVE COMMUNITY DATA
    </span>
  );
}
