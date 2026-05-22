import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  Search,
  ChevronRight,
  ChevronDown,
  Home,
  Layers,
  Sparkles,
  Info,
  Phone,
  LogIn,
  MessageCircle,
  ArrowUpRight,
  Gem,
  Crown,
  Award,
} from "lucide-react";
import { RPGoldMark, GoldWordmark } from "../brand/Brand";
import {
  CATEGORIES,
  countByCategory,
  previewImageFor,
} from "../catalogue/_data";

const NAV_LINKS = [
  { label: "Home", to: "/", icon: Home },
  { label: "Catalogue", to: "/catalogue", icon: Layers },
  { label: "Collections", to: "/collections", icon: Sparkles, hasMenu: true },
  // { label: "About", to: "/about", icon: Info },
  { label: "Contact", to: "/contact", icon: Phone },
];

const COLLECTION_EDITS = [
  {
    slug: "bridal",
    label: "Bridal · Spring '26",
    blurb: "Heavy sets · wedding-ready",
    icon: Crown,
    to: "/collections#bridal",
  },
  {
    slug: "polki",
    label: "Polki Heritage",
    blurb: "Uncut diamonds · 22K mount",
    icon: Gem,
    to: "/collections#polki",
  },
  {
    slug: "antique",
    label: "The Antique Vault",
    blurb: "Old-world finish · modern wear",
    icon: Award,
    to: "/collections#antique",
  },
  {
    slug: "diamond",
    label: "Diamond Atelier",
    blurb: "18K casting · brilliant cut",
    icon: Sparkles,
    to: "/collections#diamond",
  },
];

const FALLBACK_PREVIEW =
  "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=900&q=80&auto=format&fit=crop";

