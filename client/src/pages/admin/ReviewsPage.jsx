import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Loader2,
  Star,
  Check,
  X,
  Trash2,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  MessageSquareQuote,
  ExternalLink,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import PageHeader from "../../components/AdminLayout/PageHeader.jsx";
import { adminReviewsApi } from "../../api/reviews";

const PAGE_SIZE = 20;

const TABS = [
  { key: "PENDING", label: "Pending" },
  { key: "APPROVED", label: "Approved" },
  { key: "REJECTED", label: "Rejected" },
  { key: "", label: "All" },
];

const STATUS_CHIP = {
  PENDING: "border-gold-bright text-gold bg-white",
  APPROVED: "border-emerald-300 text-emerald-700 bg-white",
  REJECTED: "border-red-300 text-red-600 bg-white",
};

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
  const [tab, setTab] = useState("PENDING");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ total: 0, totalPages: 1 });
  const [counts, setCounts] = useState({ PENDING: 0, APPROVED: 0, REJECTED: 0 });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [rejectFor, setRejectFor] = useState(null); // review being rejected

  // Deep link: /admin/reviews?status=PENDING (from the notification).
  const statusParam = searchParams.get("status");
  useEffect(() => {
    if (!statusParam) return;
    if (["PENDING", "APPROVED", "REJECTED"].includes(statusParam)) {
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
      const data = await adminReviewsApi.list({
        page,
        limit: PAGE_SIZE,
        status: tab || undefined,
        q: q.trim() || undefined,
      });
      setRows(data.data || []);
      setMeta({ total: data.total || 0, totalPages: data.totalPages || 1 });
      if (data.statusCounts) setCounts(data.statusCounts);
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

  async function approve(review) {
    setBusyId(review.id);
    try {
      await adminReviewsApi.moderate(review.id, { status: "APPROVED" });
      toast.success("Review approved");
      fetchList();
    } catch (err) {
      toast.error(err?.message || "Could not approve");
    } finally {
      setBusyId(null);
    }
  }

  async function doReject(review, reason) {
    setBusyId(review.id);
    try {
      await adminReviewsApi.moderate(review.id, { status: "REJECTED", rejectionReason: reason || undefined });
      toast.success("Review rejected");
      setRejectFor(null);
      fetchList();
    } catch (err) {
      toast.error(err?.message || "Could not reject");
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

  const tabsToShow = useMemo(
    () => TABS.filter((t) => t.key !== "REJECTED" || counts.REJECTED > 0 || tab === "REJECTED"),
    [counts.REJECTED, tab]
  );

  return (
    <div>
      <PageHeader
        title="Reviews"
        subtitle="Product reviews from verified retailers — approve, reject, or remove before they appear on the storefront."
      />

      {/* KPIs */}
      <div className="mb-6 grid grid-cols-3 gap-3 sm:gap-4">
        <Kpi label="Pending" value={counts.PENDING} />
        <Kpi label="Approved" value={counts.APPROVED} />
        <Kpi label="Rejected" value={counts.REJECTED} />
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
            {tab === "PENDING" ? "Nothing waiting for moderation." : "No reviews match this filter."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((r) => (
            <ReviewRow
              key={r.id}
              review={r}
              busy={busyId === r.id}
              onApprove={() => approve(r)}
              onReject={() => setRejectFor(r)}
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

      {/* Reject dialog */}
      <AnimatePresence>
        {rejectFor && (
          <RejectDialog
            review={rejectFor}
            busy={busyId === rejectFor.id}
            onCancel={() => setRejectFor(null)}
            onConfirm={(reason) => doReject(rejectFor, reason)}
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

function ReviewRow({ review, busy, onApprove, onReject, onDelete }) {
  const r = review;
  const productUrl = r.product?.slug ? `/catalogue/${r.product.slug}` : null;
  return (
    <div className="admin-card rounded-xl p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Stars value={r.rating} />
            <span className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10.5px] font-medium ${STATUS_CHIP[r.status] || "border-line text-muted-ink bg-white"}`}>
              {r.status === "PENDING" ? "Pending" : r.status === "APPROVED" ? "Approved" : "Rejected"}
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

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-ink">
            <span className="font-medium text-ink/70">
              {r.retailer?.businessName || r.retailer?.name || r.authorName}
            </span>
            {(r.retailer?.city || r.retailer?.state) && (
              <span>{[r.retailer?.city, r.retailer?.state].filter(Boolean).join(", ")}</span>
            )}
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              on{" "}
              {productUrl ? (
                <a
                  href={productUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-gold hover:text-ink"
                >
                  {r.product?.name || r.product?.sku}
                  <ExternalLink className="h-3 w-3" />
                </a>
              ) : (
                <span className="text-ink/70">{r.product?.name || r.product?.sku}</span>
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
          {r.status !== "APPROVED" && (
            <button
              onClick={onApprove}
              disabled={busy}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              Approve
            </button>
          )}
          {r.status !== "REJECTED" && (
            <button
              onClick={onReject}
              disabled={busy}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
            >
              <X className="h-4 w-4" />
              Reject
            </button>
          )}
          <button
            onClick={onDelete}
            disabled={busy}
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
        <h3 className="text-base font-semibold text-ink">Reject this review?</h3>
        <p className="mt-1 text-sm text-muted-ink">
          It won't appear on the storefront. You can share a reason with the retailer (optional).
        </p>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={3}
          maxLength={500}
          placeholder="Reason (optional) — e.g. off-topic, offensive language"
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
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />}
            Reject review
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
