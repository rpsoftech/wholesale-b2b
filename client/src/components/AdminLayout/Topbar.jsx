import { useState, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  LogOut,
  Search,
  Menu,
  Bell,
  BellOff,
  MessageSquare,
  Settings,
  ChevronDown,
  User,
  HelpCircle,
  TrendingUp,
  Command,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { useAuth } from "../../context/AuthContext";
import { useSidebar } from "./AdminLayout.jsx";
import { adminNotificationApi } from "../../api/adminNotification";

// How often the bell re-checks for new notifications.
const NOTIF_POLL_MS = 60_000;

const MESSAGES_PREVIEW = [
  {
    id: 1,
    name: "Erik Gunsel",
    text: "Can you take a look at the new pricing tier?",
    time: "2m",
    color: "bg-orange-200",
    unread: true,
  },
  {
    id: 2,
    name: "Mark Wahlberg",
    text: "Shared the Q2 quotation draft.",
    time: "1h",
    color: "bg-blue-200",
    unread: true,
  },
  {
    id: 3,
    name: "Emily Smith",
    text: "Thanks for the approval ✓",
    time: "Yesterday",
    color: "bg-amber-200",
    unread: false,
  },
];

const PAGE_TITLES = {
  "/admin/dashboard": { title: "Dashboard", crumb: "Overview" },
  "/admin/products": { title: "Products", crumb: "Catalogue" },
  "/admin/categories": { title: "Categories", crumb: "Catalogue" },
  "/admin/collections": { title: "Collections", crumb: "Catalogue" },
  "/admin/masters": { title: "Masters", crumb: "Catalogue" },
  "/admin/media": { title: "Media Gallery", crumb: "Catalogue" },
  "/admin/rates": { title: "Live Rates", crumb: "Pricing & Inventory" },
  "/admin/erp-sync": { title: "ERP Sync", crumb: "Pricing & Inventory" },
  "/admin/enquiries": { title: "Enquiries", crumb: "Sales Pipeline" },
  "/admin/quotations": { title: "Quotations", crumb: "Sales Pipeline" },
  "/admin/retailers": { title: "Retailers", crumb: "Sales Pipeline" },
  "/admin/roles": { title: "Roles", crumb: "Access Control" },
  "/admin/permissions": { title: "Permissions", crumb: "Access Control" },
  "/admin/accounting": { title: "Accounting", crumb: "Finance" },
  "/admin/analytics": { title: "Analytics", crumb: "Insights" },
};

function getInitials(name = "") {
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function formatRole(role) {
  if (!role) return "Admin";
  return role
    .toLowerCase()
    .split(/[_\s]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function getPageInfo(pathname) {
  const match = Object.keys(PAGE_TITLES).find((k) => pathname.startsWith(k));
  return match ? PAGE_TITLES[match] : { title: "Admin", crumb: "RP Gold" };
}

function timeAgo(value) {
  if (!value) return "";
  const mins = Math.floor((Date.now() - new Date(value).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

export default function Topbar() {
  const { admin, logout } = useAuth();
  const { setMobileOpen } = useSidebar();
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const pageInfo = getPageInfo(location.pathname);

  // ── Notifications ──────────────────────────────────────────────
  const [notif, setNotif] = useState({ unread: 0, items: [], loaded: false });
  const [notifOpen, setNotifOpen] = useState(false);

  const fetchNotif = useCallback(async () => {
    try {
      const res = await adminNotificationApi.summary();
      setNotif({ ...res.data, loaded: true });
    } catch {
      setNotif((n) => ({ ...n, loaded: true }));
    }
  }, []);

  useEffect(() => {
    fetchNotif();
    const id = setInterval(fetchNotif, NOTIF_POLL_MS);
    return () => clearInterval(id);
  }, [fetchNotif]);

  const handleNotifClick = async (n) => {
    setNotifOpen(false);
    if (n.status === "UNREAD") {
      try {
        await adminNotificationApi.read(n.id);
      } catch {
        // non-fatal — still navigate
      }
      fetchNotif();
    }
    if (n.url) navigate(n.url);
  };

  const markAllNotif = async () => {
    try {
      await adminNotificationApi.readAll();
      fetchNotif();
    } catch (err) {
      toast.error(err.message || "Could not mark all read");
    }
  };

  const onLogout = async () => {
    setBusy(true);
    await logout();
    setBusy(false);
    toast.success("Logged out");
    navigate("/rpgold/admin/login", { replace: true });
  };

  const initials = getInitials(admin?.name) || "AD";
  const unreadNotif = notif.unread;
  const unreadMsg = MESSAGES_PREVIEW.filter((m) => m.unread).length;
  const roleLabel = formatRole(admin?.role?.name);
  const currentTime = new Date().toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <header className="flex items-center gap-2 sm:gap-3 px-4 sm:px-6 pt-4 sm:pt-5 pb-3">
      {/* Hamburger (mobile) */}
      <button
        onClick={() => setMobileOpen(true)}
        className="admin-glass flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-700 lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Page title block */}
      <div className="hidden sm:flex flex-col min-w-0 shrink-0">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-400">
          <span className="h-1 w-1 rounded-full bg-gradient-to-br from-amber-400 to-amber-600" />
          {pageInfo.crumb}
        </div>
        <h1 className="marcellus text-xl lg:text-2xl text-slate-800 leading-none mt-1 truncate">
          {pageInfo.title}
        </h1>
      </div>

      <span className="hidden lg:block h-8 w-px bg-gradient-to-b from-transparent via-amber-300/40 to-transparent mx-1" />

      {/* Search — fills the middle */}
      <div className="relative flex-1 min-w-0">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search retailers, SKUs, enquiries…"
          className="admin-glass w-full rounded-xl h-10 pl-10 pr-12 text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-100 transition"
        />
        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 hidden md:inline-flex items-center gap-0.5 rounded-md bg-white/60 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 ring-1 ring-white/80">
          <Command className="h-2.5 w-2.5" />K
        </span>
      </div>

      {/* Live rate ticker — sits with the right-side cluster */}
      <div className="hidden xl:flex admin-glass items-center gap-2 rounded-xl px-3 h-10 shrink-0">
        <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500 relative">
          <span className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-75" />
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
          22K
        </span>
        <span className="marcellus text-sm text-slate-800">
          ₹7,185
          <span className="text-[10px] text-slate-400 ml-0.5">/g</span>
        </span>
        <span className="inline-flex items-center gap-0.5 rounded-md bg-emerald-100 text-emerald-700 px-1 py-0.5 text-[9px] font-semibold">
          <TrendingUp className="h-2 w-2" />
          0.42%
        </span>
      </div>

      <span className="hidden lg:block h-8 w-px bg-gradient-to-b from-transparent via-amber-300/40 to-transparent mx-0.5" />

      {/* Messages */}
      <Popover>
        <PopoverTrigger asChild>
          <button
            className="admin-glass relative hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-700 hover:bg-white/80 transition"
            aria-label="Messages"
          >
            <MessageSquare className="h-[18px] w-[18px]" strokeWidth={1.7} />
            {unreadMsg > 0 && (
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-blue-500 ring-2 ring-white/80" />
            )}
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="end"
          sideOffset={8}
          className="w-80 p-0 admin-card rounded-2xl border-0"
        >
          <DropdownHeader title="Messages" badge={unreadMsg} />
          <div className="max-h-80 overflow-y-auto">
            {MESSAGES_PREVIEW.map((m) => (
              <button
                key={m.id}
                className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-white/50 transition border-b border-white/40 last:border-b-0"
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-slate-700 ${m.color}`}
                >
                  {getInitials(m.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-800 truncate">
                      {m.name}
                    </span>
                    <span className="text-[11px] text-slate-400 shrink-0">
                      {m.time}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 line-clamp-1">
                    {m.text}
                  </p>
                </div>
                {m.unread && (
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-500" />
                )}
              </button>
            ))}
          </div>
          <DropdownFooter label="See all messages" />
        </PopoverContent>
      </Popover>

      {/* Notifications */}
      <Popover open={notifOpen} onOpenChange={setNotifOpen}>
        <PopoverTrigger asChild>
          <button
            className="admin-glass relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-700 hover:bg-white/80 transition"
            aria-label="Notifications"
          >
            <Bell className="h-[18px] w-[18px]" strokeWidth={1.7} />
            {unreadNotif > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white ring-2 ring-white/80">
                {unreadNotif > 9 ? "9+" : unreadNotif}
              </span>
            )}
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="end"
          sideOffset={8}
          className="w-80 p-0 admin-card rounded-2xl border-0"
        >
          <DropdownHeader
            title="Notifications"
            badge={unreadNotif}
            onMarkAll={unreadNotif > 0 ? markAllNotif : null}
          />
          <div className="max-h-96 overflow-y-auto">
            {!notif.loaded ? (
              <div className="flex items-center justify-center gap-2 py-10 text-slate-400">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-xs">Loading…</span>
              </div>
            ) : notif.items.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-10 text-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/60 text-slate-400">
                  <BellOff className="h-5 w-5" />
                </div>
                <span className="text-xs text-slate-500">
                  You're all caught up
                </span>
              </div>
            ) : (
              notif.items.map((n) => (
                <button
                  key={n.id}
                  onClick={() => handleNotifClick(n)}
                  className={`flex w-full items-start gap-3 px-4 py-3 text-left transition border-b border-white/40 last:border-b-0 ${
                    n.status === "UNREAD"
                      ? "bg-amber-50/40 hover:bg-amber-50/70"
                      : "hover:bg-white/50"
                  }`}
                >
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                      n.status === "UNREAD" ? "bg-red-500" : "bg-slate-300"
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-sm truncate ${
                          n.status === "UNREAD"
                            ? "font-semibold text-slate-800"
                            : "font-medium text-slate-600"
                        }`}
                      >
                        {n.title}
                      </span>
                      <span className="text-[11px] text-slate-400 shrink-0">
                        {timeAgo(n.createdAt)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 line-clamp-2">
                      {n.message}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </PopoverContent>
      </Popover>

      {/* Profile */}
      <Popover>
        <PopoverTrigger asChild>
          <button className="admin-glass flex h-10 shrink-0 items-center gap-2 rounded-xl pl-1 pr-1.5 sm:pr-2.5 hover:bg-white/80 transition">
            <div className="relative shrink-0">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 text-[11px] font-semibold text-white ring-1 ring-white/60">
                {initials}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
            </div>
            <div className="hidden md:flex flex-col text-left leading-tight">
              <span className="text-[13px] font-semibold text-slate-800 truncate max-w-[130px]">
                {admin?.name || "Admin"}
              </span>
              <span className="mt-0.5 inline-flex items-center gap-1 self-start rounded-md bg-gradient-to-r from-amber-100/80 to-amber-50 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-amber-700 ring-1 ring-amber-200/70">
                <span className="h-1 w-1 rounded-full bg-amber-500" />
                {roleLabel}
              </span>
            </div>
            <ChevronDown className="hidden md:block h-3.5 w-3.5 text-slate-400" />
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="end"
          sideOffset={8}
          className="w-72 p-0 admin-card rounded-2xl border-0 overflow-hidden"
        >
          <div className="relative px-4 pt-4 pb-3 border-b border-white/40">
            <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/70 to-transparent" />
            <div className="absolute -top-10 -right-10 h-28 w-28 rounded-full bg-amber-200/30 blur-2xl pointer-events-none" />

            <div className="relative flex items-center gap-3">
              <div className="relative shrink-0">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-400 to-blue-600 text-sm font-semibold text-white ring-1 ring-white/60 shadow-sm">
                  {initials}
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-semibold text-slate-800 truncate">
                    {admin?.name || "Admin"}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 truncate">
                  {admin?.email}
                </div>
                <div className="mt-1.5 flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-md bg-gradient-to-r from-amber-100 to-amber-50 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-amber-700 ring-1 ring-amber-200/70">
                    <span className="h-1 w-1 rounded-full bg-amber-500" />
                    {roleLabel}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-emerald-700 ring-1 ring-emerald-200/70">
                    <span className="h-1 w-1 rounded-full bg-emerald-500" />
                    Online
                  </span>
                </div>
              </div>
            </div>

            <div className="relative mt-3 grid grid-cols-2 gap-2 text-[10px] text-slate-500">
              <div className="rounded-lg bg-white/50 px-2 py-1.5 ring-1 ring-white/60">
                <div className="uppercase tracking-[0.14em] text-slate-400">
                  Last sign-in
                </div>
                <div className="text-[11px] font-semibold text-slate-700 mt-0.5">
                  Today, {currentTime}
                </div>
              </div>
              <div className="rounded-lg bg-white/50 px-2 py-1.5 ring-1 ring-white/60">
                <div className="uppercase tracking-[0.14em] text-slate-400">
                  Session
                </div>
                <div className="text-[11px] font-semibold text-emerald-600 mt-0.5">
                  Secure · 2FA
                </div>
              </div>
            </div>
          </div>

          <div className="py-1.5">
            <MenuRow icon={User} label="My Profile" />
            <MenuRow icon={Settings} label="Settings" />
            <MenuRow icon={HelpCircle} label="Help & Support" />
          </div>
          <div className="border-t border-white/40 py-1.5">
            <button
              onClick={onLogout}
              disabled={busy}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50/60 transition disabled:opacity-60"
            >
              <LogOut className="h-4 w-4" />
              {busy ? "Logging out..." : "Logout"}
            </button>
          </div>
        </PopoverContent>
      </Popover>
    </header>
  );
}

function DropdownHeader({ title, badge, onMarkAll }) {
  return (
    <div className="flex items-center justify-between px-4 py-3 border-b border-white/40 relative">
      <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold text-slate-800">{title}</span>
        {badge > 0 && (
          <span className="rounded-md bg-red-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">
            {badge} new
          </span>
        )}
      </div>
      {onMarkAll && (
        <button
          onClick={onMarkAll}
          className="text-xs font-medium text-blue-600 hover:underline"
        >
          Mark all read
        </button>
      )}
    </div>
  );
}

function DropdownFooter({ label }) {
  return (
    <button className="block w-full border-t border-white/40 px-4 py-2.5 text-center text-xs font-medium text-blue-600 hover:bg-white/40 transition">
      {label}
    </button>
  );
}

function MenuRow({ icon: Icon, label }) {
  return (
    <button className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-white/50 transition">
      <Icon className="h-4 w-4 text-slate-500" />
      {label}
    </button>
  );
}