export default function HomeNavbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const [mobileCollectionsOpen, setMobileCollectionsOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const collectionsRef = useRef(null);
  const closeTimerRef = useRef(null);

  const submitSearch = (e) => {
    e.preventDefault();
    const q = searchText.trim();
    navigate(q ? `/catalogue?search=${encodeURIComponent(q)}` : "/catalogue");
    setOpen(false);
  };

  const openCollections = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setCollectionsOpen(true);
  };
  const scheduleCloseCollections = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => setCollectionsOpen(false), 180);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        setCollectionsOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const onClick = (e) => {
      if (
        collectionsOpen &&
        collectionsRef.current &&
        !collectionsRef.current.contains(e.target)
      ) {
        setCollectionsOpen(false);
      }
    };
    window.addEventListener("mousedown", onClick);
    return () => window.removeEventListener("mousedown", onClick);
  }, [collectionsOpen]);

  useEffect(() => {
    setOpen(false);
    setCollectionsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  return (
    <>
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className={`fixed inset-x-0 top-0 z-40 border-b bg-white transition-shadow duration-300 ${
          scrolled
            ? "border-slate-200 shadow-[0_4px_22px_-12px_rgba(15,23,42,0.3)]"
            : "border-slate-100"
        }`}
      >
        <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8 2xl:px-12">
          <nav className="flex h-16 items-center justify-between gap-2 sm:gap-4 lg:h-[68px]">
            {/* Brand */}
            <Link
              to="/"
              className="group flex items-center gap-2 sm:gap-2.5 shrink-0 min-w-0"
            >
              <motion.div
                whileHover={{ rotate: -8, scale: 1.05 }}
                transition={{ duration: 0.4 }}
                className="shrink-0"
              >
                <RPGoldMark size={34} />
              </motion.div>
              <div className="leading-tight hidden sm:block min-w-0">
                <GoldWordmark size="text-base lg:text-lg" />
                <div className="hidden xl:block text-[9px] uppercase tracking-[0.28em] text-slate-500 mt-0.5 truncate">
                  Bullion · Jewellery · Wholesale
                </div>
              </div>
            </Link>

            {/* Search bar */}
            <form
              onSubmit={submitSearch}
              className="hidden md:flex min-w-0 flex-1 max-w-xl"
            >
              <div className="relative w-full">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Search rings, necklaces, SKU…"
                  className="w-full rounded-full bg-slate-50 py-2.5 pl-10 pr-20 text-sm text-slate-700 placeholder:text-slate-400 ring-1 ring-slate-200 outline-none transition focus:bg-white focus:ring-2 focus:ring-amber-300"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 px-3.5 py-1.5 text-[12px] font-semibold text-slate-900 shadow-sm shadow-amber-500/25 transition-all hover:shadow-amber-500/40"
                >
                  Search
                </button>
              </div>
            </form>

            {/* Desktop nav links */}
            <ul className="hidden lg:flex items-center gap-0.5 relative">
              {NAV_LINKS.map((link) => {
                const isActive =
                  link.to === "/"
                    ? location.pathname === "/"
                    : location.pathname.startsWith(link.to);

                if (link.hasMenu) {
                  const isOpen = collectionsOpen;
                  return (
                    <li
                      key={link.to}
                      ref={collectionsRef}
                      className="relative"
                      onMouseEnter={openCollections}
                      onMouseLeave={scheduleCloseCollections}
                    >
                      <NavLink
                        to={link.to}
                        onClick={() => setCollectionsOpen(false)}
                        className="relative inline-flex items-center gap-1 px-3 xl:px-3.5 py-2 text-sm font-medium rounded-full transition-colors"
                        aria-haspopup="true"
                        aria-expanded={isOpen}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="navPill"
                            className="absolute inset-0 rounded-full bg-gradient-to-r from-amber-100 to-amber-200 ring-1 ring-amber-300/60"
                            transition={{
                              type: "spring",
                              stiffness: 380,
                              damping: 30,
                            }}
                          />
                        )}
                        <span
                          className={`relative ${
                            isActive
                              ? "text-amber-800"
                              : "text-slate-600 hover:text-amber-700"
                          }`}
                        >
                          {link.label}
                        </span>
                        <ChevronDown
                          className={`relative h-3.5 w-3.5 transition-all duration-300 ${
                            isActive ? "text-amber-700" : "text-slate-400"
                          } ${isOpen ? "rotate-180 text-amber-600" : ""}`}
                        />
                      </NavLink>

                      <AnimatePresence>
                        {isOpen && (
                          <CollectionsMegaMenu
                            onClose={() => setCollectionsOpen(false)}
                          />
                        )}
                      </AnimatePresence>
                    </li>
                  );
                }

                return (
                  <li key={link.to}>
                    <NavLink
                      to={link.to}
                      end={link.to === "/"}
                      className="relative inline-flex items-center px-3 xl:px-3.5 py-2 text-sm font-medium rounded-full transition-colors"
                    >
                      {isActive && (
                        <motion.span
                          layoutId="navPill"
                          className="absolute inset-0 rounded-full bg-gradient-to-r from-amber-100 to-amber-200 ring-1 ring-amber-300/60"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 30,
                          }}
                        />
                      )}
                      <span
                        className={`relative ${
                          isActive
                            ? "text-amber-800"
                            : "text-slate-600 hover:text-amber-700"
                        }`}
                      >
                        {link.label}
                      </span>
                    </NavLink>
                  </li>
                );
              })}
            </ul>

            {/* Right side actions */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Trade desk — lg+ */}
              <a
                href="tel:+919999999999"
                className="hidden xl:flex items-center gap-2 pr-1"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-50 text-amber-700 ring-1 ring-amber-200">
                  <Phone className="h-4 w-4" />
                </span>
                <span className="leading-tight">
                  <span className="block text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                    Trade Desk
                  </span>
                  <span className="block text-[12.5px] font-semibold text-slate-800">
                    +91 99999 99999
                  </span>
                </span>
              </a>

              <span className="hidden xl:block h-7 w-px bg-slate-200" />

              {/* WhatsApp — sm+ */}
              <a
                href="https://wa.me/919999999999"
                target="_blank"
                rel="noreferrer"
                aria-label="Chat on WhatsApp"
                className="hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-full text-emerald-600 ring-1 ring-slate-200 transition-colors hover:bg-emerald-50 hover:ring-emerald-200"
              >
                <MessageCircle className="h-[18px] w-[18px]" />
              </a>

              {/* Search icon — mobile only */}
              <button
                type="button"
                onClick={() => navigate("/catalogue")}
                aria-label="Search catalogue"
                className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl ring-1 ring-slate-200 text-slate-700 hover:bg-slate-50 active:scale-95 transition-transform"
              >
                <Search className="h-5 w-5" />
              </button>

              {/* Sign in (text) — sm+ */}
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="hidden sm:inline-flex items-center px-3 py-2 text-sm font-medium text-slate-700 hover:text-amber-700 transition-colors"
              >
                Sign in
              </button>

              {/* Register — sm+ */}
              <button
                type="button"
                onClick={() => navigate("/register")}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-md shadow-amber-500/25 transition-all hover:shadow-amber-500/45 whitespace-nowrap"
              >
                Register
                <ChevronRight className="h-3.5 w-3.5" />
              </button>

              {/* Sign in pill — mobile only (<sm) */}
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="sm:hidden inline-flex items-center gap-1 rounded-xl bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 px-3 py-2 text-[13px] font-semibold text-slate-900 shadow-sm shadow-amber-500/25 whitespace-nowrap"
              >
                Sign in
                <ChevronRight className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setOpen(true)}
                className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl ring-1 ring-slate-200 text-slate-700 hover:bg-slate-50 active:scale-95 transition-transform shrink-0"
                aria-label="Open menu"
                aria-expanded={open}
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </nav>
        </div>
      </motion.header>

      {/* Mobile / Tablet Drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="lg:hidden fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm"
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />

            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="lg:hidden fixed inset-y-0 right-0 z-50 w-full max-w-[360px] bg-[#faf8f2] shadow-[0_0_60px_-10px_rgba(15,23,42,0.35)] flex flex-col overflow-hidden"
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
            >
              {/* Decorative orbs */}
              <div className="pointer-events-none absolute -top-24 -right-12 h-48 w-48 rounded-full bg-amber-200/45 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-24 -left-12 h-56 w-56 rounded-full bg-amber-100/55 blur-3xl" />

              {/* Drawer Header */}
              <div className="relative flex items-center justify-between gap-3 px-5 py-4 border-b border-white/60">
                <Link
                  to="/"
                  className="flex items-center gap-2.5"
                  onClick={() => setOpen(false)}
                >
                  <RPGoldMark size={36} />
                  <div className="leading-tight">
                    <GoldWordmark size="text-base" />
                    <div className="text-[9px] uppercase tracking-[0.24em] text-slate-500 mt-0.5">
                      Bullion · Jewellery
                    </div>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/80 ring-1 ring-white/80 text-slate-700 hover:bg-white active:scale-95 transition-transform shrink-0"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Live rate ribbon — B2B value reminder */}
              <div className="relative px-5 py-4 border-b border-white/60">
                <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/85 ring-1 ring-white/90 px-3.5 py-2.5 shadow-sm">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-amber-600 text-white shadow-md shadow-amber-500/30 shrink-0">
                      <span className="marcellus text-[11px] font-bold">Au</span>
                    </div>
                    <div className="leading-tight min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 blink-dot shrink-0" />
                        <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-600">
                          Live · 22K · Ahmedabad
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        Updated 12 sec ago
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="marcellus text-base text-slate-800 leading-none">
                      ₹7,185
                    </div>
                    <span className="text-[10px] text-emerald-700 font-semibold">
                      +0.42%
                    </span>
                  </div>
                </div>
              </div>

              {/* Nav links */}
              <nav className="relative flex-1 overflow-y-auto px-3 py-4">
                <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500 px-3 mb-2">
                  Explore
                </div>
                <ul className="space-y-0.5">
                  {NAV_LINKS.map((link, i) => {
                    if (link.hasMenu) {
                      const isActive = location.pathname.startsWith(link.to);
                      return (
                        <motion.li
                          key={link.to}
                          initial={{ opacity: 0, x: 16 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            delay: 0.05 + i * 0.04,
                            duration: 0.3,
                          }}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setMobileCollectionsOpen((v) => !v)
                            }
                            aria-expanded={mobileCollectionsOpen}
                            className={`w-full flex items-center justify-between px-3 py-3 rounded-xl text-[15px] font-medium transition-colors ${
                              isActive
                                ? "bg-white ring-1 ring-amber-300 text-amber-800 shadow-sm"
                                : "text-slate-700 hover:bg-white/70 active:bg-white/85"
                            }`}
                          >
                            <span className="flex items-center gap-3">
                              <span
                                className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                                  isActive
                                    ? "bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-sm shadow-amber-500/30"
                                    : "bg-white/80 ring-1 ring-amber-200/70 text-amber-700"
                                }`}
                              >
                                <link.icon className="h-4 w-4" />
                              </span>
                              {link.label}
                            </span>
                            <ChevronDown
                              className={`h-4 w-4 transition-all duration-300 ${
                                mobileCollectionsOpen
                                  ? "rotate-180 text-amber-600"
                                  : isActive
                                  ? "text-amber-500"
                                  : "text-slate-400"
                              }`}
                            />
                          </button>

                          <AnimatePresence initial={false}>
                            {mobileCollectionsOpen && (
                              <motion.div
                                key="mobile-collections-panel"
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{
                                  duration: 0.3,
                                  ease: [0.22, 1, 0.36, 1],
                                }}
                                className="overflow-hidden"
                              >
                                <MobileCollectionsPanel
                                  onSelect={() => setOpen(false)}
                                />
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </motion.li>
                      );
                    }

                    return (
                      <motion.li
                        key={link.to}
                        initial={{ opacity: 0, x: 16 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          delay: 0.05 + i * 0.04,
                          duration: 0.3,
                        }}
                      >
                        <NavLink
                          to={link.to}
                          end={link.to === "/"}
                          onClick={() => setOpen(false)}
                          className={({ isActive }) =>
                            `flex items-center justify-between px-3 py-3 rounded-xl text-[15px] font-medium transition-colors ${
                              isActive
                                ? "bg-white ring-1 ring-amber-300 text-amber-800 shadow-sm"
                                : "text-slate-700 hover:bg-white/70 active:bg-white/85"
                            }`
                          }
                        >
                          {({ isActive }) => (
                            <>
                              <span className="flex items-center gap-3">
                                <span
                                  className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                                    isActive
                                      ? "bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-sm shadow-amber-500/30"
                                      : "bg-white/80 ring-1 ring-amber-200/70 text-amber-700"
                                  }`}
                                >
                                  <link.icon className="h-4 w-4" />
                                </span>
                                {link.label}
                              </span>
                              <ChevronRight
                                className={`h-4 w-4 transition-colors ${
                                  isActive ? "text-amber-500" : "text-slate-400"
                                }`}
                              />
                            </>
                          )}
                        </NavLink>
                      </motion.li>
                    );
                  })}
                </ul>

                <div className="mt-6 text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500 px-3 mb-2">
                  Quick actions
                </div>
                <ul className="space-y-0.5">
                  <li>
                    <a
                      href="https://wa.me/919999999999"
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between px-3 py-3 rounded-xl text-[15px] font-medium text-slate-700 hover:bg-white/70 active:bg-white/85 transition-colors"
                    >
                      <span className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 ring-1 ring-emerald-200 text-emerald-700">
                          <MessageCircle className="h-4 w-4" />
                        </span>
                        WhatsApp Desk
                      </span>
                      <ChevronRight className="h-4 w-4 text-slate-400" />
                    </a>
                  </li>
                  <li>
                    <a
                      href="tel:+919999999999"
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between px-3 py-3 rounded-xl text-[15px] font-medium text-slate-700 hover:bg-white/70 active:bg-white/85 transition-colors"
                    >
                      <span className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 ring-1 ring-amber-200 text-amber-700">
                          <Phone className="h-4 w-4" />
                        </span>
                        Call · +91 99999 99999
                      </span>
                      <ChevronRight className="h-4 w-4 text-slate-400" />
                    </a>
                  </li>
                </ul>
              </nav>

              {/* Sticky footer CTAs */}
              <div className="relative px-5 py-4 border-t border-white/60 bg-white/30 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    navigate("/register");
                  }}
                  className="btn-gold w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-white"
                >
                  Register as Retailer
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    navigate("/login");
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white/85 ring-1 ring-slate-200 hover:bg-white active:bg-white/95 px-4 py-3 text-sm font-medium text-slate-700 transition-colors"
                >
                  <LogIn className="h-4 w-4 text-amber-600" />
                  Sign in
                </button>
                <div className="pt-1 text-center text-[10px] text-slate-500">
                  © 2026 RP Gold Jewellers · BIS Hallmark
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// COLLECTIONS MEGA MENU — luxe dropdown panel (desktop only)
// ═══════════════════════════════════════════════════════════════════════════

