import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  Database,
  Package,
  Layers,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Eye,
  EyeOff,
  ImageOff,
  Server,
  CalendarClock,
  X,
  ArrowUpRight,
  FileWarning,
} from "lucide-react";
import { toast } from "sonner";
import PageHeader from "../../components/AdminLayout/PageHeader.jsx";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "../../components/ui/dialog";
import { erpSyncApi } from "../../api/erpSync";

const LOG_PAGE_SIZE = 15;
const POLL_MS = 3000;

const SCOPE_LABEL = { all: "Full sync", products: "Products", masters: "Master data" };
const ENTITY_LABEL = { PRODUCT: "Products", MASTER_DATA: "Master data" };
const TRIGGER_LABEL = { CRON: "Scheduled", MANUAL: "Manual", WEBHOOK: "Webhook" };

const ENTITY_FILTERS = [
  { key: "", label: "All" },
  { key: "PRODUCT", label: "Products" },
  { key: "MASTER_DATA", label: "Master data" },
];
const STATUS_FILTERS = [
  { key: "", label: "Any status" },
  { key: "SUCCESS", label: "Success" },
  { key: "PARTIAL", label: "Partial" },
  { key: "FAILED", label: "Failed" },
  { key: "RUNNING", label: "Running" },
];

/* ------------------------------- formatting ------------------------------- */

