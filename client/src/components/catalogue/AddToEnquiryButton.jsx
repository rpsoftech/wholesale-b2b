import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { Plus, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { useRetailerAuth } from "../../context/RetailerAuthContext";
import VariantPickerDialog from "./VariantPickerDialog";

/**
 * Smart enquiry CTA. Three branches:
 *  - Logged-in APPROVED retailer  → opens VariantPickerDialog → adds to basket
 *  - Logged-in NOT-approved       → toast + nudge to KYC
 *  - Guest / not logged in        → falls back to WhatsApp deep link
 *
 * `slug` is the product slug (used to fetch full detail with variants).
 */
export default function AddToEnquiryButton({
  slug,
  product, // optional pre-loaded detail with variants
  fallbackWhatsappLink,
  variant = "primary", // primary | compact | icon
  className = "",
}) {
  const navigate = useNavigate();
  const { retailer, loading: authLoading } = useRetailerAuth();
  const [open, setOpen] = useState(false);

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

    setOpen(true);
  };

  const styles = {
    primary:
      "inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-400 to-amber-600 px-3 py-2 text-[12px] font-semibold text-white shadow-sm hover:from-amber-500 hover:to-amber-700",
    compact:
      "inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-3 py-1.5 text-[11px] font-semibold text-white shadow-sm hover:bg-amber-600",
    icon:
      "inline-flex h-9 w-9 items-center justify-center rounded-full bg-amber-500 text-white shadow-sm hover:bg-amber-600",
  };

  const Icon = retailer ? Plus : MessageCircle;
  const label = retailer ? "Add to enquiry" : "Enquire";

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`${styles[variant] || styles.primary} ${className}`}
        aria-label={label}
      >
        <Icon className={variant === "icon" ? "h-4 w-4" : "h-3.5 w-3.5"} />
        {variant !== "icon" && <span>{label}</span>}
      </button>

      <AnimatePresence>
        {open && (
          <VariantPickerDialog
            slug={slug}
            product={product}
            onClose={() => setOpen(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
