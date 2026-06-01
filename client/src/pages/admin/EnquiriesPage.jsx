import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Loader2,
  MessageSquareText,
  Building2,
  Clock,
  IndianRupee,
  Package,
  Quote,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  X,
  MessageCircle,
  CheckCircle2,
  Save,
  UserRound,
  Send,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import PageHeader from "../../components/AdminLayout/PageHeader.jsx";
import { adminEnquiryApi } from "../../api/adminEnquiry";

const PAGE_SIZE = 20;

const TABS = [
  { key: "PENDING", label: "Pending" },
  { key: "IN_REVIEW", label: "In Review" },
  { key: "CONTACTED", label: "Contacted" },
  { key: "QUOTED", label: "Quoted" },
  { key: "CLOSED", label: "Closed" },
  { key: "", label: "All" },
];

const STATUS_ALL = [
  "PENDING",
  "IN_REVIEW",
  "CONTACTED",
  "QUOTED",
  "NEGOTIATING",
  "CONFIRMED",
  "CLOSED",
  "CANCELLED",
  "REJECTED",
];

const STATUS_STYLES = {
  PENDING: "border-amber-400 text-amber-600 bg-white",
  IN_REVIEW: "border-blue-400 text-blue-600 bg-white",
  CONTACTED: "border-sky-400 text-sky-600 bg-white",
  QUOTED: "border-violet-400 text-violet-600 bg-white",
  NEGOTIATING: "border-purple-400 text-purple-600 bg-white",
  CONFIRMED: "border-emerald-400 text-emerald-600 bg-white",
  CLOSED: "border-slate-400 text-slate-500 bg-white",
  CANCELLED: "border-slate-400 text-slate-500 bg-white",
  REJECTED: "border-red-400 text-red-600 bg-white",
};

