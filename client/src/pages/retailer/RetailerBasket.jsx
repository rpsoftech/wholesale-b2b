import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ShoppingBag,
  Trash2,
  Package,
  Loader2,
  Send,
  MessageCircle,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  Scale,
} from "lucide-react";
import { toast } from "sonner";
import { useBasket } from "../../context/BasketContext";
import { enquiryApi } from "../../api/enquiry";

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

  return (
    <div className="pb-32">
      <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="marcellus text-2xl text-slate-900 sm:text-3xl">
            My Basket
          </h1>
          <p className="mt-1 text-[13px] text-slate-500">
            {count > 0
              ? `${count} item${count === 1 ? "" : "s"} · ${totalQuantity} unit${totalQuantity === 1 ? "" : "s"}`
              : "Start by adding designs from the catalogue."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {count > 0 && (
            <button
              type="button"
              onClick={async () => {
                if (window.confirm("Clear the entire basket?")) {
                  await clear();
                  toast.success("Basket cleared");
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-[12.5px] font-semibold text-slate-600 ring-1 ring-slate-200 hover:text-rose-600"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
          )}
          <Link
            to="/portal/browse"
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-slate-800"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Browse more
          </Link>
        </div>
      </header>

      {items.length === 0 ? (
        <EmptyBasket />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <BasketRow
              key={item.id}
              item={item}
              onRemove={() => removeItem(item.id)}
              onQty={(quantity) => updateItem(item.id, { quantity })}
              onRemark={(remark) => updateItem(item.id, { remark })}
            />
          ))}

          {/* Note */}
          <div className="mt-6 rounded-2xl bg-white p-5 ring-1 ring-slate-200">
            <label className="mb-2 block text-[12px] font-semibold uppercase tracking-wider text-slate-500">
              Note for our team (optional)
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              maxLength={2000}
              placeholder="Special instructions, delivery timeline, preferred metal rate, etc."
              className="w-full resize-none rounded-xl border border-slate-200 px-3 py-2.5 text-[13px] text-slate-700 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-amber-100"
            />
          </div>

          {/* Sticky submit bar (mobile) */}
          <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur sm:hidden">
            <div className="mx-auto flex max-w-[1100px] items-center justify-between gap-3 px-4 py-3">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-slate-400">
                  Total gross wt.
                </div>
                <div className="text-[15px] font-bold text-slate-800">
                  {fmtWt(grossTotal)}
                </div>
              </div>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-600 px-5 py-3 text-[14px] font-semibold text-white shadow-md disabled:opacity-60"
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

          {/* Desktop submit panel */}
          <div className="mt-4 hidden items-center justify-between gap-4 rounded-2xl bg-slate-900 p-5 text-white sm:flex">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-400">
                Total
              </div>
              <div className="text-xl font-bold">
                {count} item{count === 1 ? "" : "s"} · {fmtWt(grossTotal)}
              </div>
              <div className="text-[12px] text-slate-300">
                Prices are quoted offline after our team reviews your enquiry.
              </div>
            </div>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-600 px-6 py-3 text-[14px] font-semibold text-white shadow-lg hover:from-amber-500 hover:to-amber-700 disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Submit Bulk Enquiry
            </button>
          </div>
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

/* -------------------------------------------------------------------------- */
/*  Row                                                                       */
/* -------------------------------------------------------------------------- */
function BasketRow({ item, onRemove, onQty, onRemark }) {
  const [remarkOpen, setRemarkOpen] = useState(Boolean(item.remark));
  const [remark, setRemark] = useState(item.remark || "");
  const spec = [
    item.purityName,
    item.metalColorName,
    item.stoneTypeName,
    item.size && `Size ${item.size}`,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
      <div className="flex gap-3 sm:gap-4">
        <Link
          to={`/portal/browse`}
          className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:h-24 sm:w-24"
        >
          {item.imageUrl ? (
            <img
              src={item.imageUrl}
              alt={item.productName}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-300">
              <Package className="h-6 w-6" />
            </div>
          )}
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="marcellus truncate text-[15px] leading-tight text-slate-900 sm:text-[16px]">
                {item.productName}
              </h3>
              <div className="mt-0.5 truncate text-[11.5px] text-slate-500">
                {item.variantSku || item.productSku}
              </div>
              {spec && (
                <div className="mt-1 truncate text-[11.5px] text-slate-600">
                  {spec}
                </div>
              )}
              {Number(item.grossWeight) > 0 && (
                <div className="mt-1 inline-flex items-center gap-1 text-[11.5px] text-slate-600">
                  <Scale className="h-3 w-3 text-slate-400" />
                  {fmtWt(item.grossWeight)}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={onRemove}
              className="-mr-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
              aria-label="Remove"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-lg ring-1 ring-slate-200">
              <button
                type="button"
                onClick={() => onQty(Math.max(1, item.quantity - 1))}
                className="flex h-8 w-8 items-center justify-center text-slate-600 hover:bg-slate-50"
                aria-label="Decrease"
              >
                −
              </button>
              <span className="min-w-[2.25rem] border-x border-slate-200 px-2 py-1 text-center text-[13px] font-semibold text-slate-800">
                {item.quantity}
              </span>
              <button
                type="button"
                onClick={() => onQty(Math.min(999, item.quantity + 1))}
                className="flex h-8 w-8 items-center justify-center text-slate-600 hover:bg-slate-50"
                aria-label="Increase"
              >
                +
              </button>
            </div>
            <button
              type="button"
              onClick={() => setRemarkOpen((v) => !v)}
              className="text-[11.5px] font-semibold text-amber-700 hover:underline"
            >
              {remarkOpen ? "Hide note" : item.remark ? "Edit note" : "Add note"}
            </button>
            {!item.isAvailable && (
              <span className="rounded-md bg-rose-50 px-2 py-0.5 text-[10.5px] font-semibold text-rose-700 ring-1 ring-rose-100">
                Unavailable
              </span>
            )}
          </div>

          {remarkOpen && (
            <div className="mt-2.5 flex items-start gap-2">
              <textarea
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                onBlur={() => {
                  const trimmed = remark.trim();
                  if ((item.remark || "") !== trimmed) onRemark(trimmed || null);
                }}
                rows={2}
                maxLength={500}
                placeholder="Add a note for this item…"
                className="flex-1 resize-none rounded-lg border border-slate-200 px-2.5 py-1.5 text-[12.5px] text-slate-700 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-amber-100"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function EmptyBasket() {
  return (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
        <ShoppingBag className="h-7 w-7" />
      </div>
      <div className="mt-3 text-[15px] font-semibold text-slate-800">
        Your basket is empty
      </div>
      <div className="mt-1 text-[12.5px] text-slate-500">
        Add designs from the catalogue to raise a bulk enquiry.
      </div>
      <Link
        to="/portal/browse"
        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-600 px-5 py-2.5 text-[13px] font-semibold text-white shadow-sm hover:from-amber-500 hover:to-amber-700"
      >
        Browse catalogue
        <ChevronRight className="h-4 w-4" />
      </Link>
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
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 p-0 sm:items-center sm:p-6"
    >
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 30, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
      >
        <div className="bg-gradient-to-br from-emerald-500 to-emerald-700 px-6 py-7 text-center text-white">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/15 ring-4 ring-white/10">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h2 className="marcellus mt-4 text-xl">Enquiry submitted</h2>
          <div className="mt-1 text-[12.5px] text-emerald-50">
            Reference{" "}
            <span className="font-mono font-semibold">
              {enquiry.enquiryNumber}
            </span>
          </div>
        </div>

        <div className="space-y-3 p-6">
          <p className="text-[13px] text-slate-600">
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
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-[14px] font-semibold text-white shadow-sm hover:bg-emerald-600"
            >
              <MessageCircle className="h-4 w-4" />
              Open WhatsApp
              <ExternalLink className="h-3.5 w-3.5 opacity-80" />
            </a>
          )}

          <Link
            to="/portal/enquiries"
            onClick={onClose}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-[14px] font-semibold text-white hover:bg-slate-800"
          >
            View my enquiries
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-[12.5px] font-semibold text-slate-500 hover:bg-slate-50"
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
    <div className="pb-32">
      <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="h-7 w-40 animate-pulse rounded bg-slate-200/80" />
          <div className="h-3 w-56 animate-pulse rounded bg-slate-100" />
        </div>
        <div className="h-9 w-36 animate-pulse rounded-xl bg-slate-200/70" />
      </header>

      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl bg-white p-4 ring-1 ring-slate-200"
          >
            <div className="flex gap-3 sm:gap-4">
              <div className="h-20 w-20 shrink-0 animate-pulse rounded-xl bg-slate-100 sm:h-24 sm:w-24" />
              <div className="min-w-0 flex-1 space-y-2.5">
                <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200/80" />
                <div className="h-3 w-1/3 animate-pulse rounded bg-slate-100" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100" />
                <div className="mt-1 flex items-center gap-3">
                  <div className="h-8 w-28 animate-pulse rounded-lg bg-slate-100" />
                  <div className="h-3 w-20 animate-pulse rounded bg-amber-100" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
