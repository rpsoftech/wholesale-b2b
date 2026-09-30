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
  Command,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { useAuth } from "../../context/AuthContext";
import { useSidebar } from "./AdminLayout.jsx";
import { adminNotificationApi } from "../../api/adminNotification";
import { adminEnquiryApi } from "../../api/adminEnquiry";
import { ProfileDialog, HelpDialog } from "./AccountDialogs.jsx";
import { fmtWhen } from "../../utils/fmtWhen";

// How often the bell re-checks for new notifications.
const NOTIF_POLL_MS = 60_000;

// Messages = what retailers wrote on their enquiries (see adminEnquiry
// listRetailerMessages). "New" = newer than when this admin last opened the
// panel in this browser.
const MSG_LIMIT = 8;
const msgSeenKey = (adminId) => `rp-admin-messages-seen:${adminId || "anon"}`;
const readSeen = (adminId) => {
  try {
    return Number(localStorage.getItem(msgSeenKey(adminId))) || 0;
  } catch {
    return 0;
  }
};
const writeSeen = (adminId, ts) => {
  try {
    localStorage.setItem(msgSeenKey(adminId), String(ts));
  } catch {
    // storage unavailable — badge just won't persist
  }
};
const AVATAR_TONES = ["bg-gold-pale", "bg-orange-200", "bg-rose-200", "bg-purple-200", "bg-champagne"];
const toneFor = (s) => AVATAR_TONES[[...String(s || "")].reduce((n, c) => n + c.charCodeAt(0), 0) % AVATAR_TONES.length];

