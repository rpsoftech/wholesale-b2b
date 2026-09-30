import { Suspense, useEffect, useState, useCallback } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  UserRound,
  LogOut,
  Gem,
  ShoppingBag,
  MessageCircle,
  ArrowUpRight,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import HomeNavbar from "../../components/home/HomeNavbar";
import { RPGoldMark } from "../../components/brand/Brand";
import { Ornament } from "../../components/home/SectionHead";
import { retailerProfileApi } from "../../api/retailerProfile";
import { useRetailerAuth } from "../../context/RetailerAuthContext";
import { useBasket } from "../../context/BasketContext";
import { useSiteSettings } from "../../context/SiteSettingsContext";
import {
  AccountChip,
  ErrorState,
  Skel,
  initialsOf,
} from "../../components/portal/PortalUi";

const NAV = [
  { to: "/portal/dashboard", label: "Dashboard", short: "Home", icon: LayoutDashboard },
  { to: "/catalogue", label: "Browse catalogue", short: "Browse", icon: Gem, external: true },
  { to: "/portal/basket", label: "Basket", short: "Basket", icon: ShoppingBag, showCount: true },
  { to: "/portal/enquiries", label: "My enquiries", short: "Enquiries", icon: FileText },
  { to: "/portal/profile", label: "Profile", short: "Profile", icon: UserRound },
];

