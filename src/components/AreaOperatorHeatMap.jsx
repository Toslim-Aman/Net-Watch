import { Grid3X3 } from 'lucide-react';
import { OPERATORS } from '../constants/telecom';

const CELL_STYLES = {
  good: 'bg-emerald-50 border-emerald-200 text-emerald-900',
  moderate: 'bg-amber-50 border-amber-200 text-amber-900',
  poor: 'bg-red-50 border-red-200 text-red-900',
  insufficient: 'bg-slate-50 border-slate-200 text-slate-500',
};

export function AreaOperatorHeatMap({ matrix }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
        <div>
          <div className="flex items-center gap-2">
            <Grid3X3 className="h-4 w-4 text-[#2563EB]" />
            <h2 className="text-sm font-semibold text-[#142B4A]">
              Area × Operator Experience Heat Map Matrix
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Color-coded composite rating (1–5) for each mobile operator across Cumilla
            pilot areas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600">
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded border border-emerald-300 bg-emerald-100" />
            Good (4.0+)
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded border border-amber-300 bg-amber-100" />
            Moderate (2.5–3.99)
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded border border-red-300 bg-red-100" />
            Poor (&lt;2.5)
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded border border-slate-300 bg-slate-100" />
            Insufficient (&lt;3 reports)
          </span>
        </div>
      </div>

      <div className="overflow-x-auto p-4 sm:p-5">
        <table className="w-full min-w-[560px] border-separate border-spacing-2 text-xs">
          <thead>
            <tr>
              <th className="px-2 py-1.5 text-left font-medium text-slate-500">
                Cumilla Area
              </th>
              {OPERATORS.map((op) => (
                <th
                  key={op.id}
                  className="px-2 py-1.5 text-center font-semibold text-[#142B4A]"
                >
                  {op.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matrix.map((row) => (
              <tr key={row.areaId}>
                <td className="pr-3 py-1.5 align-middle">
                  <div className="font-semibold text-[#142B4A]">
                    {row.areaName}
                  </div>
                  <div className="text-[11px] text-slate-500">{row.bnName}</div>
                </td>
                {row.cells.map((cell) => (
                  <td key={cell.operatorId} className="p-0">
                    <div
                      className={`flex flex-col items-center justify-center rounded-lg border px-2 py-2.5 text-center transition ${
                        CELL_STYLES[cell.statusKey] || CELL_STYLES.insufficient
                      }`}
                    >
                      <span className="text-sm font-semibold tabular-nums">
                        {cell.avgScore !== null ? `${cell.avgScore}/5` : '—'}
                      </span>
                      <span className="mt-0.5 text-[10px] opacity-80 tabular-nums">
                        {cell.count > 0
                          ? `${cell.count} ${cell.count === 1 ? 'report' : 'reports'}`
                          : 'No reports'}
                      </span>
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