function shortAgo(value) {
  const diff = Date.now() - new Date(value).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "now";
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  const d = Math.floor(h / 24);
  if (d === 1) return "Yesterday";
  if (d < 7) return `${d}d`;
  return new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

const PAGE_TITLES = {
  "/admin/dashboard": { title: "Dashboard", crumb: "Overview" },
  "/admin/products": { title: "Products", crumb: "Catalogue" },
  "/admin/categories": { title: "Categories", crumb: "Catalogue" },
  "/admin/collections": { title: "Collections", crumb: "Catalogue" },
  "/admin/masters": { title: "Masters", crumb: "Catalogue" },
  "/admin/media": { title: "Media Gallery", crumb: "Catalogue" },
  // "/admin/rates": { title: "Live Rates", crumb: "Pricing & Inventory" }, // module switched off
  "/admin/erp-sync": { title: "ERP Sync", crumb: "Pricing & Inventory" },
  "/admin/enquiries": { title: "Enquiries", crumb: "Sales Pipeline" },
  "/admin/quotations": { title: "Quotations", crumb: "Sales Pipeline" },
  "/admin/retailers": { title: "Retailers", crumb: "Sales Pipeline" },
  "/admin/roles": { title: "Roles", crumb: "Access Control" },
  "/admin/permissions": { title: "Permissions", crumb: "Access Control" },
  "/admin/accounting": { title: "Accounting", crumb: "Finance" },
  "/admin/analytics": { title: "Analytics", crumb: "Insights" },
  "/admin/home-cms": { title: "Home Page", crumb: "Storefront CMS" },
  "/admin/about-cms": { title: "About Page", crumb: "Storefront CMS" },
  "/admin/contact-cms": { title: "Contact Page", crumb: "Storefront CMS" },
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

  // ── Messages (retailer notes on enquiries) ─────────────────────
  const [msgs, setMsgs] = useState({ items: [], total: 0, loaded: false });
  const [msgOpen, setMsgOpen] = useState(false);
  const [seenAt, setSeenAt] = useState(0);
  const [dotsSince, setDotsSince] = useState(0); // "new" dots while the panel is open

  useEffect(() => {
    setSeenAt(readSeen(admin?.id));
  }, [admin?.id]);

  const fetchMsgs = useCallback(async () => {
    try {
      const res = await adminEnquiryApi.messages(MSG_LIMIT);
      setMsgs({ items: res?.data || [], total: res?.total || 0, loaded: true });
    } catch {
      setMsgs((m) => ({ ...m, loaded: true }));
    }
  }, []);

  useEffect(() => {
    fetchMsgs();
    const id = setInterval(fetchMsgs, NOTIF_POLL_MS);
    return () => clearInterval(id);
  }, [fetchMsgs]);

  const onMsgOpenChange = (open) => {
    setMsgOpen(open);
    if (open) {
      // Remember what was unread for the dots, then mark everything seen.
      setDotsSince(seenAt);
      const newest = msgs.items.reduce((t, m) => Math.max(t, new Date(m.createdAt).getTime()), 0);
      if (newest > seenAt) {
        setSeenAt(newest);
        writeSeen(admin?.id, newest);
      }
    }
  };

  const openMessage = (m) => {
    setMsgOpen(false);
    navigate(`/admin/enquiries?open=${m.id}`);
  };

  // ── Account menu ───────────────────────────────────────────────
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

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
  const unreadMsg = msgs.items.filter((m) => new Date(m.createdAt).getTime() > seenAt).length;
  const roleLabel = formatRole(admin?.role?.name);

  return (
    <header className="flex items-center gap-2 sm:gap-3 px-4 sm:px-6 pt-4 sm:pt-5 pb-3">
      {/* Hamburger (mobile) */}
      <button
        onClick={() => setMobileOpen(true)}
        className="admin-glass flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-ink/80 lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Page title block */}
      <div className="hidden sm:flex flex-col min-w-0 shrink-0">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-ink/70">
          <span className="h-1 w-1 rounded-full bg-gradient-to-br from-gold-bright to-gold" />
          {pageInfo.crumb}
        </div>
        <h1 className="marcellus text-xl lg:text-2xl text-ink leading-none mt-1 truncate">
          {pageInfo.title}
        </h1>
      </div>

      <span className="hidden lg:block h-8 w-px bg-gradient-to-b from-transparent via-gold-bright/40 to-transparent mx-1" />

      {/* Search — fills the middle */}
      <div className="relative flex-1 min-w-0">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-ink/70" />
        <input
          type="text"
          placeholder="Search retailers, SKUs, enquiries…"
          className="admin-glass w-full rounded-xl h-10 pl-10 pr-12 text-sm text-ink/80 placeholder:text-muted-ink/70 outline-none focus:ring-2 focus:ring-gold/20 transition"
        />
        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 hidden md:inline-flex items-center gap-0.5 rounded-md bg-ivory px-1.5 py-0.5 text-[10px] font-semibold text-muted-ink ring-1 ring-line">
          <Command className="h-2.5 w-2.5" />K
        </span>
      </div>

      {/* Live Rates module is switched off — rate chip hidden. Restore it with
          the /admin/rates route in App.jsx.
      {/ * Rate status — no live rate feed is connected yet, so show an honest
          neutral chip instead of a price. Links to the rates screen. * /}
      <button
        type="button"
        onClick={() => navigate("/admin/rates")}
        title="No live rate feed is connected — open Live Rates"
        className="hidden xl:flex admin-glass items-center gap-2 rounded-xl px-3 h-10 shrink-0 text-ink/80 hover:bg-ivory transition"
      >
        <span className="flex h-1.5 w-1.5 rounded-full bg-muted-ink/40" />
        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-ink">
          Rates not connected
        </span>
      </button>
      */}

      <span className="hidden lg:block h-8 w-px bg-gradient-to-b from-transparent via-gold-bright/40 to-transparent mx-0.5" />

      {/* Messages */}
      <Popover open={msgOpen} onOpenChange={onMsgOpenChange}>
        <PopoverTrigger asChild>
          <button
            className="admin-glass relative hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-ink/80 hover:bg-white transition"
            aria-label="Messages"
          >
            <MessageSquare className="h-[18px] w-[18px]" strokeWidth={1.7} />
            {unreadMsg > 0 && (
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-ink ring-2 ring-line" />
            )}
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="end"
          sideOffset={8}
          className="w-80 p-0 admin-card rounded-xl border-0"
        >
          <DropdownHeader title="Messages" badge={msgs.items.filter((m) => new Date(m.createdAt).getTime() > dotsSince).length} />
          <div className="px-4 pt-2 text-[11px] text-muted-ink/80">Notes retailers wrote on their enquiries</div>
          <div className="max-h-80 overflow-y-auto">
            {!msgs.loaded ? (
              <div className="flex items-center justify-center gap-2 px-4 py-8 text-xs text-muted-ink">
                <Loader2 className="h-4 w-4 animate-spin text-gold" /> Loading…
              </div>
            ) : msgs.items.length === 0 ? (
              <div className="px-4 py-8 text-center text-xs text-muted-ink">
                No messages yet. When a retailer adds a note to an enquiry, it shows up here.
              </div>
            ) : (
              msgs.items.map((m) => {
                const isNew = new Date(m.createdAt).getTime() > dotsSince;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => openMessage(m)}
                    className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-ivory transition border-b border-line last:border-b-0"
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-ink/80 ${toneFor(m.from)}`}
                    >
                      {getInitials(m.from)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-ink truncate">{m.from}</span>
                        <span className="text-[11px] text-muted-ink/70 shrink-0">{shortAgo(m.createdAt)}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-ink line-clamp-2">{m.text}</p>
                      <div className="mt-1 text-[10.5px] text-muted-ink/70">
                        {m.enquiryNumber} · {m.itemCount} item{m.itemCount === 1 ? "" : "s"}
                      </div>
                    </div>
                    {isNew && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-ink" />}
                  </button>
                );
              })
            )}
          </div>
          <DropdownFooter
            label={msgs.total > MSG_LIMIT ? `See all ${msgs.total} in Enquiries` : "Open Enquiries"}
            onClick={() => {
              setMsgOpen(false);
              navigate("/admin/enquiries");
            }}
          />
        </PopoverContent>
      </Popover>

      {/* Notifications */}
      <Popover open={notifOpen} onOpenChange={setNotifOpen}>
        <PopoverTrigger asChild>
          <button
            className="admin-glass relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-ink/80 hover:bg-white transition"
            aria-label="Notifications"
          >
            <Bell className="h-[18px] w-[18px]" strokeWidth={1.7} />
            {unreadNotif > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white ring-2 ring-line">
                {unreadNotif > 9 ? "9+" : unreadNotif}
              </span>
            )}
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="end"
          sideOffset={8}
          className="w-80 p-0 admin-card rounded-xl border-0"
        >
          <DropdownHeader
            title="Notifications"
            badge={unreadNotif}
            onMarkAll={unreadNotif > 0 ? markAllNotif : null}
          />
          <div className="max-h-96 overflow-y-auto">
            {!notif.loaded ? (
              <div className="flex items-center justify-center gap-2 py-10 text-muted-ink/70">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-xs">Loading…</span>
              </div>
            ) : notif.items.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-10 text-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ivory text-muted-ink/70">
                  <BellOff className="h-5 w-5" />
                </div>
                <span className="text-xs text-muted-ink">
                  You're all caught up
                </span>
              </div>
            ) : (
              notif.items.map((n) => (
                <button
                  key={n.id}
                  onClick={() => handleNotifClick(n)}
                  className={`flex w-full items-start gap-3 px-4 py-3 text-left transition border-b border-line last:border-b-0 ${
                    n.status === "UNREAD"
                      ? "bg-ivory/40 hover:bg-ivory/70"
                      : "hover:bg-ivory"
                  }`}
                >
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                      n.status === "UNREAD" ? "bg-red-500" : "bg-gold-pale"
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-sm truncate ${
                          n.status === "UNREAD"
                            ? "font-semibold text-ink"
                            : "font-medium text-muted-ink"
                        }`}
                      >
                        {n.title}
                      </span>
                      <span className="text-[11px] text-muted-ink/70 shrink-0">
                        {timeAgo(n.createdAt)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-ink line-clamp-2">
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
      <Popover open={menuOpen} onOpenChange={setMenuOpen}>
        <PopoverTrigger asChild>
          <button className="admin-glass flex h-10 shrink-0 items-center gap-2 rounded-xl pl-1 pr-1.5 sm:pr-2.5 hover:bg-white transition">
            <div className="relative shrink-0">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink text-[11px] font-semibold text-white ring-1 ring-line">
                {initials}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
            </div>
            <div className="hidden md:flex flex-col text-left leading-tight">
              <span className="text-[13px] font-semibold text-ink truncate max-w-[130px]">
                {admin?.name || "Admin"}
              </span>
              <span className="mt-0.5 inline-flex items-center gap-1 self-start rounded-md bg-gradient-to-r from-champagne/80 to-ivory px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-gold ring-1 ring-gold-pale/70">
                <span className="h-1 w-1 rounded-full bg-gold" />
                {roleLabel}
              </span>
            </div>
            <ChevronDown className="hidden md:block h-3.5 w-3.5 text-muted-ink/70" />
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="end"
          sideOffset={8}
          className="w-72 p-0 admin-card rounded-xl border-0 overflow-hidden"
        >
          <div className="relative px-4 pt-4 pb-3 border-b border-line">
            <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-bright/70 to-transparent" />
            <div className="absolute -top-10 -right-10 h-28 w-28 rounded-full bg-gold-pale/30 blur-2xl pointer-events-none" />

            <div className="relative flex items-center gap-3">
              <div className="relative shrink-0">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-ink text-sm font-semibold text-white ring-1 ring-line shadow-sm">
                  {initials}
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-semibold text-ink truncate">
                    {admin?.name || "Admin"}
                  </span>
                </div>
                <div className="text-[11px] text-muted-ink truncate">
                  {admin?.email}
                </div>
                <div className="mt-1.5 flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-md bg-gradient-to-r from-champagne to-ivory px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-gold ring-1 ring-gold-pale/70">
                    <span className="h-1 w-1 rounded-full bg-gold" />
                    {roleLabel}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-emerald-700 ring-1 ring-emerald-200/70">
                    <span className="h-1 w-1 rounded-full bg-emerald-500" />
                    Online
                  </span>
                </div>
              </div>
            </div>

            <div className="relative mt-3 grid grid-cols-2 gap-2 text-[10px] text-muted-ink">
              <div className="rounded-lg bg-ivory px-2 py-1.5 ring-1 ring-line">
                <div className="uppercase tracking-[0.14em] text-muted-ink/70">
                  Last sign-in
                </div>
                <div className="text-[11px] font-semibold text-ink/80 mt-0.5">
                  {fmtWhen(admin?.lastLoginAt)}
                </div>
              </div>
              <div className="rounded-lg bg-ivory px-2 py-1.5 ring-1 ring-line">
                <div className="uppercase tracking-[0.14em] text-muted-ink/70">
                  Session
                </div>
                <div className="text-[11px] font-semibold text-emerald-600 mt-0.5">
                  Email code · 2-step
                </div>
              </div>
            </div>
          </div>

          <div className="py-1.5">
            <MenuRow
              icon={User}
              label="My Profile"
              onClick={() => {
                setMenuOpen(false);
                setProfileOpen(true);
              }}
            />
            <MenuRow
              icon={Settings}
              label="Settings"
              onClick={() => {
                setMenuOpen(false);
                navigate("/admin/settings");
              }}
            />
            <MenuRow
              icon={HelpCircle}
              label="Help & Support"
              onClick={() => {
                setMenuOpen(false);
                setHelpOpen(true);
              }}
            />
          </div>
          <div className="border-t border-line py-1.5">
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

      <ProfileDialog open={profileOpen} onClose={() => setProfileOpen(false)} />
      <HelpDialog open={helpOpen} onClose={() => setHelpOpen(false)} />
    </header>
  );
}

function DropdownHeader({ title, badge, onMarkAll }) {
  return (
    <div className="flex items-center justify-between px-4 py-3 border-b border-line relative">
      <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-bright/60 to-transparent" />
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold text-ink">{title}</span>
        {badge > 0 && (
          <span className="rounded-md bg-red-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">
            {badge} new
          </span>
        )}
      </div>
      {onMarkAll && (
        <button
          onClick={onMarkAll}
          className="text-xs font-medium text-gold hover:underline"
        >
          Mark all read
        </button>
      )}
    </div>
  );
}

function DropdownFooter({ label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="block w-full border-t border-line px-4 py-2.5 text-center text-xs font-medium text-gold hover:bg-ivory transition"
    >
      {label}
    </button>
  );
}

function MenuRow({ icon: Icon, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-ink/80 hover:bg-ivory transition"
    >
      <Icon className="h-4 w-4 text-muted-ink" />
      {label}
    </button>
  );
}
