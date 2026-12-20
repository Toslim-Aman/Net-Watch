import {
  AlertCircle,
  CheckCircle2,
  Database,
  MapPin,
  Radio,
  ShieldAlert,
} from 'lucide-react';
import { MIN_REPORTS_THRESHOLD, PILOT_AREAS } from '../constants/telecom';
import { StatusBadge } from '../components/StatusBadge';

export function AboutPage({ isFirebaseConfigured, projectId, onNavigate }) {
  return (
    <div className="space-y-6 max-w-4xl">
      {/* Overview */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#142B4A] text-white">
            <Radio className="h-5 w-5 text-[#06B6D4]" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-[#142B4A]">
              Net Watch — Community-Powered Telecom Intelligence
            </h2>
            <p className="text-xs text-slate-500">
              Know Your Network. Report Problems. Improve Connectivity.
            </p>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-700">
          Net Watch is a civic telecom feedback platform built for mobile users in{' '}
          <strong>Cumilla, Bangladesh</strong>. Residents, commuters, and students can
          log localized connectivity issues—such as slow mobile data, weak indoor signal,
          or dropped calls—so recurring problem zones become visible to both the
          community and telecom service teams.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-3.5">
            <MapPin className="h-4 w-4 text-[#2563EB]" />
            <h3 className="mt-2 text-xs font-semibold text-[#142B4A]">
              5 Pilot Areas
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Focused on {PILOT_AREAS.map((a) => a.name).join(', ')}.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-3.5">
            <Database className="h-4 w-4 text-[#06B6D4]" />
            <h3 className="mt-2 text-xs font-semibold text-[#142B4A]">
              Real-Time Firestore Sync
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Every submitted report updates dashboard metrics and insights immediately
              via Cloud Firestore listeners.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-3.5">
            <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
            <h3 className="mt-2 text-xs font-semibold text-[#142B4A]">
              Threshold Safeguard
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Areas require at least {MIN_REPORTS_THRESHOLD} community reports before a
              Good, Moderate, or Poor rating is shown.
            </p>
          </div>
        </div>
      </section>

      {/* Methodology */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-sm font-semibold text-[#142B4A]">
          How Status Classification Works
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Area experience is computed from the combined average of Signal Quality (1–5)
          and Internet Experience (1–5).
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
            <div>
              <p className="text-xs font-medium text-[#142B4A]">Score 4.00 – 5.00</p>
              <p className="text-[11px] text-slate-500">
                At least {MIN_REPORTS_THRESHOLD} reports submitted
              </p>
            </div>
            <StatusBadge statusKey="good" size="md" />
          </div>

          <div className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
            <div>
              <p className="text-xs font-medium text-[#142B4A]">Score 2.50 – 3.99</p>
              <p className="text-[11px] text-slate-500">
                At least {MIN_REPORTS_THRESHOLD} reports submitted
              </p>
            </div>
            <StatusBadge statusKey="moderate" size="md" />
          </div>

          <div className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
            <div>
              <p className="text-xs font-medium text-[#142B4A]">Score 1.00 – 2.49</p>
              <p className="text-[11px] text-slate-500">
                At least {MIN_REPORTS_THRESHOLD} reports submitted
              </p>
            </div>
            <StatusBadge statusKey="poor" size="md" />
          </div>

          <div className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
            <div>
              <p className="text-xs font-medium text-[#142B4A]">
                Fewer than {MIN_REPORTS_THRESHOLD} reports
              </p>
              <p className="text-[11px] text-slate-500">
                Avoids misleading scores from small samples
              </p>
            </div>
            <StatusBadge statusKey="insufficient" size="md" />
          </div>
        </div>
      </section>

      {/* Disclaimer + Firebase Status */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#F59E0B]" />
          <div>
            <h3 className="text-sm font-semibold text-[#142B4A]">
              Important Methodology & Data Disclaimer
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Net Watch is NOT an official telecom coverage measurement platform. It
              does not access cell tower hardware telemetry, official operator KPIs, or
              calibrated drive-test speed measurements. All insights reflect voluntary
              community-submitted experiences (or clearly labeled DEMO DATA when demo
              preview is enabled).
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-lg border border-slate-200 bg-[#F8FAFC] p-4">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
          <div className="space-y-2 text-xs text-slate-700">
            <div>
              <span className="font-semibold text-[#142B4A]">
                Firebase Connection:{' '}
              </span>
              {isFirebaseConfigured
                ? `Active and configured for project "${projectId}".`
                : 'Not configured yet. Copy .env.example to .env and add your Net Watch Firebase web app config values.'}
            </div>
            {!isFirebaseConfigured && (
              <pre className="overflow-x-auto rounded-md border border-slate-200 bg-white p-2.5 text-[11px] text-slate-600">
{`VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...`}
              </pre>
            )}
          </div>
        </div>

        <div className="pt-1">
          <button
            type="button"
            onClick={() => onNavigate('report')}
            className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-medium text-white transition hover:bg-blue-700"
          >
            Submit a Community Report
          </button>
        </div>
      </section>
    </div>
  );
}
