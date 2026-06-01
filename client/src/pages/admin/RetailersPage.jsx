import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  CheckCircle2,
  XCircle,
  Eye,
  Building2,
  Phone,
  MapPin,
  Clock,
  Package,
  Loader2,
  FileText,
  RotateCcw,
  Ban,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Mail,
  AlertTriangle,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import PageHeader from "../../components/AdminLayout/PageHeader.jsx";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";
import { Skeleton } from "../../components/ui/skeleton";
import { adminRetailerApi } from "../../api/adminRetailer";

const TABS = [
  { key: "APPROVED", label: "Approved" },
  { key: "PENDING", label: "Pending" },
  { key: "RESUBMIT_REQUIRED", label: "Resubmit" },
  { key: "REJECTED", label: "Rejected" },
  { key: "ALL", label: "All" },
];

const STATUS_CFG = {
  PENDING: { label: "Pending", cls: "border-amber-400 text-amber-600" },
  APPROVED: { label: "Approved", cls: "border-emerald-400 text-emerald-600" },
  REJECTED: { label: "Rejected", cls: "border-red-400 text-red-600" },
  RESUBMIT_REQUIRED: { label: "Resubmit", cls: "border-amber-400 text-amber-600" },
  SUSPENDED: { label: "Suspended", cls: "border-red-400 text-red-600" },
};

const STAGE_LABEL = {
  EMAIL_PENDING: "Email not verified",
  KYC_PENDING: "KYC not uploaded",
  UNDER_REVIEW: "Awaiting review",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  RESUBMIT_REQUIRED: "Re-upload requested",
  SUSPENDED: "Suspended",
};

const PAGE_SIZE = 12;