/* -------------------------------------------------------------------------- */
/*  Desktop sidebar (ink panel)                                               */
/* -------------------------------------------------------------------------- */
function Sidebar({ retailer, basketCount, onLogout, loggingOut }) {
  const { waLink } = useSiteSettings();
  const wa = waLink(
    `Hello RP Gold trade desk, this is ${retailer.businessName || retailer.name}.`
  );

  return (
    <div className="sticky top-[144px] space-y-4">
      <div className="relative overflow-hidden rounded-[28px] bg-ink text-white">
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gold/20 blur-3xl" />
        {/* Identity */}
        <div className="relative border-b border-white/10 px-5 pb-5 pt-6">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-gold-bright to-gold text-[14px] font-bold text-ink ring-4 ring-gold-bright/15">
              {initialsOf(retailer.businessName || retailer.name)}
            </span>
            <div className="min-w-0">
              <div className="text-[10px] font-medium uppercase tracking-[0.28em] text-gold-bright">
                My account
              </div>
              <div className="mt-1 truncate marcellus text-[17px] leading-tight text-white">
                {retailer.businessName}
              </div>
              <div className="truncate text-[11.5px] text-white/55">{retailer.name}</div>
            </div>
          </div>
          <AccountChip state={retailer.accountState} dark className="mt-4" />
        </div>

        {/* Nav */}
        <nav className="relative space-y-1 p-3" aria-label="Account">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) =>
                `group flex h-11 items-center gap-3 rounded-2xl px-3.5 text-[13.5px] font-medium transition-colors ${
                  isActive && !n.external
                    ? "bg-white/10 text-white shadow-[inset_2px_0_0_0_#c9a35a]"
                    : "text-white/65 hover:bg-white/5 hover:text-white"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <n.icon
                    className={`h-[18px] w-[18px] shrink-0 ${
                      isActive && !n.external ? "text-gold-bright" : "text-white/45 group-hover:text-gold-bright"
                    }`}
                    strokeWidth={1.7}
                  />
                  <span className="flex-1 truncate">{n.label}</span>
                  {n.showCount && basketCount > 0 && (
                    <span className="inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-gold-bright px-1.5 text-[10.5px] font-bold text-ink">
                      {basketCount}
                    </span>
                  )}
                  {n.external && (
                    <ArrowUpRight className="h-3.5 w-3.5 text-white/30 group-hover:text-gold-bright" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="relative border-t border-white/10 p-3">
          <button
            type="button"
            onClick={onLogout}
            disabled={loggingOut}
            className="flex h-11 w-full items-center gap-3 rounded-2xl px-3.5 text-[13.5px] font-medium text-white/55 transition-colors hover:bg-rose-500/10 hover:text-rose-300 disabled:opacity-60"
          >
            {loggingOut ? (
              <Loader2 className="h-[18px] w-[18px] animate-spin" />
            ) : (
              <LogOut className="h-[18px] w-[18px]" strokeWidth={1.7} />
            )}
            Sign out
          </button>
        </div>
      </div>

      {/* Trade desk help */}
      <div className="rounded-2xl border border-line bg-white p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
            <MessageCircle className="h-[18px] w-[18px]" />
          </span>
          <div className="min-w-0">
            <div className="marcellus text-[16px] leading-tight text-ink">Trade desk</div>
            <div className="text-[11.5px] text-muted-ink">Rates, stock &amp; quotes</div>
          </div>
        </div>
        <p className="mt-3 text-[12px] leading-relaxed text-muted-ink">
          Need a design sourced or a quote expedited? Our desk replies on WhatsApp during
          business hours.
        </p>
        <a
          href={wa}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border border-line bg-white text-[12.5px] font-semibold text-ink transition-colors hover:border-emerald-500 hover:text-emerald-700"
        >
          <MessageCircle className="h-4 w-4 text-emerald-600" />
          Chat on WhatsApp
        </a>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Mobile: compact account header + bottom tab bar                           */
/* -------------------------------------------------------------------------- */
function MobileAccountHeader({ retailer, onLogout, loggingOut }) {
  return (
    <div className="relative overflow-hidden bg-ink text-white lg:hidden">
      <div className="pointer-events-none absolute -right-10 -top-16 h-40 w-40 rounded-full bg-gold/20 blur-3xl" />
      <div className="relative mx-auto flex max-w-[1320px] items-center gap-3 px-4 py-3.5 sm:px-6">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-gold-bright to-gold text-[12.5px] font-bold text-ink">
          {initialsOf(retailer.businessName || retailer.name)}
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate marcellus text-[15.5px] leading-tight">
            {retailer.businessName}
          </div>
          <div className="mt-1">
            <AccountChip state={retailer.accountState} dark short />
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          disabled={loggingOut}
          aria-label="Sign out"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 text-white/70 transition-colors hover:border-rose-300/50 hover:text-rose-300 disabled:opacity-60"
        >
          {loggingOut ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <LogOut className="h-4 w-4" />
          )}
        </button>
      </div>
    </div>
  );
}

function MobileTabBar({ basketCount }) {
  return (
    <nav
      aria-label="Account"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_30px_-18px_rgba(27,22,17,0.35)] backdrop-blur lg:hidden"
    >
      <div className="mx-auto grid h-16 max-w-[640px] grid-cols-5">
        {NAV.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            className={({ isActive }) =>
              `relative flex flex-col items-center justify-center gap-1 text-[10.5px] font-medium transition-colors ${
                isActive && !n.external ? "text-gold" : "text-muted-ink hover:text-ink"
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && !n.external && (
                  <span className="absolute inset-x-5 top-0 h-[2px] rounded-full bg-gold" />
                )}
                <span className="relative">
                  <n.icon className="h-5 w-5" strokeWidth={isActive && !n.external ? 2 : 1.6} />
                  {n.showCount && basketCount > 0 && (
                    <span className="absolute -right-2.5 -top-1.5 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-ink px-1 text-[9.5px] font-bold text-gold-bright">
                      {basketCount}
                    </span>
                  )}
                </span>
                {n.short}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

function PortalFooter() {
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto flex max-w-[1320px] flex-col items-center gap-3 px-4 py-6 text-center sm:flex-row sm:justify-between sm:px-6 sm:text-left lg:px-8">
        <div className="flex items-center gap-2.5">
          <RPGoldMark size={24} />
          <span className="text-[12px] text-muted-ink">
            © {new Date().getFullYear()} RP Gold · Wholesale trade portal
          </span>
        </div>
        <div className="flex items-center gap-5 text-[12px] font-medium text-muted-ink">
          <Link to="/catalogue" className="hover:text-gold">Catalogue</Link>
          <Link to="/collections" className="hover:text-gold">Collections</Link>
          <Link to="/contact" className="hover:text-gold">Contact</Link>
        </div>
      </div>
    </footer>
  );
}

