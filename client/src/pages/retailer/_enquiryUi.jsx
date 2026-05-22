// Shared enquiry status styling + small format helpers for the retailer portal.

export const ENQUIRY_STATUS = {
  PENDING: { label: "Pending", chip: "bg-amber-50 text-amber-700 ring-amber-200", dot: "bg-amber-500" },
  IN_REVIEW: { label: "In Review", chip: "bg-blue-50 text-blue-700 ring-blue-200", dot: "bg-blue-500" },
  CONTACTED: { label: "Contacted", chip: "bg-sky-50 text-sky-700 ring-sky-200", dot: "bg-sky-500" },
  QUOTED: { label: "Quoted", chip: "bg-violet-50 text-violet-700 ring-violet-200", dot: "bg-violet-500" },
  NEGOTIATING: { label: "Negotiating", chip: "bg-purple-50 text-purple-700 ring-purple-200", dot: "bg-purple-500" },
  CONFIRMED: { label: "Confirmed", chip: "bg-emerald-50 text-emerald-700 ring-emerald-200", dot: "bg-emerald-500" },
  CLOSED: { label: "Closed", chip: "bg-slate-100 text-slate-600 ring-slate-200", dot: "bg-slate-400" },
  CANCELLED: { label: "Cancelled", chip: "bg-slate-100 text-slate-600 ring-slate-200", dot: "bg-slate-400" },
  REJECTED: { label: "Rejected", chip: "bg-rose-50 text-rose-700 ring-rose-200", dot: "bg-rose-500" },
};

export function statusMeta(status) {
  return ENQUIRY_STATUS[status] || ENQUIRY_STATUS.PENDING;
}

export function StatusPill({ status }) {
  const m = statusMeta(status);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${m.chip}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${m.dot}`} />
      {m.label}
    </span>
  );
}

export function fmtDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function fmtDateTime(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
