import { Link, useNavigate } from "react-router-dom";
import { LogOut, MessageCircle, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { RPGoldMark, GoldWordmark } from "../../components/brand/Brand";
import { useRetailerAuth } from "../../context/RetailerAuthContext";
import { useSiteSettings } from "../../context/SiteSettingsContext";

/**
 * Focused onboarding layout for retailer KYC screens — slim branded header,
 * ivory canvas, wide content area and a slim footer. No storefront navigation.
 */
export default function RetailerShell({ children, retailer }) {
  const navigate = useNavigate();
  const { logout: clearSession } = useRetailerAuth();
  const { waLink } = useSiteSettings();

  const logout = async () => {
    await clearSession(); // hits the API + clears retailer context state
    toast.success("Signed out");
    navigate("/login", { replace: true });
  };

  const helpHref = waLink(
    retailer?.businessName
      ? `Hello RP Gold, I need help with the KYC onboarding for ${retailer.businessName}.`
      : "Hello RP Gold, I need help with my retailer KYC onboarding."
  );

  return (
    <div className="flex min-h-screen flex-col bg-ivory">
      <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-3 px-4 sm:px-6">
          <Link to="/" className="flex min-w-0 items-center gap-2.5" aria-label="RP Gold home">
            <RPGoldMark size={34} />
            <GoldWordmark size="text-base sm:text-lg" />
          </Link>

          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <a
              href={helpHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-[12px] font-semibold text-ink transition-colors hover:bg-emerald-50 hover:text-emerald-700"
            >
              <MessageCircle className="h-4 w-4 text-emerald-600" />
              <span className="hidden sm:inline">Need help?</span>
              <span className="sr-only sm:hidden">Need help on WhatsApp</span>
            </a>

            {retailer && (
              <>
                <span className="hidden h-7 w-px bg-line sm:block" aria-hidden />
                <div className="hidden min-w-0 text-right md:block">
                  <div className="max-w-[220px] truncate text-[12.5px] font-semibold leading-tight text-ink">
                    {retailer.businessName}
                  </div>
                  <div className="max-w-[220px] truncate text-[10.5px] text-muted-ink">
                    {retailer.email}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-line bg-white px-3.5 text-[12px] font-semibold text-ink transition-colors hover:border-gold hover:text-gold"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sign out</span>
                  <span className="sr-only sm:hidden">Sign out</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 sm:px-6 sm:py-10">
        {children}
      </main>

      <footer className="border-t border-line bg-white/60">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-2 px-4 py-4 text-[11.5px] text-muted-ink sm:flex-row sm:px-6">
          <span>© {new Date().getFullYear()} RP Gold · Bullion · Jewellery · Wholesale</span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            Secure retailer onboarding
          </span>
        </div>
      </footer>
    </div>
  );
}

/** Full-screen branded loader for the initial session/status fetch. */
export function RetailerLoader({ label = "Loading your account…" }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ivory px-4">
      <div className="flex flex-col items-center gap-4">
        <div className="relative flex h-20 w-20 items-center justify-center">
          <span className="absolute inset-0 rounded-full border-2 border-line" />
          <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-gold" />
          <RPGoldMark size={40} />
        </div>
        <div className="text-center">
          <GoldWordmark size="text-sm" />
          <div className="mt-1 text-[12px] font-medium text-muted-ink">{label}</div>
        </div>
      </div>
    </div>
  );
}