const ROMAN_NUMERALS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

function CollectionsMegaMenu({ onClose }) {
  const featuredImage = previewImageFor("necklaces") || FALLBACK_PREVIEW;

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="fixed inset-x-0 top-[68px] z-50 border-b border-slate-200 bg-white shadow-[0_26px_44px_-26px_rgba(15,23,42,0.3)]"
      role="menu"
    >
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8 2xl:px-12 py-7">
        <div className="grid grid-cols-12 gap-7">
          {/* Shop by House */}
          <div className="col-span-6">
            <div className="mb-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-700">
              Shop by House
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {CATEGORIES.map((cat) => {
                const image = previewImageFor(cat.id) || FALLBACK_PREVIEW;
                const count = countByCategory(cat.id);
                return (
                  <Link
                    key={cat.id}
                    to={`/catalogue?category=${cat.id}`}
                    onClick={onClose}
                    className="group flex items-center gap-3 rounded-xl p-2 ring-1 ring-slate-200 transition-colors hover:bg-amber-50/50 hover:ring-amber-300"
                  >
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                      <img
                        src={image}
                        alt={cat.label}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-[13px] font-semibold text-slate-900 transition-colors group-hover:text-amber-800">
                        {cat.label}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {count} designs
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Curated Editorials */}
          <div className="col-span-3">
            <div className="mb-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-700">
              Curated Editorials
            </div>
            <div className="space-y-1">
              {COLLECTION_EDITS.map((ed) => (
                <Link
                  key={ed.slug}
                  to={ed.to}
                  onClick={onClose}
                  className="group flex items-center gap-3 rounded-xl px-2.5 py-2 transition-colors hover:bg-amber-50/50"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700 ring-1 ring-amber-100 transition-colors group-hover:bg-amber-500 group-hover:text-white group-hover:ring-amber-500">
                    <ed.icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-semibold text-slate-900 transition-colors group-hover:text-amber-800">
                      {ed.label}
                    </div>
                    <div className="truncate text-[11px] text-slate-500">
                      {ed.blurb}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Featured collection */}
          <div className="col-span-3">
            <Link
              to="/collections"
              onClick={onClose}
              className="group relative block h-full min-h-[210px] overflow-hidden rounded-xl ring-1 ring-slate-200"
            >
              <img
                src={featuredImage}
                alt="Bridal Heritage collection"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-slate-950/45" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-300">
                  Featured Collection
                </div>
                <div className="mt-1 marcellus text-xl text-white">
                  Bridal Heritage
                </div>
                <span className="mt-2.5 inline-flex items-center gap-1.5 text-[12px] font-semibold text-white">
                  Explore collection
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          </div>
        </div>

        {/* Bottom row */}
        <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-200 pt-4">
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            Est. 1998 · BIS Hallmarked · HUID Tagged
          </div>
          <Link
            to="/collections"
            onClick={onClose}
            className="group inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-slate-900 transition-colors hover:text-amber-700"
          >
            View all collections
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// MOBILE COLLECTIONS PANEL — inline accordion content for the drawer
// ═══════════════════════════════════════════════════════════════════════════

function MobileCollectionsPanel({ onSelect }) {
  const featuredImage = previewImageFor("necklaces") || FALLBACK_PREVIEW;

  return (
    <div className="relative mt-1.5 mb-1 mx-1 rounded-xl bg-gradient-to-br from-white/85 via-white/70 to-amber-50/60 ring-1 ring-amber-200/70 p-2.5 shadow-[0_10px_30px_-15px_rgba(80,60,20,0.25)] overflow-hidden">
      {/* Decorative orbs */}
      <div className="pointer-events-none absolute -top-12 -right-8 h-28 w-28 rounded-full bg-amber-200/35 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-12 -left-8 h-28 w-28 rounded-full bg-amber-100/45 blur-2xl" />

      {/* Featured banner */}
      <Link
        to="/collections"
        onClick={onSelect}
        className="group relative block rounded-lg overflow-hidden ring-1 ring-amber-300/60 shadow-[0_12px_30px_-12px_rgba(80,60,20,0.4)]"
      >
        <div className="relative aspect-[16/8]">
          <img
            src={featuredImage}
            alt="Bridal Heritage"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1100ms] group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
          <div className="pointer-events-none absolute inset-1.5 ring-1 ring-amber-200/40 rounded-md" />

          <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-white/15 backdrop-blur px-1.5 py-0.5 text-[8.5px] font-semibold uppercase tracking-[0.2em] text-amber-200 ring-1 ring-white/20">
            <Sparkles className="h-2.5 w-2.5" />
            Featured
          </span>

          <div className="absolute bottom-2 left-2.5 right-2.5">
            <div className="h-px w-7 bg-amber-300/90 mb-1.5" />
            <div className="marcellus italic text-[16px] text-white leading-tight drop-shadow">
              Bridal Heritage
            </div>
            <div className="mt-0.5 text-[9px] uppercase tracking-[0.22em] text-amber-200/95">
              Spring · 2026
            </div>
          </div>
        </div>
      </Link>

      {/* Houses list */}
      <div className="relative mt-3 flex items-center gap-2 px-0.5">
        <span className="text-[9px] font-semibold uppercase tracking-[0.22em] text-slate-500">
          By House
        </span>
        <span className="h-px flex-1 bg-gradient-to-r from-amber-300/60 to-transparent" />
      </div>

      <div className="relative mt-2 grid grid-cols-2 gap-1.5">
        {CATEGORIES.map((cat, idx) => {
          const image = previewImageFor(cat.id) || FALLBACK_PREVIEW;
          const count = countByCategory(cat.id);
          const numeral = ROMAN_NUMERALS[idx] || `${idx + 1}`;
          return (
            <Link
              key={cat.id}
              to={`/catalogue?category=${cat.id}`}
              onClick={onSelect}
              className="group relative flex items-center gap-2 rounded-lg bg-white/85 ring-1 ring-amber-200/60 p-1.5 active:bg-white active:ring-amber-300 transition-all"
            >
              <div className="relative h-10 w-10 shrink-0 rounded-md overflow-hidden ring-1 ring-amber-200/60">
                <img
                  src={image}
                  alt={cat.label}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                <span className="absolute top-0 left-1 marcellus italic text-[10px] text-white/95 leading-none drop-shadow">
                  {numeral}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="marcellus text-[12.5px] text-slate-900 leading-tight truncate">
                  {cat.label}
                </div>
                <div className="text-[9px] uppercase tracking-[0.16em] text-amber-700 font-semibold mt-0.5">
                  {count} pcs
                </div>
              </div>
              <ChevronRight className="h-3.5 w-3.5 text-slate-400 group-active:text-amber-600 shrink-0" />
            </Link>
          );
        })}
      </div>

      {/* Editorials */}
      <div className="relative mt-3 flex items-center gap-2 px-0.5">
        <span className="text-[9px] font-semibold uppercase tracking-[0.22em] text-slate-500">
          Editorials
        </span>
        <span className="h-px flex-1 bg-gradient-to-r from-amber-300/60 to-transparent" />
      </div>

      <div className="relative mt-2 grid grid-cols-2 gap-1.5">
        {COLLECTION_EDITS.map((ed) => (
          <Link
            key={ed.slug}
            to={ed.to}
            onClick={onSelect}
            className="group flex items-center gap-2 rounded-lg bg-white/70 ring-1 ring-amber-100 px-2 py-1.5 active:bg-white active:ring-amber-300 transition-all"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-amber-100 to-amber-200 ring-1 ring-amber-300/50 text-amber-700 group-active:from-amber-300 group-active:to-amber-500 group-active:text-white transition-colors">
              <ed.icon className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0">
              <div className="marcellus text-[11.5px] text-slate-900 truncate leading-tight">
                {ed.label}
              </div>
              <div className="text-[9px] text-slate-500 truncate">
                {ed.blurb}
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* View all CTA */}
      <Link
        to="/collections"
        onClick={onSelect}
        className="relative mt-3 flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-300 hover:via-amber-400 hover:to-amber-500 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-900 shadow-[0_8px_20px_-8px_rgba(212,160,23,0.6)] transition-all"
      >
        View All Collections
        <ArrowUpRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}
