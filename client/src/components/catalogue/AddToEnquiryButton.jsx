import { useCallback, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { Plus, MessageCircle, Loader2, Check, Ban } from "lucide-react";
import { toast } from "sonner";
import { useRetailerAuth } from "../../context/RetailerAuthContext";
import { useBasket } from "../../context/BasketContext";
import VariantPickerDialog from "./VariantPickerDialog";

/**
 * Smart enquiry CTA. Three branches:
 *  - Logged-in APPROVED retailer  → single-variant product: added straight to
 *    the basket (qty 1, no popup). Several variants: VariantPickerDialog, since
 *    the retailer has to say which size / purity they want.
 *  - Logged-in NOT-approved       → toast + nudge to KYC
 *  - Guest / not logged in        → falls back to WhatsApp deep link
 *
 * `slug` is the product slug (used to fetch full detail with variants).
 */
export default function AddToEnquiryButton({
  slug,
  product, // optional pre-loaded detail with variants
  quickVariantId, // list cards: id of the product's only variant (firstVariant.id)
  variantCount, // list cards: how many variants the product has
  quantity = 1, // PDP: the chosen quantity from the stepper (list cards default to 1)
  fallbackWhatsappLink,
  outOfStock = false, // ERP-inactive piece — enquiry is blocked, show "Out of stock"
  variant = "primary", // primary | compact | icon
  className = "",
}) {
  // Guard against a bad value — always a whole number, at least 1.
  const qty = Math.max(1, Math.round(Number(quantity) || 1));
  const navigate = useNavigate();
  const { retailer, loading: authLoading } = useRetailerAuth();
  const [open, setOpen] = useState(false);
  const { addItem } = useBasket();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  // The one variant to add directly, or null when the retailer must choose.
  const directVariantId =
    product?.variants?.length === 1
      ? product.variants[0].id
      : !product?.variants && quickVariantId && (variantCount ?? 1) <= 1
        ? quickVariantId
        : null;

  // Stable so the dialog's load effect doesn't re-run on every render.
  const close = useCallback(() => setOpen(false), []);
  const stop = useCallback((e) => e.stopPropagation(), []);

  const handleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (authLoading) return;

    // Guest → WhatsApp fallback (preserves existing public storefront behaviour)
    if (!retailer) {
      if (fallbackWhatsappLink) {
        window.open(fallbackWhatsappLink, "_blank", "noreferrer");
      } else {
        navigate("/login");
      }
      return;
    }

    if (retailer.status !== "APPROVED") {
      toast.error("Your account needs KYC approval to raise enquiries");
      navigate("/kyc-status");
      return;
    }

    if (directVariantId) {
      if (adding) return;
      setAdding(true);
      addItem({ variantId: directVariantId, quantity: qty })
        .then(() => {
          setAdded(true);
          setTimeout(() => setAdded(false), 1800);
        })
        .catch(() => {}) // basket context already showed the error toast
        .finally(() => setAdding(false));
      return;
    }

    setOpen(true);
  };

  const styles = {
    primary:
      "inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-ink px-3 py-2.5 text-[12px] font-medium text-white transition-colors hover:bg-gold [&>svg]:text-gold-bright hover:[&>svg]:text-white",
    compact:
      "inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-[11px] font-medium text-white transition-colors hover:bg-gold",
    icon:
      "inline-flex h-9 w-9 items-center justify-center rounded-full bg-ink text-gold-bright shadow-sm transition-colors hover:bg-gold hover:text-white",
  };

  // Out of stock — a quiet, non-interactive state. No enquiry, no WhatsApp.
  if (outOfStock) {
    const oosStyles = {
      primary:
        "inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-champagne px-3 py-2.5 text-[12px] font-medium text-muted-ink ring-1 ring-line cursor-not-allowed",
      compact:
        "inline-flex items-center gap-1.5 rounded-full bg-champagne px-3 py-1.5 text-[11px] font-medium text-muted-ink ring-1 ring-line cursor-not-allowed",
      icon:
        "inline-flex h-9 w-9 items-center justify-center rounded-full bg-champagne text-muted-ink ring-1 ring-line cursor-not-allowed",
    };
    return (
      <button
        type="button"
        disabled
        aria-label="Out of stock"
        title="Currently out of stock"
        className={`${oosStyles[variant] || oosStyles.primary} ${className}`}
      >
        <Ban className={variant === "icon" ? "h-4 w-4" : "h-3.5 w-3.5"} />
        {variant !== "icon" && <span>Out of stock</span>}
      </button>
    );
  }

  const Icon = adding ? Loader2 : added ? Check : retailer ? Plus : MessageCircle;
  const label = added ? "Added" : retailer ? "Add to enquiry" : "Enquire";

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={adding}
        className={`${styles[variant] || styles.primary} ${added ? "!bg-emerald-600" : ""} disabled:opacity-80 ${className}`}
        aria-label={label}
      >
        <Icon className={`${variant === "icon" ? "h-4 w-4" : "h-3.5 w-3.5"} ${adding ? "animate-spin" : ""}`} />
        {variant !== "icon" && <span>{label}</span>}
      </button>

      {/* Portal to <body>: this button often sits inside a transformed,
          hover-faded, overflow-hidden card, which would otherwise trap the
          "fixed" dialog inside the card and hide it when the pointer leaves.
          The wrapper also keeps dialog clicks from reaching the card's links
          (React events bubble through portals along the component tree). */}
      {createPortal(
        <div onClick={stop} onKeyDown={stop}>
          <AnimatePresence>
            {open && <VariantPickerDialog slug={slug} product={product} initialQuantity={qty} onClose={close} />}
          </AnimatePresence>
        </div>,
        document.body
      )}
    </>
  );
}
