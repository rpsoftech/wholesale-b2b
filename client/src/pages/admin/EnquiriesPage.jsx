import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cdnImg } from "../../utils/cdnImage";
import {
  Search,
  Loader2,
  MessageSquareText,
  Building2,
  Clock,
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
  Phone,
  Mail,
  RotateCcw,
  Smartphone,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import PageHeader from "../../components/AdminLayout/PageHeader.jsx";
import { adminEnquiryApi } from "../../api/adminEnquiry";

const PAGE_SIZE = 20;

// Pipeline order. CANCELLED / REJECTED only show as tabs when they have rows.
const TABS = [
  { key: "PENDING", label: "Pending" },
  { key: "IN_REVIEW", label: "In review" },
  { key: "CONTACTED", label: "Contacted" },
  { key: "QUOTED", label: "Quoted" },
  { key: "NEGOTIATING", label: "Negotiating" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "CLOSED", label: "Closed" },
  { key: "CANCELLED", label: "Cancelled", hideWhenEmpty: true },
  { key: "REJECTED", label: "Rejected", hideWhenEmpty: true },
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

const STATUS_LABEL = Object.fromEntries(TABS.filter((t) => t.key).map((t) => [t.key, t.label]));
const statusLabel = (s) => STATUS_LABEL[s] || s;

// chip classes + dot colour per status
const STATUS_STYLES = {
  PENDING: "border-gold-bright text-gold bg-white",
  IN_REVIEW: "border-ink/40 text-ink bg-white",
  CONTACTED: "border-sky-300 text-sky-700 bg-white",
  QUOTED: "border-violet-300 text-violet-700 bg-white",
  NEGOTIATING: "border-purple-300 text-purple-700 bg-white",
  CONFIRMED: "border-emerald-300 text-emerald-700 bg-white",
  CLOSED: "border-line text-muted-ink bg-white",
  CANCELLED: "border-line text-muted-ink bg-white",
  REJECTED: "border-red-300 text-red-600 bg-white",
};
const STATUS_DOT = {
  PENDING: "bg-gold-bright",
  IN_REVIEW: "bg-ink",
  CONTACTED: "bg-sky-500",
  QUOTED: "bg-violet-500",
  NEGOTIATING: "bg-purple-500",
  CONFIRMED: "bg-emerald-500",
  CLOSED: "bg-muted-ink/50",
  CANCELLED: "bg-muted-ink/50",
  REJECTED: "bg-red-500",
};

function StatusChip({ status, className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[10.5px] font-medium ${STATUS_STYLES[status] || ""} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[status] || "bg-muted-ink"}`} />
      {statusLabel(status)}
    </span>
  );
}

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
  const [searchParams, setSearchParams] = useSearchParams();

  // Deep link from the topbar Messages: /admin/enquiries?open=<id> opens that
  // enquiry, then clears the param. Keyed on the param so repeat clicks work.
  const openParam = searchParams.get("open");
  useEffect(() => {
    if (!openParam) return;
    setDetailId(openParam);
    setSearchParams(
      (p) => {
        p.delete("open");
        return p;
      },
      { replace: true }
    );
  }, [openParam, setSearchParams]);

  // Deep link from Analytics: /admin/enquiries?status=QUOTED opens that tab.
  const statusParam = searchParams.get("status");
  useEffect(() => {
    if (!statusParam) return;
    if (STATUS_ALL.includes(statusParam)) {
      setTab(statusParam);
      setPage(1);
    }
    setSearchParams(
      (p) => {
        p.delete("status");
        return p;
      },
      { replace: true }
    );
  }, [statusParam, setSearchParams]);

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

  const handleStatusUpdated = useCallback(() => {
    fetchList();
    fetchStats();
  }, [fetchList, fetchStats]);

  // Stable identity so the dialog doesn't reload (and wipe unsaved edits)
  // every time this page re-renders.
  const closeDetail = useCallback(() => setDetailId(null), []);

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
        <div className="admin-card no-scrollbar flex min-w-0 flex-1 overflow-x-auto rounded-xl p-1">
          {TABS.filter((t) => !t.hideWhenEmpty || tabCounts[t.key] > 0 || tab === t.key).map((t) => {
            const count = t.key ? tabCounts[t.key] ?? (stats ? 0 : undefined) : stats?.total;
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
                    ? "admin-active text-ink"
                    : "text-muted-ink hover:text-ink/80"
                }`}
              >
                {t.label}
                {count !== undefined && (
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                      tab === t.key
                        ? "bg-ink text-white"
                        : "bg-ivory text-muted-ink"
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
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-ink/70" />
            <input
              value={q}
              onChange={(e) => {
                setPage(1);
                setQ(e.target.value);
              }}
              placeholder="Search ref, retailer, contact…"
              className="admin-glass w-full rounded-xl py-2.5 pl-11 pr-4 text-sm text-ink/80 placeholder:text-muted-ink/70 outline-none focus:ring-2 focus:ring-gold/20"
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
          <span className="px-2 text-xs text-muted-ink">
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
            onClose={closeDetail}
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
    <div className="admin-card group rounded-xl p-5 transition-shadow hover:shadow-[0_18px_40px_-24px_rgba(27,22,17,0.35)] sm:p-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
        <div className="flex min-w-0 flex-1 items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-champagne text-gold">
            <MessageSquareText className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold text-muted-ink">
                {e.enquiryNumber}
              </span>
              <StatusChip status={e.status} />
            </div>
            <div className="mt-1 flex items-center gap-1.5 truncate text-base font-semibold text-ink">
              <Building2 className="h-4 w-4 shrink-0 text-muted-ink/70" />
              {e.retailer?.businessName || e.retailer?.name || "Retailer"}
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-ink">
              <span>{e.retailer?.name}</span>
              {e.retailer?.phone && (
                <>
                  <span className="text-muted-ink/45">·</span>
                  <span>{e.retailer.phone}</span>
                </>
              )}
              <span className="text-muted-ink/45">·</span>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {fmtRel(e.createdAt)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6 sm:gap-8 lg:border-l lg:border-r lg:border-line lg:px-6">
          <Summary label="Items" value={e.itemCount} />
          <Summary label="Gross Wt" value={fmtWt(e.totalGrossWeight)} />
        </div>

        <div className="flex items-center lg:w-40 lg:justify-end">
          <button
            type="button"
            onClick={onOpen}
            className="admin-cta inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-medium lg:w-auto"
          >
            View details
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {(e.retailerNote || previewSkus.length > 0) && (
        <div className="mt-5 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
          {previewSkus.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] uppercase tracking-wider text-muted-ink/70">SKUs</span>
              {visibleSkus.map((sku) => (
                <span
                  key={sku}
                  className="rounded-md bg-ivory px-2 py-0.5 text-[11px] font-mono text-muted-ink ring-1 ring-white"
                >
                  {sku}
                </span>
              ))}
              {rest > 0 && (
                <span className="text-[11px] text-muted-ink">+{rest} more</span>
              )}
            </div>
          )}
          {e.retailerNote && (
            <div className="flex items-start gap-1.5 text-xs italic text-muted-ink sm:max-w-sm">
              <Quote className="mt-0.5 h-3 w-3 shrink-0 text-muted-ink/70" />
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
      <div className="text-[10px] uppercase tracking-wider text-muted-ink/70">{label}</div>
      <div className="mt-0.5 text-base font-semibold text-ink">{value}</div>
    </div>
  );
}

function Kpi({ label, value, tone }) {
  const toneMap = {
    blue: "text-gold",
    emerald: "text-emerald-600",
    amber: "text-gold",
    slate: "text-ink",
  };
  return (
    <div className="admin-card rounded-xl p-4 sm:p-5">
      <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-ink/70">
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
        <div key={i} className="admin-card rounded-xl p-5">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 animate-pulse rounded-xl bg-ivory" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-1/3 animate-pulse rounded bg-ivory" />
              <div className="h-4 w-1/2 animate-pulse rounded bg-ivory" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="admin-card rounded-xl py-14 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-champagne text-gold">
        <Package className="h-6 w-6" />
      </div>
      <div className="mt-3 text-sm font-semibold text-ink">No enquiries</div>
      <div className="text-xs text-muted-ink">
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
  const [savedNote, setSavedNote] = useState("");
  const [waText, setWaText] = useState("");
  const [waOpen, setWaOpen] = useState(false);

  // Keep the latest onClose without making it an effect dependency.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const load = useCallback(async ({ initial } = {}) => {
    try {
      const d = await adminEnquiryApi.detail(id);
      setData(d);
      setStatus(d.status);
      if (initial) {
        setInternalNote(d.internalNote || "");
        setSavedNote(d.internalNote || "");
        setWaText(d.waMessage || "");
      }
    } catch (err) {
      toast.error(err?.message || "Could not load enquiry");
      if (initial) onCloseRef.current();
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load({ initial: true });
  }, [load]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onCloseRef.current();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, []);

  const handleStatusUpdate = async () => {
    if (!status) return;
    setSavingStatus(true);
    try {
      const updated = await adminEnquiryApi.updateStatus(id, {
        status,
        note: statusNote.trim() || null,
      });
      toast.success(`Status set to ${statusLabel(updated.status)}`);
      setStatusNote("");
      await load(); // refresh timeline; unsaved internal note is left alone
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
      setSavedNote(internalNote);
      toast.success("Note saved");
    } catch (err) {
      toast.error(err?.message || "Could not save note");
    } finally {
      setSavingNote(false);
    }
  };

  // Business-number send goes out immediately from the server, so confirm first.
  const handleSendWhatsapp = async () => {
    const text = waText.trim();
    if (!text) return toast.error("Write a message first");
    if (!window.confirm(`Send this message to +${data.waPhone} from the RP Gold business WhatsApp?`)) return;
    setSendingWa(true);
    try {
      await adminEnquiryApi.sendWhatsapp(id, text === (data.waMessage || "").trim() ? undefined : text);
      toast.success("WhatsApp sent from the business number");
      await load(); // timeline shows the send
    } catch (err) {
      toast.error(err?.message || "Could not send WhatsApp");
    } finally {
      setSendingWa(false);
    }
  };

  // Opens the admin's own WhatsApp (app / web) with the text pre-filled.
  const personalChatHref = data?.waPhone
    ? `https://wa.me/${data.waPhone}?text=${encodeURIComponent(waText.trim())}`
    : null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 p-0 sm:items-center sm:p-6"
    >
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 30, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Enquiry details"
        className="admin-card relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-xl"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-muted-ink ring-1 ring-line hover:bg-white"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        {loading || !data ? (
          <EnquiryDetailSkeleton />
        ) : (
          <div className="p-6 sm:p-7">
            {/* Header */}
            <div className="pr-10">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-muted-ink">
                    {data.enquiryNumber}
                  </span>
                  <StatusChip status={data.status} />
                </div>
                <h2 className="mt-0.5 text-xl font-semibold text-ink">
                  {data.retailer?.businessName || data.retailer?.name}
                </h2>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12.5px] text-muted-ink">
                  <span className="inline-flex items-center gap-1.5">
                    <UserRound className="h-3.5 w-3.5 text-muted-ink/70" />
                    {data.retailer?.name}
                  </span>
                  {data.retailer?.phone && (
                    <a href={`tel:${data.retailer.phone}`} className="inline-flex items-center gap-1.5 hover:text-gold">
                      <Phone className="h-3.5 w-3.5 text-muted-ink/70" />
                      {data.retailer.phone}
                    </a>
                  )}
                  {data.retailer?.email && (
                    <a href={`mailto:${data.retailer.email}`} className="inline-flex min-w-0 items-center gap-1.5 hover:text-gold">
                      <Mail className="h-3.5 w-3.5 shrink-0 text-muted-ink/70" />
                      <span className="truncate">{data.retailer.email}</span>
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Items */}
            <div className="mt-6">
              <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-ink/70">
                Items ({data.items?.length || 0})
              </h3>
              <div className="space-y-2">
                {(data.items || []).map((it) => (
                  <div
                    key={it.id}
                    className="flex items-center gap-3 rounded-xl bg-ivory p-3 ring-1 ring-white"
                  >
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-champagne/70">
                      {it.imageUrl ? (
                        <img
                          src={cdnImg(it.imageUrl, 160)}
                          alt={it.productName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-muted-ink/45">
                          <Package className="h-5 w-5" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-ink">
                        {it.productName}
                      </div>
                      <div className="mt-0.5 truncate text-[11.5px] text-muted-ink">
                        {it.variantSku || it.productSku}
                        {[it.metalColorName, it.purityName, it.stoneTypeName, it.size && `Size ${it.size}`]
                          .filter(Boolean)
                          .map((x) => ` · ${x}`)
                          .join("")}
                      </div>
                      {it.remark && (
                        <div className="mt-1 text-[11.5px] italic text-muted-ink">
                          “{it.remark}”
                        </div>
                      )}
                    </div>
                    <div className="text-right text-xs text-muted-ink">
                      <div className="font-semibold text-ink">×{it.quantity}</div>
                      <div className="text-[11px]">{fmtWt(it.grossWeight)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Retailer note */}
            {data.retailerNote && (
              <div className="mt-5 rounded-xl bg-ivory/60 p-4 ring-1 ring-champagne">
                <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-gold">
                  Retailer note
                </div>
                <p className="text-sm text-ink/80">{data.retailerNote}</p>
              </div>
            )}

            {/* WhatsApp */}
            {data.waPhone && (
              <div className="mt-6 overflow-hidden rounded-xl ring-1 ring-emerald-200">
                <button
                  type="button"
                  onClick={() => setWaOpen((v) => !v)}
                  aria-expanded={waOpen}
                  className="flex w-full items-center gap-3 bg-emerald-50/70 px-4 py-3 text-left"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
                    <MessageCircle className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-ink">Message retailer on WhatsApp</span>
                    <span className="block text-[11.5px] text-muted-ink">To +{data.waPhone} · review the message before sending</span>
                  </span>
                  <ChevronRight className={`h-4 w-4 shrink-0 text-muted-ink transition-transform ${waOpen ? "rotate-90" : ""}`} />
                </button>
                {waOpen && (
                  <div className="space-y-3 bg-white p-4">
                    <textarea
                      value={waText}
                      onChange={(e) => setWaText(e.target.value)}
                      rows={6}
                      maxLength={4000}
                      className="admin-glass w-full resize-y rounded-xl px-4 py-3 text-[13px] leading-relaxed text-ink/80 outline-none focus:ring-2 focus:ring-emerald-200"
                    />
                    <div className="flex items-center justify-between text-[11px] text-muted-ink">
                      <span>{waText.length}/4000</span>
                      {waText !== (data.waMessage || "") && (
                        <button type="button" onClick={() => setWaText(data.waMessage || "")} className="inline-flex items-center gap-1 hover:text-gold">
                          <RotateCcw className="h-3 w-3" /> Reset to default message
                        </button>
                      )}
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {data.apiSendConfigured && (
                        <div>
                          <button
                            type="button"
                            onClick={handleSendWhatsapp}
                            disabled={sendingWa || !waText.trim()}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-600 disabled:opacity-60"
                          >
                            {sendingWa ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                            Send from business number
                          </button>
                          <p className="mt-1.5 text-[11px] leading-snug text-muted-ink">
                            Sent instantly by the server from RP Gold&rsquo;s WhatsApp and logged in the timeline.
                          </p>
                        </div>
                      )}
                      <div className={data.apiSendConfigured ? "" : "sm:col-span-2"}>
                        <a
                          href={personalChatHref}
                          target="_blank"
                          rel="noreferrer"
                          className="admin-glass inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
                        >
                          <Smartphone className="h-4 w-4" />
                          Open in my WhatsApp
                          <ExternalLink className="h-3 w-3 opacity-80" />
                        </a>
                        <p className="mt-1.5 text-[11px] leading-snug text-muted-ink">
                          Opens your own WhatsApp (app or web) with this text — you press send there.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Status update */}
            <div className="mt-6 rounded-xl bg-ivory p-4 ring-1 ring-white">
              <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-ink/70">
                Update status
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="admin-glass rounded-xl px-3 py-2.5 text-sm text-ink/80 outline-none focus:ring-2 focus:ring-gold/20 sm:w-56"
                >
                  {STATUS_ALL.map((s) => (
                    <option key={s} value={s}>
                      {statusLabel(s)}
                      {s === data.status ? " (current)" : ""}
                    </option>
                  ))}
                </select>
                <input
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="Optional note (visible to retailer)"
                  className="admin-glass flex-1 rounded-xl px-4 py-2.5 text-sm text-ink/80 placeholder:text-muted-ink/70 outline-none focus:ring-2 focus:ring-gold/20"
                />
                <button
                  type="button"
                  onClick={handleStatusUpdate}
                  disabled={savingStatus || (status === data.status && !statusNote.trim())}
                  className="admin-cta inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium disabled:opacity-60"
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
            <div className="mt-4 rounded-xl bg-ivory p-4 ring-1 ring-white">
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-ink/70">
                Internal note (admin only)
              </div>
              <textarea
                value={internalNote}
                onChange={(e) => setInternalNote(e.target.value)}
                rows={3}
                className="admin-glass w-full resize-none rounded-xl px-4 py-2.5 text-sm text-ink/80 outline-none focus:ring-2 focus:ring-gold/20"
                placeholder="Notes for your team — not visible to retailer."
              />
              <div className="mt-2 flex justify-end">
                <button
                  type="button"
                  onClick={handleNoteSave}
                  disabled={savingNote || internalNote === savedNote}
                  className="admin-cta inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium disabled:opacity-60"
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
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-ink/70">
                  Timeline
                </div>
                <ol className="space-y-2">
                  {data.statusHistory.map((s) => (
                    <li
                      key={s.id}
                      className="flex items-start gap-3 rounded-lg bg-ivory px-3 py-2 ring-1 ring-white"
                    >
                      <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-ink" />
                      <div className="min-w-0 flex-1 text-xs">
                        <div className="font-semibold text-ink/80">
                          {statusLabel(s.status)}
                          {s.changedBy?.name && (
                            <span className="ml-2 inline-flex items-center gap-1 text-muted-ink">
                              <UserRound className="h-3 w-3" />
                              {s.changedBy.name}
                            </span>
                          )}
                        </div>
                        {s.note && (
                          <div className="mt-0.5 text-muted-ink">{s.note}</div>
                        )}
                        <div className="mt-0.5 text-muted-ink/70">{fmtRel(s.createdAt)}</div>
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
        <div className="h-3 w-32 animate-pulse rounded bg-ivory" />
        <div className="h-6 w-2/3 animate-pulse rounded bg-ivory" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-ivory" />
      </div>

      {/* Items section */}
      <div>
        <div className="mb-3 h-3 w-24 animate-pulse rounded bg-ivory" />
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-3 rounded-xl bg-ivory p-3 ring-1 ring-white"
            >
              <div className="h-14 w-14 shrink-0 animate-pulse rounded-lg bg-champagne/70" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-3 w-2/3 animate-pulse rounded bg-line/70" />
                <div className="h-3 w-1/3 animate-pulse rounded bg-champagne/70" />
              </div>
              <div className="space-y-2 text-right">
                <div className="ml-auto h-3 w-10 animate-pulse rounded bg-champagne/70" />
                <div className="ml-auto h-3 w-12 animate-pulse rounded bg-champagne/70" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Status update + internal note placeholders */}
      <div className="space-y-3">
        <div className="h-20 animate-pulse rounded-xl bg-ivory ring-1 ring-white" />
        <div className="h-24 animate-pulse rounded-xl bg-ivory ring-1 ring-white" />
      </div>
    </div>
  );
}