function fmtRel(date) {
  if (!date) return "—";
  const d = new Date(date);
  const diff = Date.now() - d.getTime();
  const secs = Math.floor(diff / 1000);
  if (secs < 45) return "just now";
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${Math.max(1, mins)}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function fmtDateTime(date) {
  if (!date) return "—";
  return new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function fmtDuration(ms) {
  if (ms == null) return "—";
  if (ms < 1000) return `${ms} ms`;
  const s = ms / 1000;
  if (s < 60) return `${s.toFixed(s < 10 ? 1 : 0)} s`;
  const m = Math.floor(s / 60);
  return `${m}m ${Math.round(s % 60)}s`;
}

const pad = (n) => String(n).padStart(2, "0");

/** Human-readable cron — handles the two shapes the backend uses, falls back to raw. */
function describeCron(expr) {
  if (!expr) return "—";
  const parts = expr.trim().split(/\s+/);
  if (parts.length !== 5) return expr;
  const [min, hour, dom, mon, dow] = parts;
  const rest = dom === "*" && mon === "*" && dow === "*";
  let m = /^\*\/(\d+)$/.exec(min);
  if (m && hour === "*" && rest) return `Every ${m[1]} min`;
  m = /^\*\/(\d+)$/.exec(hour);
  if (m && /^\d+$/.test(min) && rest) return `Every ${m[1]} h`;
  if (/^\d+$/.test(min) && /^\d+$/.test(hour) && rest)
    return `Daily at ${pad(hour)}:${pad(min)}`;
  return expr;
}

/* ---------------------------------- page ---------------------------------- */

export default function ErpSyncPage() {
  const [status, setStatus] = useState(null);
  const [statusError, setStatusError] = useState("");
  const [statusLoading, setStatusLoading] = useState(true);
  const [starting, setStarting] = useState(false);

  const [logs, setLogs] = useState([]);
  const [logsMeta, setLogsMeta] = useState({ total: 0, totalPages: 1 });
  const [logsLoading, setLogsLoading] = useState(true);
  const [logPage, setLogPage] = useState(1);
  const [entityType, setEntityType] = useState("");
  const [logStatus, setLogStatus] = useState("");
  const [detailId, setDetailId] = useState(null);

  // Re-render every 30 s so relative times ("2m ago") stay fresh.
  const [, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 30_000);
    return () => clearInterval(t);
  }, []);

  const fetchStatus = useCallback(async () => {
    try {
      const s = await erpSyncApi.status();
      setStatus(s);
      setStatusError("");
      return s;
    } catch (err) {
      setStatusError(err?.message || "Could not load sync status");
      return null;
    } finally {
      setStatusLoading(false);
    }
  }, []);

  const fetchLogs = useCallback(async () => {
    setLogsLoading(true);
    try {
      const data = await erpSyncApi.logs({
        page: logPage,
        limit: LOG_PAGE_SIZE,
        entityType: entityType || undefined,
        status: logStatus || undefined,
      });
      setLogs(data.data || []);
      setLogsMeta({ total: data.total || 0, totalPages: data.totalPages || 1 });
    } catch (err) {
      toast.error(err?.message || "Could not load sync logs");
      setLogs([]);
    } finally {
      setLogsLoading(false);
    }
  }, [logPage, entityType, logStatus]);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  // While a sync is running, poll /status every 3 s. When it flips back to
  // idle, refresh the logs and tell the admin how it went.
  const running = status?.running || null;
  const wasRunning = useRef(null); // scope of the run we saw in progress
  useEffect(() => {
    if (!running) return;
    wasRunning.current = running.scope || "all";
    const t = setInterval(fetchStatus, POLL_MS);
    return () => clearInterval(t);
  }, [running, fetchStatus]);

  useEffect(() => {
    if (running || !wasRunning.current || !status) return;
    const scope = wasRunning.current;
    wasRunning.current = null;
    fetchLogs();
    const finished = [
      scope !== "masters" ? status.lastProduct : null,
      scope !== "products" ? status.lastMasters : null,
    ].filter(Boolean);
    if (finished.some((l) => l.status === "FAILED"))
      toast.error("ERP sync failed — see the logs below");
    else if (finished.some((l) => l.status === "PARTIAL"))
      toast.warning("ERP sync finished with some errors");
    else toast.success("ERP sync finished");
  }, [running, status, fetchLogs]);

  const startSync = async (scope) => {
    if (starting || running) return;
    setStarting(true);
    try {
      await erpSyncApi.run(scope);
      toast.success(`${SCOPE_LABEL[scope]} started`);
      // Show the running state immediately; polling takes over from here.
      setStatus((s) =>
        s ? { ...s, running: { scope, startedAt: new Date().toISOString() } } : s
      );
      fetchStatus();
    } catch (err) {
      if (err?.status === 409) {
        toast.info(err.message || "A sync is already running. Please wait for it to finish.");
        fetchStatus();
      } else {
        toast.error(err?.message || "Could not start the sync");
      }
    } finally {
      setStarting(false);
    }
  };

  const counts = status?.counts;
  const busy = starting || Boolean(running);

  return (
    <div>
      <PageHeader
        title="ERP Sync"
        subtitle="Products, weights and purities are pulled from the RP Gold ERP. Images and copy are managed here."
        actions={
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => startSync("all")}
              disabled={busy || statusLoading}
              className="admin-cta inline-flex items-center gap-2 rounded-l-xl rounded-r-none px-4 py-2.5 text-sm font-medium"
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              {running ? "Syncing…" : "Sync now"}
            </button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  disabled={busy || statusLoading}
                  aria-label="More sync options"
                  className="admin-cta inline-flex items-center rounded-l-none rounded-r-xl border-l border-white/15 px-2.5 py-2.5 text-sm"
                >
                  <ChevronDown className="h-4 w-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="admin-card poppins w-52 rounded-xl p-1"
              >
                <DropdownMenuItem
                  onSelect={() => startSync("products")}
                  className="cursor-pointer rounded-lg px-3 py-2 text-sm text-ink/80 focus:bg-ivory focus:text-ink"
                >
                  <Package className="h-4 w-4 text-gold" />
                  Products only
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => startSync("masters")}
                  className="cursor-pointer rounded-lg px-3 py-2 text-sm text-ink/80 focus:bg-ivory focus:text-ink"
                >
                  <Layers className="h-4 w-4 text-gold" />
                  Master data only
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        }
      />

      {statusError && !status ? (
        <div className="admin-card mb-6 flex flex-col items-center gap-3 rounded-xl px-4 py-10 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <XCircle className="h-5 w-5" />
          </div>
          <div className="text-sm font-semibold text-ink">{statusError}</div>
          <button
            type="button"
            onClick={() => {
              setStatusLoading(true);
              fetchStatus();
            }}
            className="admin-glass inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-ink/80 hover:bg-ivory"
          >
            <RefreshCw className="h-4 w-4" /> Retry
          </button>
        </div>
      ) : (
        <>
          <SourceCard status={status} loading={statusLoading} running={running} />

          {/* Stat tiles */}
          <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <Stat
              label="ERP products"
              value={counts?.erpProducts}
              icon={Database}
              loading={statusLoading}
            />
            <Stat
              label="Live on storefront"
              value={counts?.erpVisible}
              icon={Eye}
              tone="emerald"
              loading={statusLoading}
            />
            <Stat
              label="Removed from ERP"
              value={counts?.erpHidden}
              icon={EyeOff}
              tone={counts?.erpHidden ? "red" : "ink"}
              loading={statusLoading}
              to={counts?.erpHidden ? "/admin/products?source=erp&erpActive=false" : undefined}
              hint="Hidden automatically"
            />
            <Stat
              label="Without images"
              value={counts?.withoutImages}
              icon={ImageOff}
              tone="gold"
              loading={statusLoading}
              to="/admin/products?source=erp&images=without"
              hint={
                <Link
                  to="/admin/media"
                  className="inline-flex items-center gap-0.5 font-medium text-gold hover:underline"
                >
                  Upload in Media Gallery <ArrowUpRight className="h-3 w-3" />
                </Link>
              }
            />
          </div>

          {/* Last runs */}
          <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <LastRunCard
              title="Last product sync"
              icon={Package}
              log={status?.lastProduct}
              loading={statusLoading}
              running={running && running.scope !== "masters"}
              onOpen={(id) => setDetailId(id)}
            />
            <LastRunCard
              title="Last master-data sync"
              icon={Layers}
              log={status?.lastMasters}
              loading={statusLoading}
              running={running && running.scope !== "products"}
              onOpen={(id) => setDetailId(id)}
            />
          </div>
        </>
      )}

      {/* Logs */}
      <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-ink/70">
          Sync logs
          {!logsLoading && (
            <span className="ml-2 normal-case tracking-normal text-muted-ink">
              · {logsMeta.total}
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="admin-card flex rounded-xl p-1">
            {ENTITY_FILTERS.map((f) => (
              <button
                key={f.key || "all"}
                type="button"
                onClick={() => {
                  setEntityType(f.key);
                  setLogPage(1);
                }}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  entityType === f.key ? "admin-active text-ink" : "text-muted-ink hover:text-ink/80"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <select
            value={logStatus}
            onChange={(e) => {
              setLogStatus(e.target.value);
              setLogPage(1);
            }}
            className="admin-glass rounded-xl px-3 py-2 text-sm text-ink/80 outline-none focus:ring-2 focus:ring-gold/20"
          >
            {STATUS_FILTERS.map((f) => (
              <option key={f.key || "any"} value={f.key}>
                {f.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={fetchLogs}
            title="Refresh logs"
            className="admin-glass inline-flex h-9 w-9 items-center justify-center rounded-xl text-muted-ink hover:bg-ivory hover:text-gold"
          >
            <RefreshCw className={`h-4 w-4 ${logsLoading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {logsLoading && logs.length === 0 ? (
        <LogsSkeleton />
      ) : logs.length === 0 ? (
        <div className="admin-card rounded-xl py-12 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-champagne text-gold">
            <Database className="h-5 w-5" />
          </div>
          <div className="mt-3 text-sm font-semibold text-ink">No sync runs yet</div>
          <div className="text-xs text-muted-ink">
            {entityType || logStatus ? "Try clearing the filters." : "Run a sync to see its log here."}
          </div>
        </div>
      ) : (
        <>
          {/* Desktop */}
          <div className="admin-card hidden overflow-hidden rounded-xl md:block">
            <div className="grid grid-cols-[minmax(0,1.3fr)_110px_110px_90px_minmax(0,1.6fr)_40px] gap-3 border-b border-line px-5 py-3 text-xs font-medium text-muted-ink/70">
              <span>Run</span>
              <span>Status</span>
              <span>Trigger</span>
              <span className="text-right">Duration</span>
              <span>Result</span>
              <span />
            </div>
            {logs.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setDetailId(l.id)}
                className="grid w-full grid-cols-[minmax(0,1.3fr)_110px_110px_90px_minmax(0,1.6fr)_40px] items-center gap-3 border-b border-line px-5 py-3 text-left transition last:border-b-0 hover:bg-ivory"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-ink">
                    {ENTITY_LABEL[l.entityType] || l.entityType}
                  </div>
                  <div className="mt-0.5 truncate text-[11px] text-muted-ink">
                    {fmtDateTime(l.startedAt)} · {fmtRel(l.startedAt)}
                  </div>
                </div>
                <div>
                  <StatusChip status={l.status} />
                </div>
                <div className="min-w-0 text-xs text-muted-ink">
                  <div>{TRIGGER_LABEL[l.trigger] || l.trigger}</div>
                  {l.triggeredBy?.name && (
                    <div className="truncate text-[11px] text-muted-ink/70">{l.triggeredBy.name}</div>
                  )}
                </div>
                <div className="text-right font-mono text-xs text-ink/80">{fmtDuration(l.durationMs)}</div>
                <div className="min-w-0">
                  <Counts log={l} />
                  {l.errorMessage && (
                    <div className="mt-1 truncate text-[11px] text-red-600" title={l.errorMessage}>
                      {l.errorMessage}
                    </div>
                  )}
                </div>
                <ChevronRight className="h-4 w-4 justify-self-end text-muted-ink/60" />
              </button>
            ))}
          </div>

          {/* Mobile */}
          <div className="space-y-3 md:hidden">
            {logs.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setDetailId(l.id)}
                className="admin-card block w-full rounded-xl p-4 text-left"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-ink">
                      {ENTITY_LABEL[l.entityType] || l.entityType}
                    </div>
                    <div className="mt-0.5 text-[11px] text-muted-ink">
                      {fmtDateTime(l.startedAt)} · {TRIGGER_LABEL[l.trigger] || l.trigger}
                      {l.triggeredBy?.name ? ` · ${l.triggeredBy.name}` : ""}
                    </div>
                  </div>
                  <StatusChip status={l.status} />
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <Counts log={l} />
                  <span className="shrink-0 font-mono text-[11px] text-muted-ink">
                    {fmtDuration(l.durationMs)}
                  </span>
                </div>
                {l.errorMessage && (
                  <div className="mt-2 line-clamp-2 text-[11px] text-red-600">{l.errorMessage}</div>
                )}
              </button>
            ))}
          </div>

          {logsMeta.totalPages > 1 && (
            <div className="mt-5 flex flex-col items-center justify-between gap-3 sm:flex-row">
              <span className="text-xs text-muted-ink">
                Showing{" "}
                <span className="font-medium text-ink/80">
                  {(logPage - 1) * LOG_PAGE_SIZE + 1}–
                  {Math.min(logPage * LOG_PAGE_SIZE, logsMeta.total)}
                </span>{" "}
                of <span className="font-medium text-ink/80">{logsMeta.total}</span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLogPage((p) => Math.max(1, p - 1))}
                  disabled={logPage === 1 || logsLoading}
                  className="admin-glass inline-flex h-9 w-9 items-center justify-center rounded-xl text-ink/80 hover:bg-ivory disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="px-2 text-xs font-medium text-muted-ink">
                  Page {logPage} of {logsMeta.totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setLogPage((p) => Math.min(logsMeta.totalPages, p + 1))}
                  disabled={logPage === logsMeta.totalPages || logsLoading}
                  className="admin-glass inline-flex h-9 w-9 items-center justify-center rounded-xl text-ink/80 hover:bg-ivory disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Next page"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      <LogDetailDialog id={detailId} onClose={() => setDetailId(null)} />
    </div>
  );
}

/* ------------------------------- sub-parts -------------------------------- */

function SourceCard({ status, loading, running }) {
  const cron = status?.cron;
  return (
    <div className="admin-card mb-6 rounded-xl px-4 py-4 sm:px-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <InfoCell icon={Server} label="ERP source" loading={loading}>
          <span className="block truncate font-mono text-sm text-ink" title={status?.source || ""}>
            {status?.source || "—"}
          </span>
        </InfoCell>
        <InfoCell icon={CalendarClock} label="Schedule" loading={loading}>
          {cron?.enabled === false ? (
            <span className="text-sm text-muted-ink">Scheduled sync is off</span>
          ) : (
            <span className="text-sm text-ink">
              Products: {describeCron(cron?.products)}
              <span className="block text-xs text-muted-ink">
                Masters: {describeCron(cron?.masters)}
                {cron?.timezone ? ` · ${cron.timezone}` : ""}
              </span>
            </span>
          )}
        </InfoCell>
        <InfoCell icon={Clock} label="Last successful sync" loading={loading}>
          {running ? (
            <span className="inline-flex items-center gap-2 text-sm font-medium text-gold">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-bright opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-gold" />
              </span>
              {SCOPE_LABEL[running.scope] || "Sync"} running · started {fmtRel(running.startedAt)}
            </span>
          ) : (
            <span className="text-sm text-ink" title={fmtDateTime(status?.lastSuccessfulAt)}>
              {status?.lastSuccessfulAt ? fmtRel(status.lastSuccessfulAt) : "Never"}
              {status?.lastSuccessfulAt && (
                <span className="block text-xs text-muted-ink">{fmtDateTime(status.lastSuccessfulAt)}</span>
              )}
            </span>
          )}
        </InfoCell>
      </div>
    </div>
  );
}

function InfoCell({ icon: Icon, label, loading, children }) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-champagne text-gold">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-ink/70">
          {label}
        </div>
        <div className="mt-1 min-w-0">
          {loading ? <div className="h-4 w-32 animate-pulse rounded bg-ivory" /> : children}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, icon: Icon, tone = "ink", loading, to, hint }) {
  const toneMap = {
    ink: { text: "text-ink", tile: "bg-champagne text-gold" },
    emerald: { text: "text-emerald-600", tile: "bg-emerald-50 text-emerald-600" },
    red: { text: "text-red-600", tile: "bg-red-50 text-red-600" },
    gold: { text: "text-gold", tile: "bg-champagne text-gold" },
  };
  const t = toneMap[tone] || toneMap.ink;
  const body = (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-ink/70">
          {label}
        </div>
        <div className={`mt-2 text-2xl font-semibold sm:text-3xl ${t.text}`}>
          {loading ? (
            <span className="inline-block h-7 w-14 animate-pulse rounded bg-ivory align-middle" />
          ) : (
            typeof value === "number" ? value.toLocaleString("en-IN") : "—"
          )}
        </div>
      </div>
      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${t.tile}`}>
        <Icon className="h-4 w-4" />
      </div>
    </div>
  );
  return (
    <div className="admin-card flex flex-col rounded-xl p-4 sm:p-5">
      {to ? (
        <Link to={to} className="group block" title="Open in Products">
          {body}
        </Link>
      ) : (
        body
      )}
      {hint && <div className="mt-2 text-[11px] text-muted-ink">{hint}</div>}
    </div>
  );
}

function StatusChip({ status }) {
  const map = {
    SUCCESS: { cls: "border-emerald-400 text-emerald-600", icon: CheckCircle2, label: "Success" },
    PARTIAL: { cls: "border-gold-bright text-gold", icon: AlertTriangle, label: "Partial" },
    FAILED: { cls: "border-red-300 text-red-600", icon: XCircle, label: "Failed" },
    RUNNING: { cls: "border-gold-bright text-gold", icon: Loader2, label: "Running" },
  };
  const s = map[status] || { cls: "border-line text-muted-ink", icon: Clock, label: status || "—" };
  const Icon = s.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border bg-white px-2 py-0.5 text-[11px] font-medium ${s.cls}`}
    >
      <Icon className={`h-3 w-3 ${status === "RUNNING" ? "animate-spin" : ""}`} />
      {s.label}
    </span>
  );
}

function Counts({ log }) {
  const items = [
    { k: "new", v: log.createdCount, cls: "text-emerald-600" },
    { k: "updated", v: log.updatedCount, cls: "text-ink" },
    { k: "skipped", v: log.skippedCount, cls: "text-muted-ink" },
    { k: "failed", v: log.failedCount, cls: log.failedCount ? "text-red-600" : "text-muted-ink" },
  ];
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-ink">
      {items.map((i) => (
        <span key={i.k}>
          <span className={`font-semibold ${i.cls}`}>{i.v ?? 0}</span> {i.k}
        </span>
      ))}
      {log.totalRecords != null && (
        <span className="text-muted-ink/70">of {log.totalRecords}</span>
      )}
    </div>
  );
}

function LastRunCard({ title, icon: Icon, log, loading, running, onOpen }) {
  return (
    <div className="admin-card rounded-xl px-4 py-4 sm:px-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-champagne text-gold">
            <Icon className="h-4 w-4" />
          </div>
          <div className="text-sm font-semibold text-ink">{title}</div>
        </div>
        {running ? <StatusChip status="RUNNING" /> : log ? <StatusChip status={log.status} /> : null}
      </div>

      {loading ? (
        <div className="mt-4 space-y-2">
          <div className="h-3 w-1/2 animate-pulse rounded bg-ivory" />
          <div className="h-3 w-2/3 animate-pulse rounded bg-ivory" />
        </div>
      ) : !log ? (
        <div className="mt-4 text-sm text-muted-ink">No run recorded yet.</div>
      ) : (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <MiniStat label="Created" value={log.createdCount} tone="text-emerald-600" />
            <MiniStat label="Updated" value={log.updatedCount} />
            <MiniStat label="Skipped" value={log.skippedCount} tone="text-muted-ink" />
            <MiniStat
              label="Failed"
              value={log.failedCount}
              tone={log.failedCount ? "text-red-600" : "text-muted-ink"}
            />
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs text-muted-ink">
            <span>
              {TRIGGER_LABEL[log.trigger] || log.trigger} · {fmtRel(log.startedAt)} ·{" "}
              {fmtDuration(log.durationMs)}
            </span>
            <button
              type="button"
              onClick={() => onOpen(log.id)}
              className="font-medium text-gold hover:underline"
            >
              View details
            </button>
          </div>
          {log.errorMessage && (
            <div className="mt-2 line-clamp-2 text-xs text-red-600">{log.errorMessage}</div>
          )}
        </>
      )}
    </div>
  );
}

function MiniStat({ label, value, tone = "text-ink" }) {
  return (
    <div className="rounded-xl bg-ivory px-3 py-2">
      <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-ink/70">{label}</div>
      <div className={`mt-0.5 text-lg font-semibold ${tone}`}>{value ?? 0}</div>
    </div>
  );
}

function LogsSkeleton() {
  return (
    <div className="admin-card overflow-hidden rounded-xl">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 border-b border-line px-5 py-4 last:border-b-0">
          <div className="flex-1 space-y-2">
            <div className="h-3 w-1/4 animate-pulse rounded bg-ivory" />
            <div className="h-3 w-1/3 animate-pulse rounded bg-ivory" />
          </div>
          <div className="h-6 w-20 animate-pulse rounded bg-ivory" />
          <div className="h-3 w-40 animate-pulse rounded bg-ivory" />
        </div>
      ))}
    </div>
  );
}

const METADATA_LABELS = {
  source: "Source",
  variants: "Variants",
  deactivated: "Deactivated",
  categories: "Categories",
  purities: "Purities",
  stoneTypes: "Stone types",
  metalColors: "Metal colours",
  occasions: "Occasions",
};

function MetaValue({ value }) {
  if (value == null) return <span className="text-muted-ink">—</span>;
  if (typeof value === "object") {
    return (
      <span className="font-mono text-[11px] text-ink/80">
        {Object.entries(value)
          .map(([k, v]) => `${k}: ${typeof v === "object" ? JSON.stringify(v) : v}`)
          .join(" · ")}
      </span>
    );
  }
  return <span className="text-ink">{String(value)}</span>;
}

function LogDetailDialog({ id, onClose }) {
  const [log, setLog] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    let alive = true;
    setLoading(true);
    setError("");
    setLog(null);
    erpSyncApi
      .log(id)
      .then((d) => alive && setLog(d))
      .catch((err) => alive && setError(err?.message || "Could not load this log"))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [id]);

  const errors = Array.isArray(log?.errorDetails) ? log.errorDetails : [];
  const metadata = log?.metadata && typeof log.metadata === "object" ? log.metadata : null;

  return (
    <Dialog open={Boolean(id)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="admin-card poppins flex max-h-[88vh] !w-[calc(100vw-2rem)] !max-w-2xl flex-col !gap-0 overflow-hidden !rounded-xl !p-0 sm:!max-w-2xl">
        <div className="border-b border-line px-5 py-4 pr-14">
          <DialogTitle className="poppins text-base font-semibold text-ink">
            {log ? `${ENTITY_LABEL[log.entityType] || log.entityType} sync` : "Sync run"}
          </DialogTitle>
          <DialogDescription className="poppins mt-1 text-xs font-normal text-muted-ink">
            {log ? `${fmtDateTime(log.startedAt)} · ${TRIGGER_LABEL[log.trigger] || log.trigger}${log.triggeredBy?.name ? ` by ${log.triggeredBy.name}` : ""}` : "Loading details…"}
          </DialogDescription>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {loading ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-gold" />
            </div>
          ) : error ? (
            <div className="flex h-40 flex-col items-center justify-center gap-2 text-center">
              <XCircle className="h-6 w-6 text-red-600" />
              <span className="text-sm text-ink">{error}</span>
            </div>
          ) : log ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <StatusChip status={log.status} />
                <span className="text-xs text-muted-ink">
                  Duration <span className="font-mono text-ink/80">{fmtDuration(log.durationMs)}</span>
                </span>
                {log.completedAt && (
                  <span className="text-xs text-muted-ink">· finished {fmtDateTime(log.completedAt)}</span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                <MiniStat label="Records" value={log.totalRecords} />
                <MiniStat label="Created" value={log.createdCount} tone="text-emerald-600" />
                <MiniStat label="Updated" value={log.updatedCount} />
                <MiniStat label="Skipped" value={log.skippedCount} tone="text-muted-ink" />
                <MiniStat
                  label="Failed"
                  value={log.failedCount}
                  tone={log.failedCount ? "text-red-600" : "text-muted-ink"}
                />
              </div>

              {log.errorMessage && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {log.errorMessage}
                </div>
              )}

              {metadata && Object.keys(metadata).length > 0 && (
                <div>
                  <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-ink/70">
                    Details
                  </div>
                  <div className="overflow-hidden rounded-xl border border-line">
                    {Object.entries(metadata).map(([k, v]) => (
                      <div
                        key={k}
                        className="flex items-start justify-between gap-4 border-b border-line px-4 py-2.5 text-sm last:border-b-0"
                      >
                        <span className="shrink-0 text-muted-ink">{METADATA_LABELS[k] || k}</span>
                        <span className="min-w-0 break-all text-right">
                          <MetaValue value={v} />
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-ink/70">
                  Errors · {errors.length}
                </div>
                {errors.length === 0 ? (
                  <div className="flex items-center gap-2 rounded-xl bg-ivory px-4 py-3 text-sm text-muted-ink">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" /> No record-level errors.
                  </div>
                ) : (
                  <div className="overflow-hidden rounded-xl border border-line">
                    {errors.map((e, i) => (
                      <div key={i} className="flex items-start gap-3 border-b border-line px-4 py-2.5 last:border-b-0">
                        <FileWarning className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 text-xs">
                            {e.sku && <span className="font-mono font-semibold text-ink">{e.sku}</span>}
                            {e.entity && <span className="text-muted-ink">{e.entity}</span>}
                            {e.erpId != null && (
                              <span className="font-mono text-muted-ink/70">ERP #{e.erpId}</span>
                            )}
                          </div>
                          <div className="mt-0.5 break-words text-sm text-ink/80">{e.message || "—"}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </div>

        <div className="flex justify-end border-t border-line px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="admin-glass inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium text-ink/80 hover:bg-ivory"
          >
            <X className="h-4 w-4" /> Close
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
