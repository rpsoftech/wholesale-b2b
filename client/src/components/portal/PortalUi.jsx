import { Link } from "react-router-dom";
import { AlertTriangle, RotateCw } from "lucide-react";

/* -------------------------------------------------------------------------- */
/*  Shared, purely presentational building blocks for the retailer portal.    */
/* -------------------------------------------------------------------------- */

// Account lifecycle → label + chip tones (light surfaces and dark ink panels).
export const ACCOUNT_STATE = {
  APPROVED: {
    label: "Verified trade account",
    short: "Verified",
    chip: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dark: "bg-emerald-400/10 text-emerald-300 ring-emerald-400/30",
    dot: "bg-emerald-500",
  },
  UNDER_REVIEW: {
    label: "KYC under review",
    short: "In review",
    chip: "bg-amber-50 text-amber-700 ring-amber-200",
    dark: "bg-amber-400/10 text-amber-300 ring-amber-400/30",
    dot: "bg-amber-500",
  },
  KYC_PENDING: {
    label: "KYC pending",
    short: "KYC pending",
    chip: "bg-amber-50 text-amber-700 ring-amber-200",
    dark: "bg-amber-400/10 text-amber-300 ring-amber-400/30",
    dot: "bg-amber-500",
  },
  RESUBMIT_REQUIRED: {
    label: "Re-upload required",
    short: "Re-upload",
    chip: "bg-rose-50 text-rose-700 ring-rose-200",
    dark: "bg-rose-400/10 text-rose-300 ring-rose-400/30",
    dot: "bg-rose-500",
  },
  REJECTED: {
    label: "Not approved",
    short: "Rejected",
    chip: "bg-rose-50 text-rose-700 ring-rose-200",
    dark: "bg-rose-400/10 text-rose-300 ring-rose-400/30",
    dot: "bg-rose-500",
  },
  SUSPENDED: {
    label: "Suspended",
    short: "Suspended",
    chip: "bg-rose-50 text-rose-700 ring-rose-200",
    dark: "bg-rose-400/10 text-rose-300 ring-rose-400/30",
    dot: "bg-rose-500",
  },
};

export function accountMeta(state) {
  return ACCOUNT_STATE[state] || ACCOUNT_STATE.KYC_PENDING;
}

export function AccountChip({ state, dark = false, short = false, className = "" }) {
  const m = accountMeta(state);
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${
        dark ? m.dark : m.chip
      } ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${m.dot}`} />
      {short ? m.short : m.label}
    </span>
  );
}

export function initialsOf(name = "") {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || "")
      .join("") || "RP"
  );
}

/** Page heading — eyebrow, serif title (optional gold accent), copy, actions. */
export function PageHeader({ eyebrow, title, accent, desc, actions }) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <div className="text-[11px] font-medium uppercase tracking-[0.32em] text-gold">
            {eyebrow}
          </div>
        )}
        <h1 className="mt-2 marcellus text-[28px] leading-[1.12] text-ink sm:text-[34px]">
          {title}
          {accent && <span className="italic text-gold"> {accent}</span>}
        </h1>
        {desc && (
          <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-muted-ink sm:text-[14px]">
            {desc}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
      )}
    </header>
  );
}

/** Card header row used inside white section cards. */
export function CardHead({ icon: Icon, title, desc, right }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
      <div className="flex min-w-0 items-start gap-3">
        {Icon && (
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/35 bg-ivory text-gold">
            <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} />
          </span>
        )}
        <div className="min-w-0">
          <h2 className="marcellus text-[18px] leading-tight text-ink">{title}</h2>
          {desc && <p className="mt-0.5 text-[12px] text-muted-ink">{desc}</p>}
        </div>
      </div>
      {right}
    </div>
  );
}

/** Designed empty state. */
export function EmptyState({ icon: Icon, title, desc, action, compact = false }) {
  return (
    <div
      className={`relative overflow-hidden text-center ${
        compact ? "px-5 py-10" : "px-6 py-14 sm:py-16"
      }`}
    >
      <div className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-gold/40 bg-white text-gold shadow-[0_10px_30px_-14px_rgba(154,116,49,0.6)]">
        {Icon && <Icon className="h-6 w-6" strokeWidth={1.5} />}
      </div>
      <div className="mt-4 marcellus text-[20px] text-ink">{title}</div>
      {desc && (
        <p className="mx-auto mt-1.5 max-w-sm text-[13px] leading-relaxed text-muted-ink">
          {desc}
        </p>
      )}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

/** Designed error state with a retry button. */
export function ErrorState({ title = "Something went wrong", desc, onRetry, compact = false }) {
  return (
    <div className={`text-center ${compact ? "px-5 py-10" : "px-6 py-14"}`}>
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-600 ring-1 ring-rose-200">
        <AlertTriangle className="h-6 w-6" strokeWidth={1.6} />
      </div>
      <div className="mt-4 marcellus text-[20px] text-ink">{title}</div>
      <p className="mx-auto mt-1.5 max-w-sm text-[13px] leading-relaxed text-muted-ink">
        {desc || "We couldn't reach the trade desk just now. Please try again."}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-ink px-5 text-[13px] font-semibold text-white transition-colors hover:bg-ink-soft"
        >
          <RotateCw className="h-4 w-4 text-gold-bright" />
          Try again
        </button>
      )}
    </div>
  );
}

/** Shimmer block. */
export function Skel({ className = "" }) {
  return <div className={`animate-pulse rounded-lg bg-champagne ${className}`} />;
}

/** Button/link styles shared across portal pages. */
// GOLD_CORE carries no display / height / font-size so callers can set their own.
export const GOLD_CORE =
  "items-center justify-center gap-2 rounded-full bg-gradient-to-b from-gold-bright to-gold px-5 font-semibold text-ink shadow-lg shadow-gold/25 transition-shadow hover:shadow-gold/45 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none";

export const BTN = {
  gold: `inline-flex h-10 text-[13px] ${GOLD_CORE}`,
  ink: "inline-flex h-10 items-center justify-center gap-2 rounded-full bg-ink px-5 text-[13px] font-semibold text-white transition-colors hover:bg-ink-soft disabled:opacity-50",
  line: "inline-flex h-10 items-center justify-center gap-2 rounded-full border border-line bg-white px-4 text-[13px] font-semibold text-ink transition-colors hover:border-gold hover:text-gold disabled:opacity-50",
};

export function GoldLink({ to, children, className = "" }) {
  return (
    <Link to={to} className={`${BTN.gold} ${className}`}>
      {children}
    </Link>
  );
}
