import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  FileText,
  ChevronLeft,
  ChevronRight,
  X,
  Package,
  ReceiptText,
  Download,
} from "lucide-react";
import { toast } from "sonner";
import { enquiryApi } from "../../api/enquiry";
import { StatusPill, statusMeta, fmtDate, fmtDateTime } from "./_enquiryUi";

const FILTERS = [
  { value: "", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "IN_REVIEW", label: "In Review" },
  { value: "CONTACTED", label: "Contacted" },
  { value: "QUOTED", label: "Quoted" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "CLOSED", label: "Closed" },
  { value: "REJECTED", label: "Rejected" },
];

const PAGE_SIZE = 10;

function spec(item) {
  return [
    item.purityName,
    item.metalColorName,
    item.stoneTypeName,
    item.size && `Size ${item.size}`,
  ]
    .filter(Boolean)
    .join(" · ");
}

/* -------------------------------------------------------------------------- */
/*  Detail modal                                                              */
/* -------------------------------------------------------------------------- */
function EnquiryModal({ id, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    enquiryApi
      .detail(id)
      .then((res) => active && setData(res))
      .catch((err) => {
        toast.error(err?.message || "Could not load enquiry");
        onClose();
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id, onClose]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 sm:items-center sm:p-6"
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.98 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-[640px] flex-col overflow-hidden rounded-t-2xl bg-white sm:rounded-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-700">
              Enquiry
            </div>
            <div className="mt-0.5 marcellus text-[20px] text-slate-900">
              {loading ? "Loading…" : data?.enquiryNumber}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 ring-1 ring-slate-200 transition-colors hover:bg-slate-50 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {loading || !data ? (
            <div className="space-y-5">
              {/* Status pills row */}
              <div className="flex items-center gap-3">
                <div className="h-6 w-24 animate-pulse rounded-full bg-slate-100" />
                <div className="h-3 w-32 animate-pulse rounded bg-slate-100" />
              </div>
              {/* Item rows */}
              <div className="space-y-3">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="flex gap-3 rounded-xl bg-white p-3 ring-1 ring-slate-200"
                  >
                    <div className="h-14 w-14 shrink-0 animate-pulse rounded-lg bg-slate-100" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-2/3 animate-pulse rounded bg-slate-200/80" />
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
          ) : (
            <div className="space-y-6">
              {/* Summary */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <StatusPill status={data.status} />
                <span className="text-[12px] text-slate-500">
                  Raised {fmtDate(data.createdAt)}
                </span>
                {data.closedAt && (
                  <span className="text-[12px] text-slate-500">
                    Closed {fmtDate(data.closedAt)}
                  </span>
                )}
              </div>

              {data.retailerNote && (
                <div className="rounded-xl bg-[#faf8f2] p-3.5 ring-1 ring-slate-200">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                    Your note
                  </div>
                  <p className="mt-1 text-[13px] leading-relaxed text-slate-700">
                    {data.retailerNote}
                  </p>
                </div>
              )}

              {/* Items */}
              <div>
                <div className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  <Package className="h-3.5 w-3.5" />
                  Items ({data.items.length})
                </div>
                <div className="space-y-2.5">
                  {data.items.map((it) => (
                    <div
                      key={it.id}
                      className="flex gap-3 rounded-xl ring-1 ring-slate-200 p-2.5"
                    >
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                        {it.imageUrl && (
                          <img
                            src={it.imageUrl}
                            alt={it.productName}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[13px] font-semibold text-slate-900">
                          {it.productName}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {it.variantSku || it.productSku}
                        </div>
                        {spec(it) && (
                          <div className="mt-0.5 text-[11.5px] text-slate-500">
                            {spec(it)}
                          </div>
                        )}
                        <div className="mt-1 flex flex-wrap gap-x-3 text-[11px] text-slate-500">
                          {it.grossWeight && (
                            <span>Gross {it.grossWeight} g</span>
                          )}
                          {it.netWeight && <span>Net {it.netWeight} g</span>}
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="text-[11px] text-slate-400">Qty</div>
                        <div className="text-[15px] font-semibold text-slate-900">
                          {it.quantity}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quotations */}
              {data.quotations?.length > 0 && (
                <div>
                  <div className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                    <ReceiptText className="h-3.5 w-3.5" />
                    Quotations
                  </div>
                  <div className="space-y-2">
                    {data.quotations.map((q) => (
                      <div
                        key={q.id}
                        className="flex items-center justify-between gap-3 rounded-xl bg-violet-50 px-3.5 py-2.5 ring-1 ring-violet-200"
                      >
                        <div>
                          <div className="text-[12.5px] font-semibold text-slate-900">
                            {q.quotationNumber}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {q.status}
                            {q.validUntil &&
                              ` · valid till ${fmtDate(q.validUntil)}`}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {q.totalAmount != null && (
                            <span className="text-[13px] font-semibold text-slate-900">
                              {q.currency} {q.totalAmount}
                            </span>
                          )}
                          {q.pdfUrl && (
                            <a
                              href={q.pdfUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white text-violet-700 ring-1 ring-violet-200"
                            >
                              <Download className="h-4 w-4" />
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Timeline */}
              <div>
                <div className="mb-3 text-[12px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  Status timeline
                </div>
                <ol className="space-y-0">
                  {data.statusHistory.map((h, i) => {
                    const m = statusMeta(h.status);
                    const last = i === data.statusHistory.length - 1;
                    return (
                      <li key={h.id} className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <span
                            className={`mt-0.5 h-2.5 w-2.5 rounded-full ${m.dot}`}
                          />
                          {!last && (
                            <span className="my-0.5 w-px flex-1 bg-slate-200" />
                          )}
                        </div>
                        <div className={last ? "" : "pb-4"}>
                          <div className="text-[13px] font-semibold text-slate-900">
                            {m.label}
                          </div>
                          {h.note && (
                            <div className="mt-0.5 text-[12px] text-slate-500">
                              {h.note}
                            </div>
                          )}
                          <div className="mt-0.5 text-[11px] text-slate-400">
                            {fmtDateTime(h.createdAt)}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/*  List page                                                                 */
/* -------------------------------------------------------------------------- */
export default function RetailerEnquiries() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [list, setList] = useState([]);
  const [meta, setMeta] = useState({ totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState(searchParams.get("open") || null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await enquiryApi.list({
        page,
        limit: PAGE_SIZE,
        status: status || undefined,
      });
      setList(res.data);
      setMeta({ totalPages: res.totalPages, total: res.total });
    } catch (err) {
      toast.error(err?.message || "Could not load enquiries");
    } finally {
      setLoading(false);
    }
  }, [page, status]);

  useEffect(() => {
    load();
  }, [load]);

  const closeModal = useCallback(() => {
    setOpenId(null);
    if (searchParams.has("open")) {
      searchParams.delete("open");
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const pickFilter = (value) => {
    setStatus(value);
    setPage(1);
  };

  return (
    <div className="space-y-5">
      {/* Heading */}
      <div>
        <h1 className="marcellus text-[24px] leading-tight text-slate-900 sm:text-[30px]">
          My Enquiries
        </h1>
        <p className="mt-1 text-[13.5px] text-slate-500">
          Every request you've raised with the trade desk — track status and
          quotations.
        </p>
      </div>

      {/* Filters */}
      <div className="-mx-1 flex items-center gap-1.5 overflow-x-auto pb-1">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => pickFilter(f.value)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${
              status === f.value
                ? "bg-slate-900 text-white"
                : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="rounded-2xl bg-white p-4 ring-1 ring-slate-200 sm:p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="h-10 w-10 shrink-0 animate-pulse rounded-xl bg-slate-100" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="h-3 w-2/5 animate-pulse rounded bg-slate-200/80" />
                    <div className="h-3 w-1/3 animate-pulse rounded bg-slate-100" />
                  </div>
                </div>
                <div className="h-6 w-20 animate-pulse rounded-full bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      ) : list.length === 0 ? (
        <div className="rounded-2xl bg-white px-6 py-14 text-center ring-1 ring-slate-200">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
            <FileText className="h-5 w-5 text-slate-400" />
          </div>
          <p className="mt-3 text-[13.5px] font-medium text-slate-700">
            No enquiries found
          </p>
          <p className="mt-1 text-[12.5px] text-slate-500">
            {status
              ? "Try a different status filter."
              : "Raise an enquiry from the catalogue to see it here."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {list.map((e) => (
            <button
              key={e.id}
              type="button"
              onClick={() => setOpenId(e.id)}
              className="flex w-full items-center justify-between gap-3 rounded-2xl bg-white p-4 text-left ring-1 ring-slate-200 transition-all hover:-translate-y-0.5 hover:ring-amber-300 sm:p-5"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <span className="text-[14px] font-semibold text-slate-900">
                    {e.enquiryNumber}
                  </span>
                  <StatusPill status={e.status} />
                </div>
                {e.retailerNote && (
                  <p className="mt-1 line-clamp-1 text-[12.5px] text-slate-500">
                    {e.retailerNote}
                  </p>
                )}
                <div className="mt-1.5 flex flex-wrap gap-x-3 text-[11.5px] text-slate-400">
                  <span>
                    {e.itemCount} item{e.itemCount === 1 ? "" : "s"}
                  </span>
                  <span>·</span>
                  <span>{fmtDate(e.createdAt)}</span>
                  {e.quotationCount > 0 && (
                    <>
                      <span>·</span>
                      <span className="font-medium text-violet-600">
                        {e.quotationCount} quotation
                        {e.quotationCount === 1 ? "" : "s"}
                      </span>
                    </>
                  )}
                </div>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-slate-300" />
            </button>
          ))}
        </div>
      )}

      {/* Pagination */}
      {!loading && meta.totalPages > 1 && (
        <div className="flex items-center justify-between pt-1">
          <span className="text-[12px] text-slate-500">
            Page {page} of {meta.totalPages} · {meta.total} total
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white ring-1 ring-slate-200 text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={page >= meta.totalPages}
              onClick={() =>
                setPage((p) => Math.min(meta.totalPages, p + 1))
              }
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white ring-1 ring-slate-200 text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Detail modal */}
      <AnimatePresence>
        {openId && <EnquiryModal id={openId} onClose={closeModal} />}
      </AnimatePresence>
    </div>
  );
}
