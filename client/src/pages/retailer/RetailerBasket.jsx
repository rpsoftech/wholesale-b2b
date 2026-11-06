import { useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { cdnImg } from "../../utils/cdnImage";
import {
  ShoppingBag,
  Trash2,
  Loader2,
  Send,
  MessageCircle,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  Scale,
  Minus,
  Plus,
  StickyNote,
  ShieldCheck,
  Lock,
  Gem,
} from "lucide-react";
import { toast } from "sonner";
import { useBasket } from "../../context/BasketContext";
import { enquiryApi } from "../../api/enquiry";
import ProductPlaceholder from "../../components/catalogue/ProductPlaceholder";
import {
  PageHeader,
  EmptyState,
  Skel,
  BTN,
  GOLD_CORE,
} from "../../components/portal/PortalUi";

function fmtWt(v) {
  const n = Number(v);
  if (!Number.isFinite(n) || n === 0) return "—";
  return `${n.toFixed(2)}g`;
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */
export default function RetailerBasket() {
  const navigate = useNavigate();
  const outlet = useOutletContext();
  const retailer = outlet?.retailer;
  const { items, count, totalQuantity, loading, removeItem, updateItem, clear, refresh } =
    useBasket();

  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState(null);

  const grossTotal = items.reduce(
    (s, it) => s + Number(it.grossWeight || 0) * it.quantity,
    0
  );

  const handleSubmit = async () => {
    if (items.length === 0) {
      toast.error("Your basket is empty");
      return;
    }
    setSubmitting(true);
    try {
      const result = await enquiryApi.create({ note: note.trim() || null });
      setSubmittedResult(result);
      await refresh();
      toast.success(`Enquiry ${result.enquiry.enquiryNumber} submitted`);
    } catch (err) {
      toast.error(err?.message || "Could not submit enquiry");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && items.length === 0) {
    return <BasketSkeleton />;
  }

  const locked = retailer && retailer.accountState && retailer.accountState !== "APPROVED";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Trade basket"
        title="My"
        accent="basket"
        desc={
          count > 0
            ? `${count} design${count === 1 ? "" : "s"} · ${totalQuantity} piece${
                totalQuantity === 1 ? "" : "s"
              } ready to send to the trade desk as one bulk enquiry.`
            : "Collect designs from the catalogue, then send them to the trade desk as one bulk enquiry."
        }
        actions={
          <>
            {count > 0 && (
              <button
                type="button"
                onClick={async () => {
                  if (window.confirm("Clear the entire basket?")) {
                    await clear();
                    toast.success("Basket cleared");
                  }
                }}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-line bg-white px-4 text-[12.5px] font-semibold text-muted-ink transition-colors hover:border-rose-300 hover:text-rose-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
            <Link to="/catalogue" className={BTN.ink}>
              <Gem className="h-4 w-4 text-gold-bright" />
              Browse more
            </Link>
          </>
        }
      />

      {items.length === 0 ? (
        <div className="relative overflow-hidden rounded-[28px] border border-dashed border-gold/40 bg-white">
          <div className="pointer-events-none absolute -left-20 -top-20 h-56 w-56 rounded-full bg-gold-pale/40 blur-3xl" />
          <div className="relative">
            {locked ? (
              <EmptyState
                icon={Lock}
                title="Basket unlocks after approval"
                desc="Once your KYC is approved you can collect designs here and send them as a bulk enquiry."
                action={
                  <Link to="/kyc-status" className={BTN.ink}>
                    View KYC status
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                }
              />
            ) : (
              <EmptyState
                icon={ShoppingBag}
                title="Your basket is empty"
                desc="Add designs from the catalogue — pick purity, size and quantity — and they'll collect here."
                action={
                  <Link to="/catalogue" className={BTN.gold}>
                    Browse catalogue
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                }
              />
            )}
          </div>
        </div>
      ) : (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          {/* Items */}
          <section className="min-w-0 space-y-3">
            <div className="hidden items-center justify-between px-1 text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted-ink sm:flex">
              <span>Design</span>
              <span>Quantity</span>
            </div>
            {items.map((item) => (
              <BasketRow
                key={item.id}
                item={item}
                onRemove={() => removeItem(item.id)}
                onQty={(quantity) => updateItem(item.id, { quantity })}
                onRemark={(remark) => updateItem(item.id, { remark })}
              />
            ))}
          </section>

          {/* Summary */}
          <aside className="xl:sticky xl:top-[144px]">
            <div className="overflow-hidden rounded-[28px] border border-line bg-white shadow-[0_24px_50px_-34px_rgba(27,22,17,0.45)]">
              <div className="relative overflow-hidden bg-ink px-6 py-6 text-white">
                <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-gold/25 blur-3xl" />
                <div className="relative">
                  <div className="text-[11px] font-medium uppercase tracking-[0.32em] text-gold-bright">
                    Enquiry summary
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-3">
                    <SummaryStat label="Designs" value={count} />
                    <SummaryStat label="Pieces" value={totalQuantity} />
                    <SummaryStat label="Gross wt." value={fmtWt(grossTotal)} />
                  </div>
                </div>
              </div>

              <div className="space-y-4 p-5 sm:p-6">
                <label className="block">
                  <span className="mb-2 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-muted-ink">
                    <StickyNote className="h-3.5 w-3.5 text-gold" />
                    Note to the trade desk
                    <span className="normal-case tracking-normal text-muted-ink/60">(optional)</span>
                  </span>
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    rows={4}
                    maxLength={2000}
                    placeholder="Special instructions, delivery timeline, preferred metal rate, etc."
                    className="w-full resize-none rounded-2xl border border-line bg-ivory/60 px-3.5 py-3 text-[13px] text-ink placeholder:text-muted-ink/60 outline-none transition focus:border-gold focus:bg-white focus:ring-2 focus:ring-gold/20"
                  />
                  <span className="mt-1 block text-right text-[10.5px] text-muted-ink/60">
                    {note.length}/2000
                  </span>
                </label>

                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitting}
                  className={`${GOLD_CORE} hidden h-12 w-full text-[14px] lg:inline-flex`}
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  Submit bulk enquiry
                </button>

                <div className="flex items-start gap-2.5 rounded-2xl bg-champagne/60 p-3.5">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <p className="text-[11.5px] leading-relaxed text-muted-ink">
                    No payment now — prices are quoted offline after our team reviews your
                    enquiry at the day's metal rate.
                  </p>
                </div>
              </div>
            </div>
          </aside>

          {/* Sticky submit bar (mobile / tablet) — sits above the tab bar */}
          <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 border-t border-line bg-white/95 backdrop-blur lg:hidden">
            <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-[0.16em] text-muted-ink">
                  {totalQuantity} pc · gross
                </div>
                <div className="marcellus text-[17px] leading-tight text-ink">
                  {fmtWt(grossTotal)}
                </div>
              </div>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className={`${GOLD_CORE} inline-flex h-11 max-w-[240px] flex-1 text-[13.5px]`}
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                Submit enquiry
              </button>
            </div>
          </div>
          {/* Spacer so the fixed bar never covers the last card on mobile */}
          <div className="h-16 lg:hidden" aria-hidden />
        </div>
      )}

      <AnimatePresence>
        {submittedResult && (
          <SuccessDialog
            result={submittedResult}
            onClose={() => {
              setSubmittedResult(null);
              setNote("");
              navigate("/portal/enquiries");
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function SummaryStat({ label, value }) {
  return (
    <div className="min-w-0">
      <div className="truncate marcellus text-[22px] leading-none text-white">{value}</div>
      <div className="mt-1.5 text-[10px] uppercase tracking-[0.16em] text-white/50">{label}</div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Row                                                                       */
/* -------------------------------------------------------------------------- */
function BasketRow({ item, onRemove, onQty, onRemark }) {
  const [remarkOpen, setRemarkOpen] = useState(Boolean(item.remark));
  const [remark, setRemark] = useState(item.remark || "");
  const chips = [item.metalColorName, item.stoneTypeName, item.size && `Size ${item.size}`].filter(
    Boolean
  );
  const lineWt = Number(item.grossWeight || 0) * item.quantity;
  const href =
    item.productSlug || item.productSku
      ? `/catalogue/${item.productSlug || item.productSku}`
      : "/catalogue";

  return (
    <article className="rounded-2xl border border-line bg-white p-3.5 transition-colors hover:border-gold/40 sm:p-4">
      <div className="flex gap-3.5 sm:gap-5">
        <Link
          to={href}
          aria-label={`View ${item.productName || "product"}`}
          className="relative h-[84px] w-[84px] shrink-0 overflow-hidden rounded-xl bg-champagne ring-1 ring-line sm:h-28 sm:w-28"
        >
          {item.imageUrl ? (
            <img
              src={cdnImg(item.imageUrl, 240)}
              alt={item.productName}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ) : (
            <ProductPlaceholder size="thumb" />
          )}
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <Link to={href} className="block">
                <h3 className="marcellus line-clamp-2 text-[15px] leading-snug text-ink hover:text-gold sm:text-[17px]">
                  {item.productName}
                </h3>
              </Link>
              <div className="mt-1 inline-flex max-w-full items-center rounded-md bg-ivory px-1.5 py-0.5 font-mono text-[10.5px] tracking-wide text-muted-ink ring-1 ring-line">
                <span className="truncate">{item.variantSku || item.productSku}</span>
              </div>
            </div>

            <div className="flex shrink-0 items-start gap-3">
              {/* Desktop stepper */}
              <div className="hidden sm:block">
                <QtyStepper value={item.quantity} onChange={onQty} />
              </div>
              <button
                type="button"
                onClick={onRemove}
                className="-mr-1 -mt-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted-ink/60 transition-colors hover:bg-rose-50 hover:text-rose-600"
                aria-label="Remove"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            {item.purityName && (
              <span className="rounded-full bg-gold-pale/60 px-2.5 py-0.5 text-[11px] font-semibold text-gold">
                {item.purityName}
              </span>
            )}
            {Number(item.grossWeight) > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-champagne px-2.5 py-0.5 text-[11px] font-medium text-ink/80">
                <Scale className="h-3 w-3 text-gold" />
                {fmtWt(item.grossWeight)}
                <span className="text-muted-ink/70">/pc</span>
              </span>
            )}
            {chips.map((c) => (
              <span
                key={c}
                className="rounded-full border border-line px-2.5 py-0.5 text-[11px] text-muted-ink"
              >
                {c}
              </span>
            ))}
            {!item.isAvailable && (
              <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 ring-1 ring-rose-200">
                Unavailable
              </span>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <div className="sm:hidden">
              <QtyStepper value={item.quantity} onChange={onQty} />
            </div>
            <button
              type="button"
              onClick={() => setRemarkOpen((v) => !v)}
              className="inline-flex h-9 items-center gap-1.5 rounded-full px-1 text-[12px] font-semibold text-gold hover:text-ink"
            >
              <StickyNote className="h-3.5 w-3.5" />
              {remarkOpen ? "Hide remark" : item.remark ? "Edit remark" : "Add remark"}
            </button>
            {lineWt > 0 && (
              <span className="text-[11.5px] text-muted-ink">
                Line wt. <span className="font-semibold text-ink">{fmtWt(lineWt)}</span>
              </span>
            )}
          </div>

          {remarkOpen && (
            <textarea
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              onBlur={() => {
                const trimmed = remark.trim();
                if ((item.remark || "") !== trimmed) onRemark(trimmed || null);
              }}
              rows={2}
              maxLength={500}
              placeholder="Add a remark for this item — size variation, finish, stamping…"
              className="mt-2 w-full resize-none rounded-xl border border-line bg-ivory/60 px-3 py-2 text-[12.5px] text-ink placeholder:text-muted-ink/60 outline-none transition focus:border-gold focus:bg-white focus:ring-2 focus:ring-gold/20"
            />
          )}
        </div>
      </div>
    </article>
  );
}

function QtyStepper({ value, onChange }) {
  return (
    <div className="inline-flex h-10 items-center rounded-full border border-line bg-white">
      <button
        type="button"
        onClick={() => onChange(Math.max(1, value - 1))}
        disabled={value <= 1}
        className="flex h-10 w-10 items-center justify-center rounded-full text-muted-ink transition-colors hover:bg-ivory hover:text-ink disabled:opacity-35"
        aria-label="Decrease"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="min-w-[2.5rem] text-center text-[14px] font-semibold tabular-nums text-ink">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(999, value + 1))}
        className="flex h-10 w-10 items-center justify-center rounded-full text-muted-ink transition-colors hover:bg-ivory hover:text-ink"
        aria-label="Increase"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Success dialog with WhatsApp CTA                                          */
/* -------------------------------------------------------------------------- */
function SuccessDialog({ result, onClose }) {
  const { enquiry, waLink, waConfigured } = result;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/60 p-0 backdrop-blur-sm sm:items-center sm:p-6"
    >
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 30, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:rounded-[28px]"
      >
        <div className="relative overflow-hidden bg-ink px-6 py-8 text-center text-white">
          <div className="pointer-events-none absolute left-1/2 top-0 h-48 w-48 -translate-x-1/2 -translate-y-1/3 rounded-full bg-gold/30 blur-3xl" />
          <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-300 ring-4 ring-emerald-400/15">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h2 className="relative marcellus mt-4 text-[24px]">Enquiry submitted</h2>
          <div className="relative mt-1.5 text-[12.5px] text-white/60">
            Reference{" "}
            <span className="rounded-md bg-white/10 px-2 py-0.5 font-mono font-semibold text-gold-bright">
              {enquiry.enquiryNumber}
            </span>
          </div>
        </div>

        <div className="space-y-3 p-6">
          <p className="text-[13.5px] leading-relaxed text-muted-ink">
            Our trade desk will review your basket and revert with a quote.
            {waConfigured
              ? " You can also notify us on WhatsApp right now."
              : " (WhatsApp shortcut is not configured yet — admin will set it up.)"}
          </p>

          {waConfigured && waLink && (
            <a
              href={waLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-emerald-500 px-4 text-[14px] font-semibold text-white shadow-sm hover:bg-emerald-600"
            >
              <MessageCircle className="h-4 w-4" />
              Open WhatsApp
              <ExternalLink className="h-3.5 w-3.5 opacity-80" />
            </a>
          )}

          <Link
            to="/portal/enquiries"
            onClick={onClose}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ink px-4 text-[14px] font-semibold text-white transition-colors hover:bg-ink-soft"
          >
            View my enquiries
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full px-4 text-[12.5px] font-semibold text-muted-ink hover:bg-ivory hover:text-ink"
          >
            Close
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function BasketSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2.5">
        <Skel className="h-3 w-28" />
        <Skel className="h-8 w-48" />
        <Skel className="h-3.5 w-72 max-w-full" />
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-line bg-white p-4">
              <div className="flex gap-4">
                <Skel className="h-[84px] w-[84px] shrink-0 rounded-xl sm:h-28 sm:w-28" />
                <div className="min-w-0 flex-1 space-y-2.5">
                  <Skel className="h-4 w-2/3" />
                  <Skel className="h-3 w-1/3" />
                  <div className="flex gap-2">
                    <Skel className="h-5 w-14 rounded-full" />
                    <Skel className="h-5 w-20 rounded-full" />
                  </div>
                  <Skel className="h-10 w-32 rounded-full" />
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="overflow-hidden rounded-[28px] border border-line bg-white">
          <div className="h-32 animate-pulse bg-ink/90" />
          <div className="space-y-3 p-6">
            <Skel className="h-24 rounded-2xl" />
            <Skel className="h-12 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
