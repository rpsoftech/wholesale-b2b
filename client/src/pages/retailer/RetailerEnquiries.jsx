import { useEffect, useState, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { cdnImg } from "../../utils/cdnImage";
import {
  FileText,
  ChevronLeft,
  ChevronRight,
  X,
  Package,
  ReceiptText,
  Download,
  Check,
  Gem,
  StickyNote,
  History,
  Scale,
  CircleSlash,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { enquiryApi } from "../../api/enquiry";
import ProductPlaceholder from "../../components/catalogue/ProductPlaceholder";
import {
  PageHeader,
  EmptyState,
  ErrorState,
  Skel,
  BTN,
} from "../../components/portal/PortalUi";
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

// Journey shown at the top of the detail view (derived from the status only).
const JOURNEY = [
  { key: "raised", label: "Raised", statuses: ["PENDING"] },
  { key: "review", label: "In review", statuses: ["IN_REVIEW", "CONTACTED"] },
  { key: "quoted", label: "Quoted", statuses: ["QUOTED", "NEGOTIATING"] },
  { key: "confirmed", label: "Confirmed", statuses: ["CONFIRMED"] },
];
const TERMINAL = ["CLOSED", "CANCELLED", "REJECTED"];

function journeyIndex(status) {
  const i = JOURNEY.findIndex((j) => j.statuses.includes(status));
  return i < 0 ? 0 : i;
}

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

function SectionLabel({ icon: Icon, children }) {
  return (
    <div className="mb-3 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-ink">
      <Icon className="h-3.5 w-3.5 text-gold" />
      {children}
    </div>
  );
}

function Journey({ status }) {
  if (TERMINAL.includes(status)) {
    const m = statusMeta(status);
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-line bg-ivory px-4 py-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-muted-ink ring-1 ring-line">
          <CircleSlash className="h-4 w-4" />
        </span>
        <div className="text-[12.5px] text-muted-ink">
          This enquiry is <span className="font-semibold text-ink">{m.label.toLowerCase()}</span>.
          See the timeline below for details.
        </div>
      </div>
    );
  }
  const at = journeyIndex(status);
  return (
    <ol className="grid grid-cols-4">
      {JOURNEY.map((j, i) => {
        const done = i < at;
        const current = i === at;
        return (
          <li key={j.key} className="relative flex flex-col items-center text-center">
            {i > 0 && (
              <span
                className={`absolute right-1/2 top-[15px] h-[2px] w-full ${
                  i <= at ? "bg-gold" : "bg-line"
                }`}
              />
            )}
            <span
              className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full text-[12px] font-semibold ${
                done
                  ? "bg-gold text-white"
                  : current
                  ? "bg-ink text-gold-bright ring-4 ring-gold-bright/25"
                  : "bg-white text-muted-ink ring-1 ring-line"
              }`}
            >
              {done ? <Check className="h-4 w-4" /> : i + 1}
            </span>
            <span
              className={`mt-2 text-[10.5px] font-medium leading-tight sm:text-[11.5px] ${
                current ? "text-ink" : done ? "text-gold" : "text-muted-ink/70"
              }`}
            >
              {j.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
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

  const pieces = data?.items?.reduce((s, it) => s + (Number(it.quantity) || 0), 0) || 0;
  const gross =
    data?.items?.reduce(
      (s, it) => s + (Number(it.grossWeight) || 0) * (Number(it.quantity) || 0),
      0
    ) || 0;
  // Oldest first (top) → latest at the bottom, so the timeline reads step by step.
  const history = data?.statusHistory ? [...data.statusHistory] : [];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/55 p-0 backdrop-blur-sm sm:items-center sm:p-6"
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.98 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-[760px] flex-col overflow-hidden rounded-t-[28px] bg-ivory shadow-2xl sm:rounded-[28px]"
      >
        {/* Header */}
        <div className="relative overflow-hidden bg-ink px-5 py-5 text-white sm:px-7">
          <div className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full bg-gold/25 blur-3xl" />
          <div className="relative flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-medium uppercase tracking-[0.32em] text-gold-bright">
                Enquiry
              </div>
              <div className="mt-1 truncate marcellus text-[22px] leading-tight sm:text-[26px]">
                {loading ? "Loading…" : data?.enquiryNumber}
              </div>
              {!loading && data && (
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
                  <StatusPill status={data.status} />
                  <span className="text-[12px] text-white/55">
                    Raised {fmtDate(data.createdAt)}
                  </span>
                  {data.closedAt && (
                    <span className="text-[12px] text-white/55">
                      Closed {fmtDate(data.closedAt)}
                    </span>
                  )}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 text-white/70 transition-colors hover:border-gold-bright hover:text-gold-bright"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-7 sm:py-6">
          {loading || !data ? (
            <div className="space-y-5">
              <Skel className="h-16 rounded-2xl" />
              <div className="space-y-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="flex gap-3 rounded-2xl border border-line bg-white p-3">
                    <Skel className="h-16 w-16 shrink-0 rounded-xl" />
                    <div className="flex-1 space-y-2">
                      <Skel className="h-3.5 w-2/3" />
                      <Skel className="h-3 w-1/3" />
                      <Skel className="h-3 w-1/2" />
                    </div>
                    <Skel className="h-8 w-10" />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Journey */}
              <div className="rounded-2xl border border-line bg-white px-3 py-4 sm:px-5">
                <Journey status={data.status} />
              </div>

              {data.retailerNote && (
                <div className="rounded-2xl border border-gold/25 bg-gold-pale/25 p-4">
                  <SectionLabel icon={StickyNote}>Your note</SectionLabel>
                  <p className="-mt-1 text-[13px] leading-relaxed text-ink/80">
                    {data.retailerNote}
                  </p>
                </div>
              )}

              {/* Quotations */}
              {data.quotations?.length > 0 && (
                <div>
                  <SectionLabel icon={ReceiptText}>Quotations</SectionLabel>
                  <div className="space-y-2">
                    {data.quotations.map((q) => (
                      <div
                        key={q.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/35 bg-white px-4 py-3 shadow-[0_12px_28px_-22px_rgba(154,116,49,0.8)]"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold-pale/50 text-gold">
                            <ReceiptText className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <div className="truncate text-[13px] font-semibold text-ink">
                              {q.quotationNumber}
                            </div>
                            <div className="text-[11.5px] text-muted-ink">
                              {q.status}
                              {q.validUntil && ` · valid till ${fmtDate(q.validUntil)}`}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {q.totalAmount != null && (
                            <span className="marcellus text-[17px] text-ink">
                              {q.currency} {q.totalAmount}
                            </span>
                          )}
                          {q.pdfUrl && (
                            <a
                              href={q.pdfUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-ink px-4 text-[12px] font-semibold text-white transition-colors hover:bg-ink-soft"
                            >
                              <Download className="h-4 w-4 text-gold-bright" />
                              PDF
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Items */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <SectionLabel icon={Package}>Items ({data.items.length})</SectionLabel>
                  <div className="mb-3 flex items-center gap-2 text-[11.5px] text-muted-ink">
                    <span className="rounded-full bg-white px-2.5 py-0.5 ring-1 ring-line">
                      {pieces} pc
                    </span>
                    {gross > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 ring-1 ring-line">
                        <Scale className="h-3 w-3 text-gold" />
                        {+gross.toFixed(3)} g gross
                      </span>
                    )}
                  </div>
                </div>
                <div className="space-y-2.5">
                  {data.items.map((it) => (
                    <div
                      key={it.id}
                      className="flex gap-3 rounded-2xl border border-line bg-white p-3"
                    >
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-champagne ring-1 ring-line">
                        {it.imageUrl ? (
                          <img
                            src={cdnImg(it.imageUrl, 160)}
                            alt={it.productName}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <ProductPlaceholder size="thumb" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="line-clamp-2 text-[13px] font-semibold text-ink">
                          {it.productName}
                        </div>
                        <div className="mt-0.5 truncate font-mono text-[10.5px] text-muted-ink/70">
                          {it.variantSku || it.productSku}
                        </div>
                        {spec(it) && (
                          <div className="mt-1 text-[11.5px] text-muted-ink">{spec(it)}</div>
                        )}
                        <div className="mt-1 flex flex-wrap gap-x-3 text-[11px] text-muted-ink">
                          {Number(it.grossWeight) > 0 && (
                            <span>Gross {+Number(it.grossWeight).toFixed(3)} g</span>
                          )}
                          {Number(it.netWeight) > 0 && (
                            <span>Net {+Number(it.netWeight).toFixed(3)} g</span>
                          )}
                        </div>
                        {["CONFIRMED", "CLOSED"].includes(data.status) &&
                          it.reviewable &&
                          it.productSlug && (
                            <Link
                              to={`/catalogue/${it.productSlug}#reviews`}
                              className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-[11px] font-semibold text-gold-bright ring-1 ring-gold-bright/25 transition-colors hover:bg-gold hover:text-white"
                            >
                              <Star className="h-3.5 w-3.5" />
                              Rate &amp; review this piece
                            </Link>
                          )}
                      </div>
                      <div className="flex shrink-0 flex-col items-end justify-center rounded-xl bg-ivory px-3">
                        <div className="text-[10px] uppercase tracking-[0.14em] text-muted-ink/70">
                          Qty
                        </div>
                        <div className="marcellus text-[18px] leading-tight text-ink">
                          {it.quantity}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Timeline */}
              <div>
                <SectionLabel icon={History}>Status timeline</SectionLabel>
                <ol className="rounded-2xl border border-line bg-white px-4 py-4 sm:px-5">
                  {history.map((h, i) => {
                    const m = statusMeta(h.status);
                    const last = i === history.length - 1; // latest step, now at the bottom
                    return (
                      <li key={h.id} className="flex gap-3.5">
                        <div className="flex flex-col items-center">
                          <span
                            className={`mt-1 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full ${
                              last ? "ring-4 ring-gold-pale/70" : ""
                            } ${m.dot}`}
                          />
                          {!last && <span className="my-1 w-px flex-1 bg-line" />}
                        </div>
                        <div className={`min-w-0 ${last ? "" : "pb-5"}`}>
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`text-[13px] font-semibold ${
                                last ? "text-ink" : "text-ink/75"
                              }`}
                            >
                              {m.label}
                            </span>
                            {last && (
                              <span className="rounded-full bg-champagne px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-gold">
                                Latest
                              </span>
                            )}
                          </div>
                          {h.note && (
                            <div className="mt-1 rounded-xl bg-ivory px-3 py-2 text-[12px] leading-relaxed text-muted-ink">
                              {h.note}
                            </div>
                          )}
                          <div className="mt-1 text-[11px] text-muted-ink/70">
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
const ROW_GRID =
  "md:grid md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,0.7fr)_minmax(0,0.9fr)_minmax(0,1fr)_20px] md:gap-4";

export default function RetailerEnquiries() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [list, setList] = useState([]);
  const [meta, setMeta] = useState({ totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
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
      setFailed(false);
    } catch (err) {
      toast.error(err?.message || "Could not load enquiries");
      setFailed(true);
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

  const activeLabel = FILTERS.find((f) => f.value === status)?.label || "All";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Trade desk"
        title="My"
        accent="enquiries"
        desc="Every request you've raised with the trade desk — track its status, items and quotations."
        actions={
          <Link to="/catalogue" className={BTN.ink}>
            <Gem className="h-4 w-4 text-gold-bright" />
            New enquiry
          </Link>
        }
      />

      <section className="overflow-hidden rounded-2xl border border-line bg-white">
        {/* Filter tabs */}
        <div className="border-b border-line">
          <div
            role="tablist"
            aria-label="Filter by status"
            className="flex items-center gap-1 overflow-x-auto overflow-y-hidden px-3 [scrollbar-width:none] sm:px-4 [&::-webkit-scrollbar]:hidden"
          >
            {FILTERS.map((f) => {
              const active = status === f.value;
              return (
                <button
                  key={f.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => pickFilter(f.value)}
                  className={`relative inline-flex h-12 shrink-0 items-center gap-1.5 px-3 text-[12.5px] font-medium transition-colors ${
                    active ? "text-ink" : "text-muted-ink hover:text-gold"
                  }`}
                >
                  {f.value && (
                    <span className={`h-1.5 w-1.5 rounded-full ${statusMeta(f.value).dot}`} />
                  )}
                  {f.label}
                  {active && !loading && !failed && (
                    <span className="inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-ink px-1.5 text-[10.5px] font-bold text-gold-bright">
                      {meta.total}
                    </span>
                  )}
                  {active && (
                    <span className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-gold" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Column heads (desktop) */}
        {!loading && !failed && list.length > 0 && (
          <div
            className={`hidden border-b border-line bg-ivory/60 px-6 py-2.5 text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted-ink ${ROW_GRID}`}
          >
            <span>Enquiry</span>
            <span>Raised on</span>
            <span>Items</span>
            <span>Quotes</span>
            <span>Status</span>
            <span />
          </div>
        )}

        {/* List */}
        {loading ? (
          <ul className="divide-y divide-line">
            {[0, 1, 2, 3, 4].map((i) => (
              <li key={i} className="flex items-center justify-between gap-3 px-5 py-4 sm:px-6">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <Skel className="h-10 w-10 shrink-0 rounded-xl" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <Skel className="h-3.5 w-40 max-w-full" />
                    <Skel className="h-3 w-28" />
                  </div>
                </div>
                <Skel className="h-6 w-20 rounded-full" />
              </li>
            ))}
          </ul>
        ) : failed ? (
          <ErrorState
            title="Couldn't load enquiries"
            desc="The trade desk didn't respond. Check your connection and try again."
            onRetry={load}
          />
        ) : list.length === 0 ? (
          <EmptyState
            icon={FileText}
            title={status ? `No ${activeLabel.toLowerCase()} enquiries` : "No enquiries yet"}
            desc={
              status
                ? "Nothing matches this status right now — try a different filter."
                : "Add designs to your basket from the catalogue and submit them as a bulk enquiry."
            }
            action={
              status ? (
                <button type="button" onClick={() => pickFilter("")} className={BTN.line}>
                  Show all enquiries
                </button>
              ) : (
                <Link to="/catalogue" className={BTN.gold}>
                  Browse catalogue
                  <ChevronRight className="h-4 w-4" />
                </Link>
              )
            }
          />
        ) : (
          <ul className="divide-y divide-line">
            {list.map((e) => (
              <li key={e.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(e.id)}
                  className={`group flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-ivory sm:px-6 ${ROW_GRID} md:items-center`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-champagne text-gold sm:flex">
                      <FileText className="h-4 w-4" strokeWidth={1.7} />
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-[13.5px] font-semibold text-ink group-hover:text-gold">
                        {e.enquiryNumber}
                      </div>
                      {e.retailerNote && (
                        <p className="mt-0.5 line-clamp-1 text-[12px] text-muted-ink">
                          {e.retailerNote}
                        </p>
                      )}
                      <div className="mt-1 flex flex-wrap gap-x-2 text-[11.5px] text-muted-ink/80 md:hidden">
                        <span>
                          {e.itemCount} item{e.itemCount === 1 ? "" : "s"}
                        </span>
                        <span>·</span>
                        <span>{fmtDate(e.createdAt)}</span>
                        {e.quotationCount > 0 && (
                          <>
                            <span>·</span>
                            <span className="font-medium text-gold">
                              {e.quotationCount} quote{e.quotationCount === 1 ? "" : "s"}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <span className="hidden text-[13px] text-muted-ink md:block">
                    {fmtDate(e.createdAt)}
                  </span>
                  <span className="hidden text-[13px] text-ink md:block">
                    {e.itemCount} item{e.itemCount === 1 ? "" : "s"}
                  </span>
                  <span className="hidden md:block">
                    {e.quotationCount > 0 ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-gold-pale/50 px-2.5 py-0.5 text-[11.5px] font-semibold text-gold">
                        <ReceiptText className="h-3 w-3" />
                        {e.quotationCount}
                      </span>
                    ) : (
                      <span className="text-[13px] text-muted-ink/50">—</span>
                    )}
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    <StatusPill status={e.status} />
                    <ChevronRight className="h-4 w-4 text-muted-ink/50 md:hidden" />
                  </span>
                  <ChevronRight className="hidden h-4 w-4 text-muted-ink/50 transition-transform group-hover:translate-x-0.5 group-hover:text-gold md:block" />
                </button>
              </li>
            ))}
          </ul>
        )}

        {/* Pagination */}
        {!loading && !failed && meta.totalPages > 1 && (
          <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3 sm:px-6">
            <span className="text-[12px] text-muted-ink">
              Page <span className="font-semibold text-ink">{page}</span> of {meta.totalPages} ·{" "}
              {meta.total} total
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                aria-label="Previous page"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-muted-ink transition-colors hover:border-gold hover:text-gold disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next page"
                disabled={page >= meta.totalPages}
                onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-muted-ink transition-colors hover:border-gold hover:text-gold disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Detail modal */}
      <AnimatePresence>
        {openId && <EnquiryModal id={openId} onClose={closeModal} />}
      </AnimatePresence>
    </div>
  );
}
