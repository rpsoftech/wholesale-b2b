import { Link, useNavigate } from "react-router-dom";
import { LogOut, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { RPGoldMark, GoldWordmark } from "../../components/brand/Brand";
import { useRetailerAuth } from "../../context/RetailerAuthContext";

/**
 * Focused onboarding layout for retailer KYC screens — branded header,
 * pale gradient backdrop, centred content. No storefront navigation.
 */
export default function RetailerShell({ children, retailer }) {
  const navigate = useNavigate();
  const { logout: clearSession } = useRetailerAuth();

  const logout = async () => {
    await clearSession(); // hits the API + clears retailer context state
    toast.success("Signed out");
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#fdfaf3] via-[#fbf6ea] to-[#f6eedb]">
      <header className="border-b border-amber-200/60 bg-white/70 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <RPGoldMark size={34} />
            <GoldWordmark size="text-base sm:text-lg" />
          </Link>
          {retailer && (
            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <div className="text-[12px] font-semibold text-slate-800 leading-tight">
                  {retailer.businessName}
                </div>
                <div className="text-[10.5px] text-slate-500 truncate max-w-[180px]">
                  {retailer.email}
                </div>
              </div>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white ring-1 ring-slate-200 px-2.5 py-1.5 text-[11.5px] font-semibold text-slate-600 hover:ring-amber-300 hover:text-amber-700 transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
        {children}
      </main>
    </div>
  );
}

/** Full-screen spinner for the initial session/status fetch. */
export function RetailerLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#fdfaf3]">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="h-7 w-7 animate-spin text-amber-600" />
        <span className="text-[12px] font-medium text-slate-500">Loading…</span>
      </div>
    </div>
  );
}
