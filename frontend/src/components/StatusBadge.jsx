export function TypeBadge({ type }) {
  const isFound = type === 'FOUND';
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${
        isFound
          ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200'
          : 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200'
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${isFound ? 'bg-emerald-500' : 'bg-amber-500'}`} />
      {type}
    </span>
  );
}

const STATUS_STYLES = {
  AVAILABLE: 'bg-sky-50 text-sky-700 ring-sky-200',
  CLAIM_SUBMITTED: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  UNDER_VERIFICATION: 'bg-purple-50 text-purple-700 ring-purple-200',
  RETURNED: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  DISPUTED: 'bg-red-50 text-red-700 ring-red-200',
  PENDING: 'bg-amber-50 text-amber-700 ring-amber-200',
  APPROVED: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  REJECTED: 'bg-red-50 text-red-700 ring-red-200',
  RESOLVED: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  DISMISSED: 'bg-slate-100 text-slate-600 ring-slate-200',
};

export function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || 'bg-slate-100 text-slate-600 ring-slate-200';
  return (
    <span className={`inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-full ring-1 ring-inset ${style}`}>
      {String(status || '').replace(/_/g, ' ')}
    </span>
  );
}

export function AIScoreBadge({ score, recommendation, clueMatchPercentage }) {
  if (score == null) return null;
  const pct = Math.round(score * 100);
  const tone =
    score >= 0.8
      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
      : score >= 0.5
      ? 'bg-amber-50 border-amber-200 text-amber-800'
      : 'bg-red-50 border-red-200 text-red-800';
  const bar =
    score >= 0.8 ? 'bg-emerald-500' : score >= 0.5 ? 'bg-amber-500' : 'bg-red-500';

  return (
    <div className={`rounded-xl border p-3.5 text-sm ${tone}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <span className="font-semibold">AI Verification Score: {pct}%</span>
        <div className="flex items-center gap-2 text-xs font-medium">
          {clueMatchPercentage != null && (
            <span className="px-2 py-0.5 rounded-full bg-white/70 border border-current/15">
              Clue Match: {clueMatchPercentage.toFixed(1)}%
            </span>
          )}
          {recommendation && (
            <span className="px-2 py-0.5 rounded-full bg-white/80 font-semibold border border-current/15">
              {recommendation.replace(/_/g, ' ')}
            </span>
          )}
        </div>
      </div>
      <div className="w-full h-2 bg-white/70 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all ${bar}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