function fmtRel(date) {
  if (!date) return "—";
  const d = new Date(date);
  const diff = Date.now() - d.getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function fmtWt(v) {
  const n = Number(v);
  if (!Number.isFinite(n) || n === 0) return "—";
  return `${n.toFixed(2)}g`;
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */
export default function EnquiriesPage() {
  const [tab, setTab] = useState("PENDING");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [stats, setStats] = useState(null);
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [detailId, setDetailId] = useState(null);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminEnquiryApi.list({
        page,
        limit: PAGE_SIZE,
        status: tab || undefined,
        q: q.trim() || undefined,
      });
      setRows(data.data || []);
      setMeta({ total: data.total || 0, totalPages: data.totalPages || 1 });
    } catch (err) {
      toast.error(err?.message || "Could not load enquiries");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [page, tab, q]);

  const fetchStats = useCallback(async () => {
    try {
      const data = await adminEnquiryApi.stats();
      setStats(data);
    } catch {
      // Best-effort — KPIs are decorative
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // Debounce search; reset to page 1 on filter/tab change.
  useEffect(() => {
    const id = setTimeout(fetchList, q ? 250 : 0);
    return () => clearTimeout(id);
  }, [fetchList, q]);

  const tabCounts = useMemo(() => {
    if (!stats) return {};
    return stats.statusCounts || {};
  }, [stats]);

  const handleStatusUpdated = () => {
    fetchList();
    fetchStats();
  };

  return (
    <div>
      <PageHeader
        title="Enquiries"
        subtitle="Bulk enquiries raised by retailers — review, assign, and quote."
      />

      {/* KPIs */}
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4 sm:gap-4">
        <Kpi label="New today" value={stats?.newToday ?? "—"} tone="blue" />
        <Kpi label="Awaiting pricing" value={stats?.awaitingPricing ?? "—"} tone="amber" />
        <Kpi label="Quoted" value={tabCounts.QUOTED ?? "—"} tone="emerald" />
        <Kpi label="Total" value={stats?.total ?? "—"} tone="slate" />
      </div>

      {/* Tabs + search */}
      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="admin-card no-scrollbar flex min-w-0 flex-1 overflow-x-auto rounded-2xl p-1">
          {TABS.map((t) => {
            const count = t.key ? tabCounts[t.key] : stats?.total;
            return (
              <button
                key={t.key || "all"}
                type="button"
                onClick={() => {
                  setTab(t.key);
                  setPage(1);
                }}
                className={`flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-medium transition sm:px-4 ${
                  tab === t.key
                    ? "admin-active text-slate-800"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {t.label}
                {count !== undefined && (
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                      tab === t.key
                        ? "bg-blue-500 text-white"
                        : "bg-white/60 text-slate-500"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 lg:w-72 lg:flex-initial">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={q}
              onChange={(e) => {
                setPage(1);
                setQ(e.target.value);
              }}
              placeholder="Search ref, retailer, contact…"
              className="admin-glass w-full rounded-2xl py-2.5 pl-11 pr-4 text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>
      </div>

      {/* List */}
      {loading ? (
        <ListSkeleton />
      ) : rows.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="space-y-3">
          {rows.map((e) => (
            <EnquiryCard
              key={e.id}
              enquiry={e}
              onOpen={() => setDetailId(e.id)}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {meta.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="admin-glass inline-flex h-9 w-9 items-center justify-center rounded-xl disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="px-2 text-xs text-slate-600">
            Page {page} of {meta.totalPages}
          </span>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
            disabled={page === meta.totalPages}
            className="admin-glass inline-flex h-9 w-9 items-center justify-center rounded-xl disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      <AnimatePresence>
        {detailId && (
          <EnquiryDetailDialog
            id={detailId}
            onClose={() => setDetailId(null)}
            onChanged={handleStatusUpdated}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Card                                                                      */
/* -------------------------------------------------------------------------- */
function EnquiryCard({ enquiry: e, onOpen }) {
  const previewSkus = (e.previewItems || []).map((it) => it.variantSku || it.productSku);
  const visibleSkus = previewSkus.slice(0, 3);
  const rest = (e.itemCount || 0) - visibleSkus.length;
  return (
    <div className="admin-card group rounded-2xl p-5 transition hover:bg-white/55 sm:p-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
        <div className="flex min-w-0 flex-1 items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
            <MessageSquareText className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold text-slate-500">
                {e.enquiryNumber}
              </span>
              <span
                className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-medium ${STATUS_STYLES[e.status] || ""}`}
              >
                {e.status}
              </span>
            </div>
            <div className="mt-1 flex items-center gap-1.5 truncate text-base font-semibold text-slate-800">
              <Building2 className="h-4 w-4 shrink-0 text-slate-400" />
              {e.retailer?.businessName || e.retailer?.name || "Retailer"}
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>{e.retailer?.name}</span>
              {e.retailer?.phone && (
                <>
                  <span className="text-slate-300">·</span>
                  <span>{e.retailer.phone}</span>
                </>
              )}
              <span className="text-slate-300">·</span>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {fmtRel(e.createdAt)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6 sm:gap-8 lg:border-l lg:border-r lg:border-white/60 lg:px-6">
          <Summary label="Items" value={e.itemCount} />
          <Summary label="Gross Wt" value={fmtWt(e.totalGrossWeight)} />
        </div>

        <div className="flex items-center gap-2 lg:w-44 lg:justify-end">
          <button
            type="button"
            onClick={onOpen}
            className="admin-glass flex-1 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-white/80 lg:flex-initial"
          >
            View
          </button>
          <button
            type="button"
            onClick={onOpen}
            className="admin-cta inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-medium lg:flex-initial"
          >
            <IndianRupee className="h-3.5 w-3.5" />
            Quote
          </button>
        </div>
      </div>

      {(e.retailerNote || previewSkus.length > 0) && (
        <div className="mt-5 flex flex-col gap-3 border-t border-white/60 pt-4 sm:flex-row sm:items-center sm:justify-between">
          {previewSkus.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] uppercase tracking-wider text-slate-400">SKUs</span>
              {visibleSkus.map((sku) => (
                <span
                  key={sku}
                  className="rounded-md bg-white/60 px-2 py-0.5 text-[11px] font-mono text-slate-600 ring-1 ring-white"
                >
                  {sku}
                </span>
              ))}
              {rest > 0 && (
                <span className="text-[11px] text-slate-500">+{rest} more</span>
              )}
            </div>
          )}
          {e.retailerNote && (
            <div className="flex items-start gap-1.5 text-xs italic text-slate-600 sm:max-w-sm">
              <Quote className="mt-0.5 h-3 w-3 shrink-0 text-slate-400" />
              <span className="line-clamp-1">{e.retailerNote}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Summary({ label, value }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wider text-slate-400">{label}</div>
      <div className="mt-0.5 text-base font-semibold text-slate-800">{value}</div>
    </div>
  );
}

function Kpi({ label, value, tone }) {
  const toneMap = {
    blue: "text-blue-600",
    emerald: "text-emerald-600",
    amber: "text-amber-600",
    slate: "text-slate-800",
  };
  return (
    <div className="admin-card rounded-2xl p-4 sm:p-5">
      <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
        {label}
      </div>
      <div className={`mt-2 text-2xl font-semibold sm:text-3xl ${toneMap[tone]}`}>
        {value}
      </div>
    </div>
  );
}

function ListSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="admin-card rounded-2xl p-5">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 animate-pulse rounded-xl bg-white/60" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-1/3 animate-pulse rounded bg-white/60" />
              <div className="h-4 w-1/2 animate-pulse rounded bg-white/60" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="admin-card rounded-2xl py-14 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
        <Package className="h-6 w-6" />
      </div>
      <div className="mt-3 text-sm font-semibold text-slate-800">No enquiries</div>
      <div className="text-xs text-slate-500">
        Try a different tab or search term.
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Detail dialog                                                             */
/* -------------------------------------------------------------------------- */
function EnquiryDetailDialog({ id, onClose, onChanged }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [statusNote, setStatusNote] = useState("");
  const [internalNote, setInternalNote] = useState("");
  const [savingStatus, setSavingStatus] = useState(false);
  const [savingNote, setSavingNote] = useState(false);
  const [sendingWa, setSendingWa] = useState(false);

  useEffect(() => {
    let active = true;
    adminEnquiryApi
      .detail(id)
      .then((d) => {
        if (!active) return;
        setData(d);
        setStatus(d.status);
        setInternalNote(d.internalNote || "");
      })
      .catch((err) => {
        toast.error(err?.message || "Could not load enquiry");
        onClose();
      })
      .finally(() => active && setLoading(false));
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      active = false;
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [id, onClose]);

  const handleStatusUpdate = async () => {
    if (!status) return;
    setSavingStatus(true);
    try {
      const updated = await adminEnquiryApi.updateStatus(id, {
        status,
        note: statusNote.trim() || null,
      });
      toast.success("Status updated");
      setData((d) => ({ ...d, status: updated.status }));
      setStatusNote("");
      onChanged?.();
    } catch (err) {
      toast.error(err?.message || "Could not update status");
    } finally {
      setSavingStatus(false);
    }
  };

  const handleNoteSave = async () => {
    setSavingNote(true);
    try {
      await adminEnquiryApi.setNote(id, internalNote);
      toast.success("Note saved");
    } catch (err) {
      toast.error(err?.message || "Could not save note");
    } finally {
      setSavingNote(false);
    }
  };

  // Send the enquiry-context message to the retailer through the business
  // WhatsApp gateway (server-side). The deep link below is the manual fallback.
  const handleSendWhatsapp = async () => {
    setSendingWa(true);
    try {
      await adminEnquiryApi.sendWhatsapp(id);
      toast.success("WhatsApp sent to retailer from business number");
    } catch (err) {
      toast.error(err?.message || "Could not send WhatsApp");
    } finally {
      setSendingWa(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 sm:items-center sm:p-6"
    >
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 30, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="admin-card relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-500 ring-1 ring-white/60 hover:bg-white"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        {loading || !data ? (
          <EnquiryDetailSkeleton />
        ) : (
          <div className="p-6 sm:p-7">
            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="font-mono text-xs font-semibold text-slate-500">
                  {data.enquiryNumber}
                </div>
                <h2 className="mt-0.5 text-xl font-semibold text-slate-800">
                  {data.retailer?.businessName || data.retailer?.name}
                </h2>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span>{data.retailer?.name}</span>
                  <span className="text-slate-300">·</span>
                  <span>{data.retailer?.phone}</span>
                  {data.retailer?.email && (
                    <>
                      <span className="text-slate-300">·</span>
                      <span>{data.retailer.email}</span>
                    </>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {data.apiSendConfigured && (
                  <button
                    type="button"
                    onClick={handleSendWhatsapp}
                    disabled={sendingWa}
                    title="Send the enquiry message to the retailer from the business WhatsApp"
                    className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-600 disabled:opacity-60"
                  >
                    {sendingWa ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    Send WhatsApp
                  </button>
                )}
                {data.waLink && (
                  <a
                    href={data.waLink}
                    target="_blank"
                    rel="noreferrer"
                    title="Open a WhatsApp chat with the retailer"
                    className="admin-glass inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium text-emerald-700 hover:bg-white/80"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Open chat
                    <ExternalLink className="h-3 w-3 opacity-80" />
                  </a>
                )}
              </div>
            </div>

            {/* Items */}
            <div className="mt-6">
              <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                Items ({data.items?.length || 0})
              </h3>
              <div className="space-y-2">
                {(data.items || []).map((it) => (
                  <div
                    key={it.id}
                    className="flex items-center gap-3 rounded-xl bg-white/60 p-3 ring-1 ring-white"
                  >
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                      {it.imageUrl ? (
                        <img
                          src={it.imageUrl}
                          alt={it.productName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-slate-300">
                          <Package className="h-5 w-5" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-slate-800">
                        {it.productName}
                      </div>
                      <div className="mt-0.5 truncate text-[11.5px] text-slate-500">
                        {it.variantSku || it.productSku}
                        {[it.metalColorName, it.purityName, it.stoneTypeName, it.size && `Size ${it.size}`]
                          .filter(Boolean)
                          .map((x) => ` · ${x}`)
                          .join("")}
                      </div>
                      {it.remark && (
                        <div className="mt-1 text-[11.5px] italic text-slate-600">
                          “{it.remark}”
                        </div>
                      )}
                    </div>
                    <div className="text-right text-xs text-slate-600">
                      <div className="font-semibold text-slate-800">×{it.quantity}</div>
                      <div className="text-[11px]">{fmtWt(it.grossWeight)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Retailer note */}
            {data.retailerNote && (
              <div className="mt-5 rounded-xl bg-amber-50/60 p-4 ring-1 ring-amber-100">
                <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-amber-700">
                  Retailer note
                </div>
                <p className="text-sm text-slate-700">{data.retailerNote}</p>
              </div>
            )}

            {/* Status update */}
            <div className="mt-6 rounded-xl bg-white/60 p-4 ring-1 ring-white">
              <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                Update status
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="admin-glass rounded-2xl px-3 py-2.5 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-blue-100 sm:w-44"
                >
                  {STATUS_ALL.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <input
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="Optional note (visible to retailer)"
                  className="admin-glass flex-1 rounded-2xl px-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-100"
                />
                <button
                  type="button"
                  onClick={handleStatusUpdate}
                  disabled={savingStatus}
                  className="admin-cta inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium disabled:opacity-60"
                >
                  {savingStatus ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  Apply
                </button>
              </div>
            </div>

            {/* Internal note */}
            <div className="mt-4 rounded-xl bg-white/60 p-4 ring-1 ring-white">
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                Internal note (admin only)
              </div>
              <textarea
                value={internalNote}
                onChange={(e) => setInternalNote(e.target.value)}
                rows={3}
                className="admin-glass w-full resize-none rounded-2xl px-4 py-2.5 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-blue-100"
                placeholder="Notes for your team — not visible to retailer."
              />
              <div className="mt-2 flex justify-end">
                <button
                  type="button"
                  onClick={handleNoteSave}
                  disabled={savingNote}
                  className="admin-cta inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-sm font-medium disabled:opacity-60"
                >
                  {savingNote ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  Save note
                </button>
              </div>
            </div>

            {/* Timeline */}
            {data.statusHistory?.length > 0 && (
              <div className="mt-5">
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Timeline
                </div>
                <ol className="space-y-2">
                  {data.statusHistory.map((s) => (
                    <li
                      key={s.id}
                      className="flex items-start gap-3 rounded-lg bg-white/60 px-3 py-2 ring-1 ring-white"
                    >
                      <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-500" />
                      <div className="min-w-0 flex-1 text-xs">
                        <div className="font-semibold text-slate-700">
                          {s.status}
                          {s.changedBy?.name && (
                            <span className="ml-2 inline-flex items-center gap-1 text-slate-500">
                              <UserRound className="h-3 w-3" />
                              {s.changedBy.name}
                            </span>
                          )}
                        </div>
                        {s.note && (
                          <div className="mt-0.5 text-slate-600">{s.note}</div>
                        )}
                        <div className="mt-0.5 text-slate-400">{fmtRel(s.createdAt)}</div>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

function EnquiryDetailSkeleton() {
  return (
    <div className="space-y-6 p-6 sm:p-7">
      {/* Header: enquiry number + retailer name + phone */}
      <div className="space-y-2.5">
        <div className="h-3 w-32 animate-pulse rounded bg-white/70" />
        <div className="h-6 w-2/3 animate-pulse rounded bg-white/70" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-white/60" />
      </div>

      {/* Items section */}
      <div>
        <div className="mb-3 h-3 w-24 animate-pulse rounded bg-white/70" />
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-3 rounded-xl bg-white/60 p-3 ring-1 ring-white"
            >
              <div className="h-14 w-14 shrink-0 animate-pulse rounded-lg bg-slate-100" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-3 w-2/3 animate-pulse rounded bg-slate-200/70" />
                <div className="h-3 w-1/3 animate-pulse rounded bg-slate-100" />
              </div>
              <div className="space-y-2 text-right">
                <div className="ml-auto h-3 w-10 animate-pulse rounded bg-slate-100" />
                <div className="ml-auto h-3 w-12 animate-pulse rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Status update + internal note placeholders */}
      <div className="space-y-3">
        <div className="h-20 animate-pulse rounded-xl bg-white/50 ring-1 ring-white" />
        <div className="h-24 animate-pulse rounded-xl bg-white/50 ring-1 ring-white" />
      </div>
    </div>
  );
}
