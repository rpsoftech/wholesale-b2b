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
  LayoutTemplate,
  X,
} from "lucide-react";
import { useSidebar } from "./AdminLayout.jsx";
import { RPGoldMark, GoldWordmark } from "../brand/Brand";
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
  {
    section: "Pricing & Inventory",
    items: [
      // { to: "/admin/rates", icon: IndianRupee, label: "Live Rates" },
      { to: "/admin/erp-sync", icon: Database, label: "ERP Sync" },
    ],
  },
  {
    section: "Storefront",
    items: [
      { to: "/admin/home-cms", icon: LayoutTemplate, label: "Home Page" },
      { to: "/admin/about-cms", icon: LayoutTemplate, label: "About Page" },
      { to: "/admin/contact-cms", icon: LayoutTemplate, label: "Contact Page" },
    ],
  },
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
          className="fixed inset-0 z-40 bg-ink/50 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col bg-ink px-4 py-5 text-white transition-transform duration-300 lg:static lg:translate-x-0 lg:shadow-none ${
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
      <div className="relative flex items-center justify-between px-2 pb-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <RPGoldMark size={38} />
          <div className="min-w-0 leading-tight">
            <GoldWordmark size="text-lg" />
            <div className="mt-0.5 text-[9px] uppercase tracking-[0.28em] text-white/40">
              Admin Console
            </div>
          </div>
        </div>
        <button
          onClick={onClose}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white/60 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </button>
        <span className="absolute inset-x-2 -bottom-px h-px bg-gradient-to-r from-gold-bright/50 via-white/10 to-transparent" />
      </div>

      {/* Nav scrollable area */}
      <div className="flex-1 space-y-5 overflow-y-auto pt-5 no-scrollbar">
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
      <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-3">
        <div className="flex items-center gap-2 text-[12px] font-medium text-white/85">
          <span className="h-1.5 w-1.5 rotate-45 bg-gold-bright" />
          RP Gold · Trade desk
        </div>
        <div className="mt-1 text-[10.5px] tracking-wide text-white/40">v0.1 · Wholesale B2B</div>
      </div>
    </>
  );
}

function NavSection({ section, items, onClick, badges }) {
  const location = useLocation();
  const hasActive = items.some((it) => location.pathname.startsWith(it.to));

  return (
    <div>
      <div
        className={`px-3 pb-2 text-[10px] font-medium uppercase tracking-[0.24em] ${
          hasActive ? "text-gold-bright" : "text-white/35"
        }`}
      >
        {section}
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
        `group relative flex items-center justify-between rounded-lg py-2.5 pl-3 pr-2.5 text-[13.5px] font-medium transition-colors ${
          isActive
            ? "bg-white/[0.09] text-white"
            : "text-white/60 hover:bg-white/[0.05] hover:text-white"
        }`
      }
    >
      {({ isActive }) => (
        <>
          {/* Gold left indicator on active item */}
          {isActive && (
            <span className="absolute -left-4 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-gold-bright" />
          )}
          <span className="flex min-w-0 items-center gap-3">
            <Icon
              className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                isActive ? "text-gold-bright" : "text-white/45 group-hover:text-gold-bright"
              }`}
              strokeWidth={isActive ? 2 : 1.7}
            />
            <span className="truncate">{label}</span>
          </span>
          {badge ? (
            <span
              className={`min-w-[20px] rounded-full px-1.5 py-0.5 text-center text-[10px] font-semibold ${
                isActive ? "bg-gold-bright text-ink" : "bg-rose-500 text-white"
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