function timeAgo(value) {
  if (!value) return "—";
  const diff = Date.now() - new Date(value).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days} day${days > 1 ? "s" : ""} ago`;
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function fmtDateTime(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function RetailersPage() {
  const [tab, setTab] = useState("APPROVED");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [counts, setCounts] = useState({});
  const [activeId, setActiveId] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();

  // Deep-link from a notification: /admin/retailers?review=<id> opens that
  // retailer's review dialog, then clears the param.
  useEffect(() => {
    const review = searchParams.get("review");
    if (review) {
      setActiveId(review);
      setSearchParams(
        (p) => {
          p.delete("review");
          return p;
        },
        { replace: true }
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounce the search box.
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [searchInput]);

  const fetchList = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await adminRetailerApi.list({
        page,
        limit: PAGE_SIZE,
        status: tab === "ALL" ? undefined : tab,
        search: search || undefined,
      });
      setRows(res.data.data);
      setTotal(res.data.total);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      setError(err.message || "Could not load retailers");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [tab, search, page]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  // Status counts for tabs + KPIs (one light call per status).
  const fetchCounts = useCallback(async () => {
    const statuses = ["PENDING", "RESUBMIT_REQUIRED", "APPROVED", "REJECTED"];
    try {
      const results = await Promise.all(
        statuses.map((s) =>
          adminRetailerApi.list({ page: 1, limit: 1, status: s })
        )
      );
      const next = {};
      statuses.forEach((s, i) => {
        next[s] = results[i].data.total;
      });
      setCounts(next);
    } catch {
      // counts are best-effort — ignore failures
    }
  }, []);

  useEffect(() => {
    fetchCounts();
  }, [fetchCounts]);

  const refreshAll = useCallback(() => {
    fetchList();
    fetchCounts();
  }, [fetchList, fetchCounts]);

  const kpis = useMemo(
    () => [
      { label: "Pending approval", value: counts.PENDING ?? "—", tone: "amber" },
      {
        label: "Re-upload requested",
        value: counts.RESUBMIT_REQUIRED ?? "—",
        tone: "amber",
      },
      { label: "Approved", value: counts.APPROVED ?? "—", tone: "emerald" },
      { label: "Rejected", value: counts.REJECTED ?? "—", tone: "slate" },
    ],
    [counts]
  );

  return (
    <div>
      <PageHeader
        title="Retailers"
        subtitle="Review KYC submissions — only approved retailers can browse the catalogue."
        actions={
          <button
            onClick={() => setCreateOpen(true)}
            className="admin-cta flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium"
          >
            <UserPlus className="h-4 w-4" />
            Register Retailer
          </button>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        {kpis.map((k) => (
          <Kpi key={k.label} {...k} />
        ))}
      </div>

      {/* Tabs + search */}
      <div className="flex flex-col gap-3 mb-6 lg:flex-row lg:items-center">
        <div className="admin-card rounded-2xl p-1 flex overflow-x-auto no-scrollbar flex-1 min-w-0">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => {
                setTab(t.key);
                setPage(1);
              }}
              className={`flex items-center gap-1.5 rounded-xl px-3.5 sm:px-4 py-2 text-sm font-medium whitespace-nowrap transition ${
                tab === t.key
                  ? "admin-active text-slate-800"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {t.label}
              {t.key !== "ALL" && counts[t.key] != null && (
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                    tab === t.key
                      ? "bg-blue-500 text-white"
                      : "bg-white/60 text-slate-500"
                  }`}
                >
                  {counts[t.key]}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="relative flex-1 lg:w-72 lg:flex-initial">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search business, contact or email…"
            className="admin-glass w-full rounded-xl py-2.5 pl-11 pr-4 text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <RetailerCardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <div className="admin-card rounded-2xl py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 text-red-600">
            <XCircle className="h-6 w-6" />
          </div>
          <div className="mt-3 text-sm font-semibold text-slate-800">
            {error}
          </div>
          <button
            onClick={fetchList}
            className="admin-glass mt-3 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-white/80"
          >
            Retry
          </button>
        </div>
      ) : rows.length === 0 ? (
        <div className="admin-card rounded-2xl py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
            <Package className="h-6 w-6" />
          </div>
          <div className="mt-3 text-sm font-semibold text-slate-800">
            No retailers here
          </div>
          <div className="text-xs text-slate-500">
            {search
              ? "No match for your search."
              : "Registered retailers in this status will appear here."}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((r) => (
            <RetailerCard
              key={r.id}
              retailer={r}
              onReview={() => setActiveId(r.id)}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {!loading && !error && rows.length > 0 && (
        <div className="mt-5 flex items-center justify-between gap-3">
          <span className="text-xs text-slate-500">
            Showing {(page - 1) * PAGE_SIZE + 1}–
            {Math.min(page * PAGE_SIZE, total)} of {total}
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="admin-glass flex h-9 w-9 items-center justify-center rounded-xl text-slate-700 hover:bg-white/80 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-xs font-medium text-slate-600">
              Page {page} / {totalPages}
            </span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="admin-glass flex h-9 w-9 items-center justify-center rounded-xl text-slate-700 hover:bg-white/80 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Detail / review dialog */}
      <RetailerDetailDialog
        id={activeId}
        open={Boolean(activeId)}
        onClose={() => setActiveId(null)}
        onActionDone={refreshAll}
      />

      {/* Register retailer dialog */}
      <RetailerCreateDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={refreshAll}
      />
    </div>
  );
}

/* ───────────────────────── Retailer card ───────────────────────── */
function RetailerCard({ retailer: r, onReview }) {
  const status = STATUS_CFG[r.status] || STATUS_CFG.PENDING;

  return (
    <div className="admin-card rounded-2xl p-4 sm:p-5 hover:bg-white/55 transition">
      <div className="flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-5">
        {/* Identity */}
        <div className="flex items-start gap-3.5 flex-1 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
            <Building2 className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-semibold text-slate-800 truncate">
                {r.businessName}
              </span>
              <span
                className={`inline-flex items-center rounded-md border bg-white px-2 py-0.5 text-[10px] font-medium ${status.cls}`}
              >
                {status.label}
              </span>
              {r.kycStage && (
                <span className="inline-flex items-center rounded-md bg-white/60 px-2 py-0.5 text-[10px] font-medium text-slate-500">
                  {STAGE_LABEL[r.kycStage] || r.kycStage}
                </span>
              )}
            </div>
            <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 flex-wrap">
              <span>{r.name}</span>
              <span className="text-slate-300">·</span>
              <span>{r.phone}</span>
              <span className="text-slate-300">·</span>
              <span className="truncate">{r.email}</span>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="flex items-center gap-6 sm:gap-8 lg:px-5 lg:border-l lg:border-r lg:border-white/60">
          <Summary label="GSTIN" value={r.gstNumber || "—"} icon={FileText} />
          <Summary label="City" value={r.city || "—"} icon={MapPin} />
          <Summary
            label="Registered"
            value={timeAgo(r.createdAt)}
            icon={Clock}
          />
        </div>

        {/* Action */}
        <div className="lg:w-auto lg:justify-end">
          <button
            onClick={onReview}
            className="admin-cta w-full lg:w-auto flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-medium"
          >
            <Eye className="h-4 w-4" />
            Review
          </button>
        </div>
      </div>
    </div>
  );
}

function Summary({ label, value, icon: Icon }) {
  return (
    <div className="min-w-0">
      <div className="text-[10px] uppercase tracking-wider text-slate-400">
        {label}
      </div>
      <div className="text-[13px] font-semibold text-slate-800 mt-0.5 flex items-center gap-1.5 truncate">
        {Icon && <Icon className="h-3.5 w-3.5 text-slate-400 shrink-0" />}
        {value}
      </div>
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
      <div className={`mt-2 text-2xl sm:text-3xl font-semibold ${toneMap[tone]}`}>
        {value}
      </div>
    </div>
  );
}

/* ───────────────────────── Detail dialog ───────────────────────── */
function RetailerDetailDialog({ id, open, onClose, onActionDone }) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [actionMode, setActionMode] = useState(null); // reject | resubmit | suspend
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open || !id) return;
    setLoading(true);
    setData(null);
    setActionMode(null);
    setReason("");
    adminRetailerApi
      .detail(id)
      .then((res) => setData(res.data))
      .catch((err) => toast.error(err.message || "Could not load retailer"))
      .finally(() => setLoading(false));
  }, [open, id]);

  const retailer = data?.retailer;
  const documents = data?.documents || [];
  const canReview = retailer?.kycStage === "UNDER_REVIEW";
  const isReinstatable =
    retailer &&
    (retailer.status === "REJECTED" || retailer.status === "SUSPENDED");
  const canSuspend =
    retailer &&
    retailer.status !== "SUSPENDED" &&
    retailer.status !== "REJECTED";

  const runAction = async (fn, successMsg) => {
    setBusy(true);
    try {
      await fn();
      toast.success(successMsg);
      onActionDone?.();
      onClose();
    } catch (err) {
      toast.error(err.message || "Action failed");
    } finally {
      setBusy(false);
    }
  };

  const confirmReasonAction = () => {
    if (actionMode !== "suspend" && reason.trim().length < 5) {
      toast.error("Please enter a reason (at least 5 characters)");
      return;
    }
    if (actionMode === "reject")
      runAction(
        () => adminRetailerApi.reject(id, reason.trim()),
        "Retailer rejected"
      );
    else if (actionMode === "resubmit")
      runAction(
        () => adminRetailerApi.requestResubmit(id, reason.trim()),
        "Re-upload requested"
      );
    else if (actionMode === "suspend")
      runAction(
        () => adminRetailerApi.suspend(id, reason.trim()),
        "Retailer suspended"
      );
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="admin-card rounded-2xl border-white/40 sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold text-slate-800">
            Retailer KYC Review
          </DialogTitle>
        </DialogHeader>

        {loading ? (
          <DetailSkeleton />
        ) : !retailer ? (
          <div className="py-12 text-center text-sm text-slate-500">
            Could not load this retailer.
          </div>
        ) : (
          <div className="space-y-5">
            {/* Identity */}
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-lg font-semibold text-slate-800">
                  {retailer.businessName}
                </h3>
                <span
                  className={`inline-flex items-center rounded-md border bg-white px-2 py-0.5 text-[10px] font-medium ${
                    (STATUS_CFG[retailer.status] || STATUS_CFG.PENDING).cls
                  }`}
                >
                  {(STATUS_CFG[retailer.status] || STATUS_CFG.PENDING).label}
                </span>
                <span className="inline-flex items-center rounded-md bg-white/60 px-2 py-0.5 text-[10px] font-medium text-slate-500">
                  {STAGE_LABEL[retailer.kycStage] || retailer.kycStage}
                </span>
              </div>
            </div>

            {/* Info grid */}
            <div className="grid sm:grid-cols-2 gap-3">
              <InfoRow icon={Phone} label="Contact person" value={retailer.name} />
              <InfoRow icon={Phone} label="Phone" value={retailer.phone} />
              <InfoRow
                icon={Mail}
                label="Email"
                value={
                  <span className="flex items-center gap-1.5">
                    {retailer.email}
                    {retailer.isVerifiedEmail ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                    )}
                  </span>
                }
              />
              <InfoRow
                icon={Building2}
                label="Business type"
                value={retailer.businessType || "—"}
              />
              <InfoRow
                icon={FileText}
                label="GSTIN"
                value={retailer.gstNumber || "—"}
              />
              <InfoRow
                icon={FileText}
                label="PAN"
                value={retailer.panNumber || "—"}
              />
              <InfoRow
                icon={MapPin}
                label="Address"
                value={
                  [
                    retailer.businessAddress,
                    retailer.city,
                    retailer.state,
                    retailer.pincode,
                  ]
                    .filter(Boolean)
                    .join(", ") || "—"
                }
                full
              />
            </div>

            {/* Timeline meta */}
            <div className="flex flex-wrap gap-x-6 gap-y-1 text-[11px] text-slate-500">
              <span>
                Registered:{" "}
                <span className="font-medium text-slate-700">
                  {fmtDateTime(retailer.createdAt)}
                </span>
              </span>
              {retailer.kycSubmittedAt && (
                <span>
                  KYC submitted:{" "}
                  <span className="font-medium text-slate-700">
                    {fmtDateTime(retailer.kycSubmittedAt)}
                  </span>
                </span>
              )}
              {retailer.kycReviewedAt && (
                <span>
                  Reviewed:{" "}
                  <span className="font-medium text-slate-700">
                    {fmtDateTime(retailer.kycReviewedAt)}
                  </span>
                </span>
              )}
            </div>

            {/* Existing rejection / resubmit reason */}
            {retailer.rejectionReason && (
              <div className="rounded-xl bg-amber-50 ring-1 ring-amber-200 px-3.5 py-2.5">
                <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-700">
                  Last reviewer note
                </div>
                <p className="mt-0.5 text-[13px] text-amber-800">
                  {retailer.rejectionReason}
                </p>
              </div>
            )}

            {/* KYC documents */}
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400 mb-2">
                KYC Documents
              </div>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {documents.map((d) => (
                  <div
                    key={d.type}
                    className="admin-glass rounded-xl p-3 flex items-center gap-3"
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        d.uploaded
                          ? "bg-emerald-100 text-emerald-600"
                          : "bg-white/70 text-slate-400"
                      }`}
                    >
                      <FileText className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[12.5px] font-semibold text-slate-800 truncate">
                        {d.label}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {d.uploaded ? d.fileName : "Not uploaded"}
                      </div>
                    </div>
                    {d.uploaded && d.url && (
                      <a
                        href={d.url}
                        target="_blank"
                        rel="noreferrer"
                        className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-white/70 px-2.5 py-1.5 text-[11px] font-semibold text-blue-600 hover:bg-white"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Reason input (when an action needs one) */}
            {actionMode && (
              <div className="rounded-xl bg-white/60 ring-1 ring-white/60 p-3.5">
                <label className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                  {actionMode === "reject"
                    ? "Reason for rejection"
                    : actionMode === "resubmit"
                      ? "What should the retailer fix?"
                      : "Reason for suspension (optional)"}
                </label>
                <textarea
                  rows={3}
                  autoFocus
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="This note is emailed to the retailer…"
                  className="admin-glass mt-1.5 w-full rounded-xl py-2.5 px-3.5 text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-100 resize-none"
                />
                <div className="mt-2.5 flex items-center gap-2">
                  <button
                    disabled={busy}
                    onClick={confirmReasonAction}
                    className={`flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50 ${
                      actionMode === "reject" || actionMode === "suspend"
                        ? "bg-red-500 hover:bg-red-600"
                        : "bg-amber-500 hover:bg-amber-600"
                    }`}
                  >
                    {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                    Confirm{" "}
                    {actionMode === "reject"
                      ? "rejection"
                      : actionMode === "resubmit"
                        ? "re-upload request"
                        : "suspension"}
                  </button>
                  <button
                    disabled={busy}
                    onClick={() => {
                      setActionMode(null);
                      setReason("");
                    }}
                    className="admin-glass rounded-xl px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-white/80"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Primary actions */}
            {!actionMode && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {canReview && (
                  <>
                    <button
                      disabled={busy}
                      onClick={() =>
                        runAction(
                          () => adminRetailerApi.approve(id),
                          "Retailer approved"
                        )
                      }
                      className="flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
                    >
                      {busy ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4" />
                      )}
                      Approve
                    </button>
                    <button
                      disabled={busy}
                      onClick={() => setActionMode("resubmit")}
                      className="flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Request re-upload
                    </button>
                    <button
                      disabled={busy}
                      onClick={() => setActionMode("reject")}
                      className="flex items-center gap-1.5 rounded-xl bg-red-500 hover:bg-red-600 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
                    >
                      <XCircle className="h-4 w-4" />
                      Reject
                    </button>
                  </>
                )}
                {isReinstatable && (
                  <button
                    disabled={busy}
                    onClick={() =>
                      runAction(
                        () => adminRetailerApi.reinstate(id),
                        "Retailer reinstated"
                      )
                    }
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
                  >
                    {busy ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <RotateCcw className="h-4 w-4" />
                    )}
                    {retailer.status === "SUSPENDED"
                      ? "Lift suspension"
                      : "Reopen & reinstate"}
                  </button>
                )}
                {!canReview && !isReinstatable && (
                  <div className="flex items-center gap-2 text-[12.5px] text-slate-500">
                    <ShieldCheck className="h-4 w-4 text-slate-400" />
                    {retailer.kycStage === "EMAIL_PENDING"
                      ? "Retailer has not verified their email yet."
                      : "Retailer has not submitted KYC documents yet."}
                  </div>
                )}
                {canSuspend && retailer.status !== "PENDING" && (
                  <button
                    disabled={busy}
                    onClick={() => setActionMode("suspend")}
                    className="admin-glass flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-white/80 disabled:opacity-50 ml-auto"
                  >
                    <Ban className="h-4 w-4" />
                    Suspend
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function InfoRow({ icon: Icon, label, value, full }) {
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <div className="text-[10px] uppercase tracking-wider text-slate-400 flex items-center gap-1">
        {Icon && <Icon className="h-3 w-3" />}
        {label}
      </div>
      <div className="text-sm font-medium text-slate-800 mt-0.5">{value}</div>
    </div>
  );
}

/* ───────────────────────── Skeletons ───────────────────────── */
function RetailerCardSkeleton() {
  return (
    <div className="admin-card rounded-2xl p-4 sm:p-5">
      <div className="flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-5">
        <div className="flex items-start gap-3.5 flex-1 min-w-0">
          <Skeleton className="h-10 w-10 shrink-0 rounded-xl bg-white/60" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-44 rounded bg-white/60" />
            <Skeleton className="h-3 w-64 max-w-full rounded bg-white/55" />
          </div>
        </div>
        <div className="flex items-center gap-6 sm:gap-8 lg:px-5">
          {[20, 14, 20].map((w, i) => (
            <div key={i} className="space-y-1.5">
              <Skeleton className="h-2.5 w-10 rounded bg-white/50" />
              <Skeleton
                className="h-3.5 rounded bg-white/55"
                style={{ width: `${w * 4}px` }}
              />
            </div>
          ))}
        </div>
        <Skeleton className="h-9 w-full lg:w-24 rounded-xl bg-white/60" />
      </div>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="space-y-5">
      <Skeleton className="h-6 w-56 rounded bg-white/60" />
      <div className="grid sm:grid-cols-2 gap-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="space-y-1.5">
            <Skeleton className="h-2.5 w-20 rounded bg-white/50" />
            <Skeleton className="h-4 w-36 max-w-full rounded bg-white/55" />
          </div>
        ))}
      </div>
      <Skeleton className="h-4 w-72 max-w-full rounded bg-white/50" />
      <div>
        <Skeleton className="h-2.5 w-28 rounded bg-white/50 mb-2.5" />
        <div className="grid sm:grid-cols-2 gap-2.5">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-14 rounded-xl bg-white/55" />
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-2 pt-1">
        <Skeleton className="h-10 w-28 rounded-xl bg-white/60" />
        <Skeleton className="h-10 w-40 rounded-xl bg-white/55" />
        <Skeleton className="h-10 w-24 rounded-xl bg-white/55" />
      </div>
    </div>
  );
}

/* ───────────────────────── Register retailer dialog ───────────────────────── */
const EMPTY_FORM = {
  businessName: "",
  name: "",
  email: "",
  phone: "",
  businessAddress: "",
  city: "",
  state: "",
  pincode: "",
  gstNumber: "",
  panNumber: "",
  password: "",
};

function RetailerCreateDialog({ open, onClose, onCreated }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(EMPTY_FORM);
      setErrors({});
    }
  }, [open]);

  const set = (key) => (e) => {
    let v = e?.target ? e.target.value : e;
    if (key === "gstNumber" || key === "panNumber") v = v.toUpperCase();
    setForm((f) => ({ ...f, [key]: v }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await adminRetailerApi.create(form);
      toast.success("Retailer registered");
      onCreated?.();
      onClose();
    } catch (err) {
      if (Array.isArray(err.errors) && err.errors.length) {
        const mapped = {};
        err.errors.forEach((x) => {
          mapped[x.path] = x.message;
        });
        setErrors(mapped);
        toast.error("Please review the highlighted fields");
      } else {
        toast.error(err.message || "Could not register retailer");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="admin-card rounded-2xl border-white/40 sm:max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold text-slate-800">
            Register a Retailer
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-3.5">
          <Fld
            label="Business name"
            value={form.businessName}
            onChange={set("businessName")}
            error={errors.businessName}
            placeholder="Shah & Sons Jewellers"
          />
          <Fld
            label="GSTIN"
            value={form.gstNumber}
            onChange={set("gstNumber")}
            error={errors.gstNumber}
            placeholder="24AABCT1234R1Z5"
            maxLength={15}
          />
          <div className="grid sm:grid-cols-2 gap-3.5">
            <Fld
              label="Contact person"
              value={form.name}
              onChange={set("name")}
              error={errors.name}
              placeholder="Mehul Shah"
            />
            <Fld
              label="Phone"
              value={form.phone}
              onChange={set("phone")}
              error={errors.phone}
              placeholder="10-digit number"
            />
          </div>
          <Fld
            label="Email"
            type="email"
            value={form.email}
            onChange={set("email")}
            error={errors.email}
            placeholder="retailer@business.com"
          />
          <Fld
            label="Business address"
            type="textarea"
            value={form.businessAddress}
            onChange={set("businessAddress")}
            error={errors.businessAddress}
            placeholder="Shop / office address"
          />
          <div className="grid sm:grid-cols-3 gap-3.5">
            <Fld
              label="City"
              value={form.city}
              onChange={set("city")}
              error={errors.city}
            />
            <Fld
              label="State"
              value={form.state}
              onChange={set("state")}
              error={errors.state}
            />
            <Fld
              label="Pincode"
              value={form.pincode}
              onChange={set("pincode")}
              error={errors.pincode}
              maxLength={6}
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-3.5">
            <Fld
              label="PAN (optional)"
              value={form.panNumber}
              onChange={set("panNumber")}
              error={errors.panNumber}
              maxLength={10}
              placeholder="ABCDE1234F"
            />
            <Fld
              label="Initial password"
              type="password"
              value={form.password}
              onChange={set("password")}
              error={errors.password}
              placeholder="Min 8 characters"
            />
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2 text-[12px] text-amber-700">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            The login details (email + password) are emailed to the retailer
            automatically. The account is email-verified — they sign in and
            complete KYC for approval.
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="admin-glass rounded-xl px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-white/80 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="admin-cta flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-medium disabled:opacity-50"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              Register Retailer
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Fld({ label, type = "text", options, error, ...props }) {
  const base = `admin-glass w-full rounded-xl py-2.5 px-3.5 text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:ring-2 ${
    error ? "ring-1 ring-red-300 focus:ring-red-100" : "focus:ring-blue-100"
  }`;
  return (
    <div className="min-w-0">
      <label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
        {label}
      </label>
      <div className="mt-1">
        {type === "select" ? (
          <select className={base} {...props}>
            <option value="">Select…</option>
            {options.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        ) : type === "textarea" ? (
          <textarea rows={2} className={`${base} resize-none`} {...props} />
        ) : (
          <input type={type} className={base} {...props} />
        )}
      </div>
      {error && (
        <p className="mt-1 text-[11px] font-medium text-red-600">{error}</p>
      )}
    </div>
  );
}
