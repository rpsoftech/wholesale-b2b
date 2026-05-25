import { useEffect, useState, useCallback } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  UserRound,
  LogOut,
  Package,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";
import { RPGoldMark, GoldWordmark } from "../../components/brand/Brand";
import { retailerProfileApi } from "../../api/retailerProfile";
import { useRetailerAuth } from "../../context/RetailerAuthContext";
import { useBasket } from "../../context/BasketContext";
import { RetailerLoader } from "./RetailerShell";

const NAV = [
  { to: "/portal/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/catalogue", label: "Browse", icon: Package },
  { to: "/portal/basket", label: "Basket", icon: ShoppingBag, showCount: true },
  { to: "/portal/enquiries", label: "My Enquiries", icon: FileText },
  { to: "/portal/profile", label: "Profile", icon: UserRound },
];

function initialsOf(name = "") {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || "")
      .join("") || "RP"
  );
}

/**
 * Retailer self-service portal shell — light top nav, no sidebar.
 * Fetches the signed-in retailer's profile once; redirects to /login on 401.
 */
export default function RetailerPortalLayout() {
  const navigate = useNavigate();
  const { logout: clearSession } = useRetailerAuth();
  const { count: basketCount } = useBasket();
  const [retailer, setRetailer] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshRetailer = useCallback(async () => {
    const data = await retailerProfileApi.getProfile();
    setRetailer(data);
    return data;
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await retailerProfileApi.getProfile();
        if (active) setRetailer(data);
      } catch (err) {
        if (err?.status === 401) {
          toast.error("Please sign in to continue");
          navigate("/login", { replace: true });
        } else {
          toast.error(err?.message || "Could not load your account");
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [navigate]);

  const logout = async () => {
    await clearSession(); // hits the API + clears retailer context state
    toast.success("Signed out");
    navigate("/login", { replace: true });
  };

  if (loading) return <RetailerLoader />;
  if (!retailer) return null;

  const linkClass = ({ isActive }) =>
    `inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-[13px] font-medium transition-colors whitespace-nowrap ${
      isActive
        ? "bg-amber-50 text-amber-800 ring-1 ring-amber-200"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    }`;

  return (
    <div className="min-h-screen bg-[#faf8f2]">
      {/* Top nav */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto w-full max-w-[1100px] px-4 sm:px-6">
          <div className="flex h-16 items-center justify-between gap-3">
            {/* Brand */}
            <Link
              to="/portal/dashboard"
              className="flex items-center gap-2.5 shrink-0"
            >
              <RPGoldMark size={32} />
              <span className="hidden sm:block">
                <GoldWordmark size="text-base" />
              </span>
            </Link>

            {/* Desktop nav */}
            <nav className="hidden items-center gap-1 md:flex">
              {NAV.map((n) => (
                <NavLink key={n.to} to={n.to} className={linkClass}>
                  <n.icon className="h-4 w-4" />
                  {n.label}
                  {n.showCount && basketCount > 0 && (
                    <span className="ml-1 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-amber-500 px-1.5 text-[10px] font-bold text-white">
                      {basketCount}
                    </span>
                  )}
                </NavLink>
              ))}
            </nav>

            {/* Profile + logout */}
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="hidden text-right sm:block">
                <div className="text-[12.5px] font-semibold leading-tight text-slate-800">
                  {retailer.businessName}
                </div>
                <div className="max-w-[170px] truncate text-[11px] text-slate-500">
                  {retailer.name}
                </div>
              </div>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 text-[12px] font-bold text-slate-900">
                {initialsOf(retailer.name)}
              </span>
              <button
                type="button"
                onClick={logout}
                aria-label="Sign out"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 ring-1 ring-slate-200 transition-colors hover:bg-slate-50 hover:text-rose-600"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Mobile nav */}
          <nav className="-mx-1 flex items-center gap-1 overflow-x-auto pb-2.5 md:hidden">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} className={linkClass}>
                <n.icon className="h-4 w-4" />
                {n.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1100px] px-4 py-7 sm:px-6 sm:py-9">
        <Outlet context={{ retailer, refreshRetailer, setRetailer }} />
      </main>
    </div>
  );
}
