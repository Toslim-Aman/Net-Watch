import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Send,
  ShieldCheck,
  Signal,
  Wifi,
} from 'lucide-react';
import {
  ISSUE_TYPES,
  OPERATORS,
  PILOT_AREAS,
  RATING_LABELS,
} from '../constants/telecom';
import { submitReportToFirestore } from '../services/reportsService';

const INITIAL_FORM = {
  area: '',
  operator: '',
  signalRating: 0,
  internetRating: 0,
  issueType: '',
  comment: '',
};

function RatingSelector({ label, icon: Icon, value, onChange, error }) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-1.5 text-xs font-medium text-[#142B4A]">
          <Icon className="h-3.5 w-3.5 text-[#2563EB]" />
          {label} <span className="text-[#DC2626]">*</span>
        </label>
        {value > 0 && (
          <span className="text-xs font-medium text-slate-600">
            {value}/5 — {RATING_LABELS[value]}
          </span>
        )}
      </div>
      <div className="mt-2 grid grid-cols-5 gap-2">
        {[1, 2, 3, 4, 5].map((rating) => {
          const selected = value === rating;
          return (
            <button
              key={rating}
              type="button"
              onClick={() => onChange(rating)}
              className={`flex flex-col items-center justify-center rounded-lg border py-2 text-xs font-medium transition ${
                selected
                  ? 'border-[#2563EB] bg-blue-50 text-[#142B4A] ring-1 ring-[#2563EB]'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <span className="text-sm font-semibold tabular-nums">{rating}</span>
              <span className="hidden text-[10px] text-slate-500 sm:block">
                {RATING_LABELS[rating]}
              </span>
            </button>
          );
        })}
      </div>
      {error && <p className="mt-1.5 text-xs text-[#DC2626]">{error}</p>}
    </div>
  );
}

export function ReportProblemPage({
  preselectedArea,
  preselectedOperator,
  isFirebaseConfigured,
  onNavigate,
  onReportSubmitted,
}) {
  const [form, setForm] = useState({
    ...INITIAL_FORM,
    area: preselectedArea || '',
    operator: preselectedOperator || '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState({ type: null, message: '' });

  useEffect(() => {
    if (preselectedArea || preselectedOperator) {
      setForm((prev) => ({
        ...prev,
        area: preselectedArea || prev.area,
        operator: preselectedOperator || prev.operator,
      }));
    }
  }, [preselectedArea, preselectedOperator]);

  const validate = () => {
    const errors = {};
    if (!form.area) errors.area = 'Please select one of the five Cumilla pilot areas.';
    if (!form.operator) errors.operator = 'Please select your mobile operator.';
    if (form.signalRating < 1 || form.signalRating > 5) {
      errors.signalRating = 'Please rate signal quality from 1 to 5.';
    }
    if (form.internetRating < 1 || form.internetRating > 5) {
      errors.internetRating = 'Please rate internet experience from 1 to 5.';
    }
    if (!form.issueType) errors.issueType = 'Please select the primary issue type.';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSubmitState({ type: null, message: '' });
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await submitReportToFirestore(form);
      setSubmitState({
        type: 'success',
        message:
          'Your network experience report has been saved to Cloud Firestore. Dashboard and insights are updated automatically.',
      });
      setForm(INITIAL_FORM);
      setFieldErrors({});
      if (onReportSubmitted) onReportSubmitted();
    } catch (error) {
      setSubmitState({
        type: 'error',
        message:
          error?.message ||
          'Failed to submit your report. Please check your connection and try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-2">
        <div className="border-b border-slate-200 pb-4">
          <h2 className="text-base font-semibold text-[#142B4A]">
            Submit a Community Network Report
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Share real-world mobile connectivity feedback in Cumilla to help identify
            recurring problem zones.
          </p>
        </div>

        {!isFirebaseConfigured && (
          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
            <div>
              <span className="font-semibold">Firebase not configured yet:</span>{' '}
              Configure your Net Watch Firebase web app keys in{' '}
              <code className="rounded bg-amber-100 px-1 py-0.5">.env</code> before
              submitting live reports to Firestore.
            </div>
          </div>
        )}

        {submitState.type === 'success' && (
          <div className="mt-4 flex flex-col gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
              <p className="text-xs font-medium text-emerald-900">
                {submitState.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="shrink-0 rounded-lg bg-[#16A34A] px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
            >
              View Dashboard
            </button>
          </div>
        )}

        {submitState.type === 'error' && (
          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
            <p className="text-xs font-medium text-red-900">{submitState.message}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Area */}
            <div>
              <label
                htmlFor="area-select"
                className="block text-xs font-medium text-[#142B4A]"
              >
                Area in Cumilla <span className="text-[#DC2626]">*</span>
              </label>
              <select
                id="area-select"
                value={form.area}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, area: e.target.value }));
                  setFieldErrors((prev) => ({ ...prev, area: undefined }));
                }}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#1E293B] outline-none transition focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
              >
                <option value="">Select pilot area...</option>
                {PILOT_AREAS.map((area) => (
                  <option key={area.id} value={area.id}>
                    {area.name} ({area.bnName})
                  </option>
                ))}
              </select>
              {fieldErrors.area && (
                <p className="mt-1 text-xs text-[#DC2626]">{fieldErrors.area}</p>
              )}
            </div>

            {/* Mobile Operator */}
            <div>
              <label
                htmlFor="operator-select"
                className="block text-xs font-medium text-[#142B4A]"
              >
                Mobile Operator <span className="text-[#DC2626]">*</span>
              </label>
              <select
                id="operator-select"
                value={form.operator}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, operator: e.target.value }));
                  setFieldErrors((prev) => ({ ...prev, operator: undefined }));
                }}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#1E293B] outline-none transition focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
              >
                <option value="">Select operator...</option>
                {OPERATORS.map((op) => (
                  <option key={op.id} value={op.id}>
                    {op.name}
                  </option>
                ))}
              </select>
              {fieldErrors.operator && (
                <p className="mt-1 text-xs text-[#DC2626]">{fieldErrors.operator}</p>
              )}
            </div>
          </div>

          <RatingSelector
            label="Signal Quality (1–5)"
            icon={Signal}
            value={form.signalRating}
            onChange={(val) => {
              setForm((prev) => ({ ...prev, signalRating: val }));
              setFieldErrors((prev) => ({ ...prev, signalRating: undefined }));
            }}
            error={fieldErrors.signalRating}
          />

          <RatingSelector
            label="Internet Experience (1–5)"
            icon={Wifi}
            value={form.internetRating}
            onChange={(val) => {
              setForm((prev) => ({ ...prev, internetRating: val }));
              setFieldErrors((prev) => ({ ...prev, internetRating: undefined }));
            }}
            error={fieldErrors.internetRating}
          />

          {/* Issue Type */}
          <div>
            <label
              htmlFor="issue-select"
              className="block text-xs font-medium text-[#142B4A]"
            >
              Primary Issue Type <span className="text-[#DC2626]">*</span>
            </label>
            <select
              id="issue-select"
              value={form.issueType}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, issueType: e.target.value }));
                setFieldErrors((prev) => ({ ...prev, issueType: undefined }));
              }}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#1E293B] outline-none transition focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
            >
              <option value="">Select issue type...</option>
              {ISSUE_TYPES.map((issue) => (
                <option key={issue} value={issue}>
                  {issue}
                </option>
              ))}
            </select>
            {fieldErrors.issueType && (
              <p className="mt-1 text-xs text-[#DC2626]">{fieldErrors.issueType}</p>
            )}
          </div>

          {/* Comment */}
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="comment-input"
                className="block text-xs font-medium text-[#142B4A]"
              >
                Additional Comments <span className="text-slate-400">(Optional)</span>
              </label>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {form.comment.length}/400
              </span>
            </div>
            <textarea
              id="comment-input"
              rows={3}
              maxLength={400}
              value={form.comment}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, comment: e.target.value }))
              }
              placeholder="e.g., Indoor signal drops near Kandirpar Pubali Chattar after 6 PM..."
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#1E293B] placeholder:text-slate-400 outline-none transition focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                setForm(INITIAL_FORM);
                setFieldErrors({});
                setSubmitState({ type: null, message: '' });
              }}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Reset
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-blue-700 active:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" />
                  Submit Report
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Side Transparency Panel */}
      <aside className="space-y-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#16A34A]" />
            <h3 className="text-sm font-semibold text-[#142B4A]">
              How Reports Are Used
            </h3>
          </div>
          <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-600">
            <li>
              1. Saved directly to Cloud Firestore (<code className="text-[#142B4A]">reports</code>{' '}
              collection) with a server timestamp.
            </li>
            <li>
              2. Aggregated automatically to update Cumilla area status cards and
              operator averages in real time.
            </li>
            <li>
              3. No account login or phone number is required. Please avoid sharing
              personal contact details in comments.
            </li>
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-[#142B4A]">
            Rating Scale Guide
          </h3>
          <div className="mt-3 space-y-2 text-xs text-slate-600">
            <div className="flex justify-between">
              <span className="font-medium text-[#142B4A]">5 — Excellent</span>
              <span>Full bars, fast & reliable</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium text-[#142B4A]">4 — Good</span>
              <span>Minor slowdowns only</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium text-[#142B4A]">3 — Fair</span>
              <span>Usable, occasional drops</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium text-[#142B4A]">2 — Poor</span>
              <span>Frequent buffering/drops</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium text-[#142B4A]">1 — Very Poor</span>
              <span>Unusable / No service</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