/* -------------------------------------------------------------------------- */
/*  Shell                                                                     */
/* -------------------------------------------------------------------------- */
function Shell({ children }) {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-ivory poppins text-ink">
      <HomeNavbar />
      <div className="pt-16 lg:pt-[120px]">{children}</div>
    </div>
  );
}

function ShellSkeleton() {
  return (
    <Shell>
      <div className="h-[68px] bg-ink lg:hidden" />
      <div className="mx-auto w-full max-w-[1320px] px-4 py-6 sm:px-6 lg:grid lg:grid-cols-[272px_minmax(0,1fr)] lg:gap-8 lg:px-8 lg:py-10">
        <div className="hidden lg:block">
          <div className="h-[470px] animate-pulse rounded-[28px] bg-ink/90" />
        </div>
        <div className="space-y-5">
          <Skel className="h-44 rounded-[28px]" />
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Skel key={i} className="h-32 rounded-2xl" />
            ))}
          </div>
          <Skel className="h-64 rounded-2xl" />
        </div>
      </div>
    </Shell>
  );
}

/**
 * Retailer self-service portal — storefront navbar on top, "My account"
 * area below (ink sidebar on desktop, account header + bottom tabs on mobile).
 * Fetches the signed-in retailer's profile once; redirects to /login on 401.
 */
export default function RetailerPortalLayout() {
  const navigate = useNavigate();
  const { logout: clearSession } = useRetailerAuth();
  const { count: basketCount } = useBasket();
  const [retailer, setRetailer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [loggingOut, setLoggingOut] = useState(false);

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
        if (active) {
          setRetailer(data);
          setFailed(false);
        }
      } catch (err) {
        if (err?.status === 401) {
          toast.error("Please sign in to continue");
          navigate("/login", { replace: true });
        } else {
          toast.error(err?.message || "Could not load your account");
          if (active) setFailed(true);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [navigate, attempt]);

  const logout = async () => {
    setLoggingOut(true);
    try {
      await clearSession(); // hits the API + clears retailer context state
      toast.success("Signed out");
      navigate("/login", { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  if (loading) return <ShellSkeleton />;

  if (!retailer) {
    if (!failed) return null;
    return (
      <Shell>
        <div className="mx-auto max-w-lg px-4 py-16">
          <div className="rounded-[28px] border border-line bg-white">
            <ErrorState
              title="We couldn't open your account"
              desc="Your session is fine, but the account service didn't respond. Please try again in a moment."
              onRetry={() => {
                setLoading(true);
                setAttempt((a) => a + 1);
              }}
            />
          </div>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <MobileAccountHeader retailer={retailer} onLogout={logout} loggingOut={loggingOut} />

      <div className="mx-auto w-full max-w-[1320px] px-4 pb-10 pt-6 sm:px-6 lg:grid lg:grid-cols-[272px_minmax(0,1fr)] lg:gap-8 lg:px-8 lg:pb-14 lg:pt-10">
        <aside className="hidden lg:block">
          <Sidebar
            retailer={retailer}
            basketCount={basketCount}
            onLogout={logout}
            loggingOut={loggingOut}
          />
        </aside>

        <main className="min-w-0">
          <Suspense
            fallback={
              <div className="flex h-[50vh] flex-col items-center justify-center gap-4">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-gold" />
                <Ornament />
              </div>
            }
          >
            <Outlet context={{ retailer, refreshRetailer, setRetailer }} />
          </Suspense>
        </main>
      </div>

      <div className="pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">
        <PortalFooter />
      </div>
      <MobileTabBar basketCount={basketCount} />
    </Shell>
  );
}
