import { useCallback, useEffect, useState } from "react";
import {
  Search,
  Loader2,
  Star,
  Trash2,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  MessageSquareQuote,
  ExternalLink,
  Store,
  User,
  Phone,
  Mail,
  MapPin,
  ReceiptText,
  Eye,
  EyeOff,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import PageHeader from "../../components/AdminLayout/PageHeader.jsx";
import { adminReviewsApi } from "../../api/reviews";

const PAGE_SIZE = 20;

const TABS = [
  { key: "live", label: "Live" },
  { key: "hidden", label: "Hidden" },
  { key: "", label: "All" },
];

// Reviews are live by default; a hidden (REJECTED) one is off the storefront.
function statusLabel(status) {
  return status === "REJECTED"
    ? { text: "Hidden", cls: "border-red-300 text-red-600 bg-white" }
    : { text: "Live", cls: "border-emerald-300 text-emerald-700 bg-white" };
}

function Stars({ value = 0 }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`h-3.5 w-3.5 ${i <= value ? "fill-gold text-gold" : "fill-transparent text-line"}`}
        />
      ))}
    </span>
  );
}

function fmtDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default function ReviewsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [tab, setTab] = useState("live");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ total: 0, totalPages: 1 });
  const [counts, setCounts] = useState({ live: 0, hidden: 0 });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [hideFor, setHideFor] = useState(null); // review being hidden

  // Deep link: /admin/reviews?view=hidden.
  const viewParam = searchParams.get("view");
  useEffect(() => {
    if (!viewParam) return;
    if (["live", "hidden"].includes(viewParam)) {
      setTab(viewParam);
      setPage(1);
    }
    setSearchParams(
      (p) => {
        p.delete("view");
        return p;
      },
      { replace: true }
    );
  }, [viewParam, setSearchParams]);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminReviewsApi.list({
        page,
        limit: PAGE_SIZE,
        view: tab || undefined,
        q: q.trim() || undefined,
      });
      setRows(data.data || []);
      setMeta({ total: data.total || 0, totalPages: data.totalPages || 1 });
      if (data.viewCounts) setCounts(data.viewCounts);
    } catch (err) {
      toast.error(err?.message || "Could not load reviews");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [page, tab, q]);

  useEffect(() => {
    const id = setTimeout(fetchList, q ? 250 : 0);
    return () => clearTimeout(id);
  }, [fetchList, q]);

  async function show(review) {
    setBusyId(review.id);
    try {
      await adminReviewsApi.moderate(review.id, { status: "APPROVED" });
      toast.success("Review is back on the storefront");
      fetchList();
    } catch (err) {
      toast.error(err?.message || "Could not show the review");
    } finally {
      setBusyId(null);
    }
  }

  async function doHide(review, reason) {
    setBusyId(review.id);
    try {
      await adminReviewsApi.moderate(review.id, { status: "REJECTED", rejectionReason: reason || undefined });
      toast.success("Review hidden from the storefront");
      setHideFor(null);
      fetchList();
    } catch (err) {
      toast.error(err?.message || "Could not hide the review");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(review) {
    if (!window.confirm("Delete this review permanently? This cannot be undone.")) return;
    setBusyId(review.id);
    try {
      await adminReviewsApi.remove(review.id);
      toast.success("Review deleted");
      fetchList();
    } catch (err) {
      toast.error(err?.message || "Could not delete");
    } finally {
      setBusyId(null);
    }
  }

  const tabsToShow = TABS;

  return (
    <div>
      <PageHeader
        title="Reviews"
        subtitle="Reviews from verified retailers go live as soon as they're posted. Hide any you don't want shown on the storefront."
      />

      {/* KPIs */}
      <div className="mb-6 grid grid-cols-3 gap-3 sm:gap-4">
        <Kpi label="Live on site" value={counts.live} />
        <Kpi label="Hidden" value={counts.hidden} />
        <Kpi label="Total" value={counts.live + counts.hidden} />
      </div>

      {/* Tabs + search */}
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {tabsToShow.map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key || "all"}
                onClick={() => {
                  setTab(t.key);
                  setPage(1);
                }}
                className={`rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                  active ? "admin-active text-ink" : "admin-glass text-ink/70 hover:bg-ivory"
                }`}
              >
                {t.label}
                {t.key && counts[t.key] > 0 && (
                  <span className="ml-1.5 text-xs text-muted-ink">{counts[t.key]}</span>
                )}
              </button>
            );
          })}
        </div>

        <div className="relative lg:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-ink/70" />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Search product, retailer or text"
            className="admin-glass w-full rounded-xl py-2.5 pl-10 pr-4 text-sm text-ink/80 placeholder:text-muted-ink/70 outline-none focus:ring-2 focus:ring-gold/20"
          />
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="admin-card flex items-center justify-center rounded-xl py-24 text-muted-ink">
          <Loader2 className="h-5 w-5 animate-spin" />
        </div>
      ) : rows.length === 0 ? (
        <div className="admin-card rounded-xl py-20 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-champagne text-gold">
            <MessageSquareQuote className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm font-semibold text-ink">No reviews here</p>
          <p className="mt-1 text-sm text-muted-ink">
            {tab === "hidden"
              ? "No hidden reviews — everything is live."
              : tab === "live"
                ? "No reviews yet."
                : "No reviews match this filter."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((r) => (
            <ReviewRow
              key={r.id}
              review={r}
              busy={busyId === r.id}
              onShow={() => show(r)}
              onHide={() => setHideFor(r)}
              onDelete={() => remove(r)}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {meta.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between">
          <span className="text-xs text-muted-ink">
            Page {page} of {meta.totalPages} · {meta.total} total
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="admin-glass rounded-xl p-2 text-ink/70 hover:bg-ivory disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              disabled={page >= meta.totalPages}
              onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
              className="admin-glass rounded-xl p-2 text-ink/70 hover:bg-ivory disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Hide dialog */}
      <AnimatePresence>
        {hideFor && (
          <RejectDialog
            review={hideFor}
            busy={busyId === hideFor.id}
            onCancel={() => setHideFor(null)}
            onConfirm={(reason) => doHide(hideFor, reason)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function Kpi({ label, value }) {
  return (
    <div className="admin-card rounded-xl px-4 py-3.5 sm:px-6">
      <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-ink/70">
        {label}
      </div>
      <div className="mt-1 text-3xl font-semibold text-ink">{value ?? "—"}</div>
    </div>
  );
}

function ReviewRow({ review, busy, onShow, onHide, onDelete }) {
  const r = review;
  const productUrl = r.product?.slug ? `/catalogue/${r.product.slug}` : null;
  const hidden = r.status === "REJECTED";
  const chip = statusLabel(r.status);
  return (
    <div className="admin-card rounded-xl p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Stars value={r.rating} />
            <span className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10.5px] font-medium ${chip.cls}`}>
              {chip.text}
            </span>
            {r.verified && (
              <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-white px-2 py-0.5 text-[10.5px] font-medium text-emerald-700">
                <BadgeCheck className="h-3 w-3" />
                Verified
              </span>
            )}
          </div>

          {r.title && <div className="mt-2 text-sm font-semibold text-ink">{r.title}</div>}
          <p className="mt-1 text-sm text-ink/80 leading-relaxed whitespace-pre-line">{r.comment}</p>

          {/* Retailer details */}
          <div className="mt-3 rounded-xl border border-line bg-ivory/60 p-3">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <Store className="h-3.5 w-3.5 shrink-0 text-gold" />
              <span className="text-[13px] font-semibold text-ink">
                {r.retailer?.businessName || r.authorName || "Retailer"}
              </span>
              {r.retailer?.name && (
                <span className="inline-flex items-center gap-1 text-xs text-muted-ink">
                  <User className="h-3 w-3" />
                  {r.retailer.name}
                </span>
              )}
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-ink">
              {r.retailer?.phone && (
                <a href={`tel:${r.retailer.phone}`} className="inline-flex items-center gap-1 hover:text-gold">
                  <Phone className="h-3 w-3 shrink-0" />
                  {r.retailer.phone}
                </a>
              )}
              {r.retailer?.email && (
                <a href={`mailto:${r.retailer.email}`} className="inline-flex items-center gap-1 hover:text-gold">
                  <Mail className="h-3 w-3 shrink-0" />
                  <span className="truncate max-w-[220px]">{r.retailer.email}</span>
                </a>
              )}
              {(r.retailer?.city || r.retailer?.state) && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3 shrink-0" />
                  {[r.retailer?.city, r.retailer?.state].filter(Boolean).join(", ")}
                </span>
              )}
              {r.retailer?.gstNumber && (
                <span className="inline-flex items-center gap-1">
                  <ReceiptText className="h-3 w-3 shrink-0" />
                  GSTIN {r.retailer.gstNumber}
                </span>
              )}
            </div>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-ink">
            <span className="inline-flex items-center gap-1">
              Reviewed{" "}
              {productUrl ? (
                <a
                  href={productUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-gold hover:text-ink"
                >
                  {r.product?.name || r.product?.sku}
                  <ExternalLink className="h-3 w-3" />
                </a>
              ) : (
                <span className="font-medium text-ink/70">{r.product?.name || r.product?.sku}</span>
              )}
            </span>
            <span>·</span>
            <span>{fmtDate(r.createdAt)}</span>
          </div>

          {r.status === "REJECTED" && r.rejectionReason && (
            <p className="mt-2 text-xs text-red-600">Reason: {r.rejectionReason}</p>
          )}
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-stretch">
          {hidden ? (
            <button
              onClick={onShow}
              disabled={busy}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Eye className="h-4 w-4" />}
              Show on site
            </button>
          ) : (
            <button
              onClick={onHide}
              disabled={busy}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
            >
              <EyeOff className="h-4 w-4" />
              Hide
            </button>
          )}
          <button
            onClick={onDelete}
            disabled={busy}
            title="Delete permanently"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-muted-ink hover:text-red-600 disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

function RejectDialog({ review, busy, onCancel, onConfirm }) {
  const [reason, setReason] = useState("");
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
      onClick={onCancel}
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="admin-card w-full max-w-md rounded-xl p-5"
      >
        <h3 className="text-base font-semibold text-ink">Hide this review?</h3>
        <p className="mt-1 text-sm text-muted-ink">
          It will be taken off the storefront right away. You can show it again anytime. A note is
          optional and only shown to the retailer who wrote it.
        </p>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={3}
          maxLength={500}
          placeholder="Note (optional) — e.g. off-topic, offensive language"
          className="admin-glass mt-3 w-full rounded-xl px-3 py-2.5 text-sm text-ink/80 placeholder:text-muted-ink/70 outline-none focus:ring-2 focus:ring-gold/20"
        />
        <div className="mt-4 flex items-center justify-end gap-2">
          <button
            onClick={onCancel}
            className="admin-glass rounded-xl px-4 py-2.5 text-sm font-medium text-ink/80 hover:bg-ivory"
          >
            Cancel
          </button>
          <button
            onClick={() => onConfirm(reason.trim())}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <EyeOff className="h-4 w-4" />}
            Hide review
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
