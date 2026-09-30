/* Pure helpers shared by the admin catalogue pages (Categories, Collections, Masters). */

/** Turn an axios-interceptor rejection into one readable line. */
export function errMsg(err, fallback = "Something went wrong") {
  if (!err) return fallback;
  if (Array.isArray(err.errors) && err.errors.length) {
    const first = err.errors
      .slice(0, 2)
      .map((e) => (e.path ? `${[].concat(e.path).join(".")}: ${e.message}` : e.message))
      .join(" · ");
    return err.message && !/validation/i.test(err.message)
      ? `${err.message} — ${first}`
      : first;
  }
  return err.message || fallback;
}

export function fmtNum(n) {
  return typeof n === "number" ? n.toLocaleString("en-IN") : "—";
}

export function fmtRel(value) {
  if (!value) return "—";
  const mins = Math.floor((Date.now() - new Date(value).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export const INPUT_CLS =
  "admin-glass mt-1.5 w-full rounded-xl px-4 py-2.5 text-sm text-ink/80 placeholder:text-muted-ink/70 outline-none focus:ring-2 focus:ring-gold/20 disabled:opacity-60";

export const LABEL_CLS =
  "text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-ink/70";

/** Parse a sort-order text field → int | undefined | NaN (invalid). */
export function parseSort(v) {
  const t = String(v ?? "").trim();
  if (t === "") return undefined;
  const n = Number(t);
  return Number.isInteger(n) && n >= 0 && n <= 9999 ? n : NaN;
}

/** Normalise an optional URL input → string | null. */
export function optUrl(v) {
  const t = String(v ?? "").trim();
  return t ? t : null;
}

export function isValidUrl(v) {
  if (!v) return true;
  try {
    const u = new URL(v);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}
