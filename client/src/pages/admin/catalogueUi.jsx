/* Shared building blocks for the admin catalogue taxonomy pages
 * (Categories, Collections, Masters). Admin theme: ivory / ink / antique gold. */
import { Loader2, AlertTriangle, RefreshCw } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "../../components/ui/dialog";
import { cdnImg } from "../../utils/cdnImage";

export function Kpi({ label, value, icon: Icon, tone = "gold", sub }) {
  const toneMap = {
    gold: "bg-champagne text-gold",
    emerald: "bg-emerald-100 text-emerald-600",
    ink: "bg-ivory text-ink/80",
    red: "bg-red-50 text-red-600",
  };
  return (
    <div className="admin-card rounded-xl p-4 sm:p-5 flex items-center gap-3 sm:gap-4">
      <div
        className={`hidden sm:flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${toneMap[tone] || toneMap.gold}`}
      >
        {Icon && <Icon className="h-5 w-5" />}
      </div>
      <div className="min-w-0">
        <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-ink/70 truncate">
          {label}
        </div>
        <div className="mt-1 text-2xl sm:text-3xl font-semibold text-ink">
          {value}
        </div>
        {sub && <div className="text-[11px] text-muted-ink truncate">{sub}</div>}
      </div>
    </div>
  );
}

export function Tabs({ tabs, value, onChange, counts }) {
  return (
    <div className="admin-card rounded-xl p-1 flex overflow-x-auto no-scrollbar flex-1 min-w-0">
      {tabs.map((t) => (
        <button
          key={t.key}
          type="button"
          onClick={() => onChange(t.key)}
          className={`flex items-center gap-1.5 rounded-xl px-3.5 sm:px-4 py-2 text-sm font-medium whitespace-nowrap transition ${
            value === t.key ? "admin-active text-ink" : "text-muted-ink hover:text-ink/80"
          }`}
        >
          {t.icon && <t.icon className="h-4 w-4" />}
          {t.label}
          {counts && (
            <span
              className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                value === t.key ? "bg-ink text-white" : "bg-ivory text-muted-ink"
              }`}
            >
              {counts[t.key] ?? 0}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

export function StatusChip({ active, activeLabel = "Active", inactiveLabel = "Inactive" }) {
  return (
    <span
      className={`shrink-0 rounded-md border bg-white px-2 py-0.5 text-[10px] font-medium ${
        active ? "border-emerald-400 text-emerald-600" : "border-gold-pale text-muted-ink"
      }`}
    >
      {active ? activeLabel : inactiveLabel}
    </span>
  );
}

export function ErpChip() {
  return (
    <span
      title="Synced from the ERP"
      className="shrink-0 rounded-md border border-gold-bright bg-white px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-gold"
    >
      ERP
    </span>
  );
}

export function Toggle({ checked, onChange, disabled, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition disabled:opacity-60 ${
        checked ? "bg-ink" : "bg-line"
      }`}
    >
      <span
        className={`inline-block h-5 w-5 rounded-full bg-white shadow transition ${
          checked ? "translate-x-5" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

export function LoadingState({ label = "Loading…" }) {
  return (
    <div className="admin-card rounded-xl py-16 flex items-center justify-center gap-2 text-sm text-muted-ink">
      <Loader2 className="h-4 w-4 animate-spin text-gold" /> {label}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="admin-card rounded-xl py-14 px-4 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <div className="mt-3 text-sm font-semibold text-ink">Couldn’t load data</div>
      <div className="mt-1 text-xs text-muted-ink">{message}</div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="admin-glass mt-4 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium text-ink/80 hover:bg-ivory"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Retry
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, hint }) {
  return (
    <div className="px-3 py-14 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-champagne text-gold">
        {Icon && <Icon className="h-6 w-6" />}
      </div>
      <div className="mt-3 text-sm font-semibold text-ink">{title}</div>
      {hint && <div className="mt-1 text-xs text-muted-ink">{hint}</div>}
    </div>
  );
}

/** Thumbnail: the image if there is one, else a gold monogram tile. */
export function Thumb({ src, name, icon: Icon, size = "h-10 w-10" }) {
  if (src) {
    return (
      <img
        src={cdnImg(src, 160)}
        alt=""
        loading="lazy"
        className={`${size} shrink-0 rounded-xl object-cover border border-line bg-ivory`}
        onError={(e) => {
          e.currentTarget.style.visibility = "hidden";
        }}
      />
    );
  }
  const mono = (name || "")
    .replace(/[^A-Za-z0-9 ]/g, " ")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
  return (
    <div
      className={`${size} shrink-0 flex items-center justify-center rounded-xl bg-champagne text-gold`}
    >
      {mono ? (
        <span className="text-xs font-semibold tracking-wide">{mono}</span>
      ) : (
        Icon && <Icon className="h-5 w-5" />
      )}
    </div>
  );
}

/** Dialog shell with header / scrollable body / footer (Cancel + primary). */
export function FormDialog({
  open,
  onClose,
  icon: Icon,
  title,
  description,
  onSubmit,
  saving,
  submitLabel = "Save",
  children,
}) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && !saving && onClose()}>
      <DialogContent className="admin-card !bg-white !rounded-xl border-0 !p-0 !max-w-lg sm:!max-w-lg !w-[calc(100vw-2rem)] max-h-[88vh] overflow-hidden poppins">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit();
          }}
          className="flex max-h-[88vh] flex-col"
        >
          <div className="px-5 sm:px-6 py-5 border-b border-line">
            <div className="flex items-center gap-3">
              {Icon && (
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-champagne text-gold">
                  <Icon className="h-5 w-5" />
                </div>
              )}
              <div className="min-w-0">
                <DialogTitle className="!text-base !font-semibold !text-ink !leading-tight">
                  {title}
                </DialogTitle>
                <DialogDescription className="!text-xs !text-muted-ink !font-normal mt-0.5">
                  {description}
                </DialogDescription>
              </div>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-4 no-scrollbar">
            {children}
          </div>
          <div className="px-5 sm:px-6 py-4 border-t border-line flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="admin-glass rounded-xl px-4 py-2.5 text-sm font-medium text-ink/80 hover:bg-ivory disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="admin-cta flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitLabel}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

