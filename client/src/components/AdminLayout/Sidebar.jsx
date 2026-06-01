import { useState, useEffect, useCallback } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Shield,
  Key,
  Store,
  FolderTree,
  Package2,
  SlidersHorizontal,
  Package,
  MessageSquareText,
  Images,
  IndianRupee,
  Database,
  FileText,
  Wallet,
  BarChart3,
  Settings,
  X,
} from "lucide-react";
import { useSidebar } from "./AdminLayout.jsx";
import { adminRetailerApi } from "../../api/adminRetailer";
import { adminEnquiryApi } from "../../api/adminEnquiry";

// Sidebar live-count refresh interval.
const COUNT_POLL_MS = 60_000;

const NAV = [
  {
    section: "Main",
    items: [
      { to: "/admin/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    ],
  },
  {
    section: "Catalogue",
    items: [
      { to: "/admin/products", icon: Package, label: "Products" },
      { to: "/admin/categories", icon: FolderTree, label: "Categories" },
      { to: "/admin/collections", icon: Package2, label: "Collections" },
      { to: "/admin/masters", icon: SlidersHorizontal, label: "Masters" },
      { to: "/admin/media", icon: Images, label: "Media Gallery" },
    ],
  },
  // {
  //   section: "Pricing & Inventory",
  //   items: [
  //     { to: "/admin/rates", icon: IndianRupee, label: "Live Rates" },
  //     { to: "/admin/erp-sync", icon: Database, label: "ERP Sync" },
  //   ],
  // },
  {
    section: "Sales Pipeline",
    items: [
      {
        to: "/admin/enquiries",
        icon: MessageSquareText,
        label: "Enquiries",
        // badge is injected dynamically — see SidebarContent
      },
      // { to: "/admin/quotations", icon: FileText, label: "Quotations" },
      {
        to: "/admin/retailers",
        icon: Store,
        label: "Retailers",
        // badge is injected dynamically — see SidebarContent
      },
    ],
  },
  {
    section: "Access Control",
    items: [
      { to: "/admin/roles", icon: Shield, label: "Roles" },
      { to: "/admin/permissions", icon: Key, label: "Permissions" },
    ],
  },
  // {
  //   section: "Finance",
  //   items: [{ to: "/admin/accounting", icon: Wallet, label: "Accounting" }],
  // },
  {
    section: "Insights",
    items: [{ to: "/admin/analytics", icon: BarChart3, label: "Analytics" }],
  },
  {
    section: "Configuration",
    items: [{ to: "/admin/settings", icon: Settings, label: "Settings" }],
  },
];

export default function Sidebar() {
  const { mobileOpen, setMobileOpen } = useSidebar();

  return (
    <>
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col py-5 pl-4 pr-3 admin-bg transition-transform duration-300 lg:static lg:translate-x-0 lg:bg-transparent lg:shadow-none ${
          mobileOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        } lg:shrink-0`}
      >
        <SidebarContent onClose={() => setMobileOpen(false)} />
      </aside>
    </>
  );
}

function SidebarContent({ onClose }) {
  // Live counts for sidebar badges.
  const [pendingRetailers, setPendingRetailers] = useState(0);
  const [pendingEnquiries, setPendingEnquiries] = useState(0);

  const fetchCounts = useCallback(async () => {
    try {
      const [retailers, stats] = await Promise.all([
        adminRetailerApi.list({ status: "PENDING", limit: 1 }),
        adminEnquiryApi.stats().catch(() => null),
      ]);
      setPendingRetailers(retailers.data?.total || retailers.total || 0);
      if (stats) setPendingEnquiries(stats.awaitingPricing || 0);
    } catch {
      // best-effort — leave the last known count
    }
  }, []);

  useEffect(() => {
    fetchCounts();
    const id = setInterval(fetchCounts, COUNT_POLL_MS);
    return () => clearInterval(id);
  }, [fetchCounts]);

  const badges = {
    "/admin/retailers": pendingRetailers,
    "/admin/enquiries": pendingEnquiries,
  };

  return (
    <>
      {/* Logo */}
      <div className="flex items-center justify-between pb-5 pl-2 pr-1 relative">
        {/* Gold hairline under logo */}
        <span className="absolute -bottom-0.5 left-2 right-1 h-px bg-gradient-to-r from-amber-400/70 via-amber-300/40 to-transparent" />

        <div className="flex items-center gap-2.5 min-w-0">
          <svg
            width="40"
            height="40"
            viewBox="0 0 120 120"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="shrink-0"
          >
            <defs>
              <linearGradient id="sbGold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fde68a" />
                <stop offset="50%" stopColor="#d4a017" />
                <stop offset="100%" stopColor="#a16207" />
              </linearGradient>
            </defs>
            <path
              d="M28 25 Q60 8, 96 28 Q108 38, 108 60"
              stroke="url(#sbGold)"
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M22 38 Q10 60, 22 86 Q30 100, 50 104"
              stroke="url(#sbGold)"
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M52 36 L52 88"
              stroke="url(#sbGold)"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path
              d="M52 36 Q78 36, 80 52 Q80 64, 64 66 L52 66"
              stroke="url(#sbGold)"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <path
              d="M62 66 Q72 78, 84 92"
              stroke="url(#sbGold)"
              strokeWidth="7"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
          <div className="min-w-0">
            <span className="marcellus text-lg tracking-wide bg-gradient-to-br from-amber-500 via-yellow-600 to-amber-700 bg-clip-text text-transparent leading-none">
              RP GOLD
            </span>
            <div className="text-[9px] uppercase tracking-[0.28em] text-slate-400 mt-0.5">
              Admin Console
            </div>
          </div>
        </div>
        <button
          onClick={onClose}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-white/50 lg:hidden"
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Nav scrollable area */}
      <div className="flex-1 overflow-y-auto no-scrollbar pt-2 space-y-4">
        {NAV.map((group) => (
          <NavSection
            key={group.section}
            {...group}
            badges={badges}
            onClick={onClose}
          />
        ))}
      </div>

      {/* Footer */}
      <div className="mt-3 pt-3 pl-2 pr-2 relative">
        <span className="absolute top-0 left-2 right-2 h-px bg-gradient-to-r from-transparent via-amber-300/50 to-transparent" />
        <div className="flex items-center justify-between text-[10px] text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="h-1 w-1 rounded-full bg-gradient-to-br from-amber-400 to-amber-600" />
            v0.1 · RP Gold Admin
          </span>
          <span className="uppercase tracking-[0.18em]">B2B</span>
        </div>
      </div>
    </>
  );
}

function NavSection({ section, items, onClick, badges }) {
  const location = useLocation();
  const hasActive = items.some((it) => location.pathname.startsWith(it.to));

  return (
    <div>
      <div className="flex items-center gap-2 px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-400">
        <span
          className={`h-1 w-1 rounded-full transition ${
            hasActive
              ? "bg-gradient-to-br from-amber-400 to-amber-600"
              : "bg-amber-300/40"
          }`}
        />
        <span className={hasActive ? "text-amber-700" : ""}>{section}</span>
      </div>

      <div className="space-y-0.5">
        {items.map((it) => (
          <NavItem
            key={it.to}
            {...it}
            badge={badges?.[it.to] ?? it.badge}
            onClick={onClick}
          />
        ))}
      </div>
    </div>
  );
}

function NavItem({ to, icon: Icon, label, badge, onClick }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        `group relative flex items-center justify-between rounded-xl pl-3 pr-2.5 py-2.5 text-sm font-medium transition ${
          isActive
            ? "admin-active text-slate-800"
            : "text-slate-600 hover:bg-white/50 hover:text-slate-800"
        }`
      }
    >
      {({ isActive }) => (
        <>
          {/* Gold left indicator on active item */}
          {isActive && (
            <span className="absolute -left-1 top-1/2 -translate-y-1/2 h-6 w-[3px] rounded-full bg-gradient-to-b from-amber-400 via-amber-500 to-amber-600" />
          )}
          <span className="flex items-center gap-3 min-w-0">
            <Icon
              className={`h-[18px] w-[18px] shrink-0 transition ${
                isActive ? "text-amber-600" : "text-slate-500 group-hover:text-amber-600"
              }`}
              strokeWidth={isActive ? 2 : 1.7}
            />
            <span className="truncate">{label}</span>
          </span>
          {badge ? (
            <span
              className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                isActive ? "bg-amber-500 text-white" : "bg-red-500 text-white"
              }`}
            >
              {typeof badge === "number" && badge > 99 ? "99+" : badge}
            </span>
          ) : null}
        </>
      )}
    </NavLink>
  );
}
