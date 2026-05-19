import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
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
  PRODUCTS,
  countByCategory,
  previewImageFor,
} from "../catalogue/_data";

const NAV_LINKS = [
  { label: "Home", to: "/", icon: Home },
  { label: "Catalogue", to: "/catalogue", icon: Layers },
  { label: "Collections", to: "/collections", icon: Sparkles, hasMenu: true },
  { label: "About", to: "/about", icon: Info },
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
  const collectionsRef = useRef(null);
  const closeTimerRef = useRef(null);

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
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          scrolled ? "py-2" : "py-3 sm:py-4"
        }`}
      >
        <div className="mx-auto w-full max-w-[1600px] px-3 sm:px-5 lg:px-8 2xl:px-12">
          <nav
            className={`flex items-center justify-between gap-2 sm:gap-4 rounded-2xl border border-white/70 px-3 sm:px-4 lg:px-5 py-2 transition-all duration-300 ${
              scrolled
                ? "bg-white/95 shadow-[0_14px_40px_-14px_rgba(56,100,168,0.25)] backdrop-blur-xl"
                : "glass-soft"
            }`}
          >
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
              {/* Sign in (text link) — sm+ */}
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="hidden sm:inline-flex items-center px-3 lg:px-4 py-2 text-sm font-medium text-slate-700 hover:text-amber-700 transition-colors"
              >
                Sign in
              </button>

              {/* Register (gold pill) — sm+ only */}
              <button
                type="button"
                onClick={() => navigate("/register")}
                className="hidden sm:inline-flex btn-gold items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-medium text-white whitespace-nowrap"
              >
                Register
                <ChevronRight className="h-3.5 w-3.5" />
              </button>

              {/* Sign in (gold pill) — mobile only (<sm) replaces Register */}
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="sm:hidden btn-gold inline-flex items-center gap-1 rounded-xl px-3 py-2 text-[13px] font-medium text-white whitespace-nowrap"
              >
                Sign in
                <ChevronRight className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setOpen(true)}
                className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl glass-soft text-slate-700 hover:bg-white active:scale-95 transition-transform shrink-0"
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
              className="lg:hidden fixed inset-y-0 right-0 z-50 w-full max-w-[360px] bg-gradient-to-b from-[#dde9f6] via-[#cfe2f4] to-[#c7ddf2] shadow-[0_0_60px_-10px_rgba(56,100,168,0.4)] flex flex-col overflow-hidden"
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
            >
              {/* Decorative orbs */}
              <div className="pointer-events-none absolute -top-24 -right-12 h-48 w-48 rounded-full bg-amber-200/40 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-24 -left-12 h-56 w-56 rounded-full bg-sky-200/40 blur-3xl" />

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
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-100 ring-1 ring-sky-200 text-sky-700">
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

function MenuCornerFlourish({ position }) {
  const rotation = {
    tl: "",
    tr: "scale-x-[-1]",
    bl: "scale-y-[-1]",
    br: "scale-x-[-1] scale-y-[-1]",
  }[position];
  const placement = {
    tl: "top-1.5 left-1.5",
    tr: "top-1.5 right-1.5",
    bl: "bottom-1.5 left-1.5",
    br: "bottom-1.5 right-1.5",
  }[position];
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 22 22"
      fill="none"
      aria-hidden
      className={`absolute ${placement} ${rotation} text-amber-400/70 pointer-events-none`}
    >
      <path
        d="M2 10 V2 H10 M3 3 L3 9 M5 4 C5 7, 8 7, 9 4"
        stroke="currentColor"
        strokeWidth="0.8"
        strokeLinecap="round"
        opacity="0.85"
      />
      <circle cx="3" cy="3" r="1.1" fill="currentColor" />
    </svg>
  );
}

function CollectionsMegaMenu({ onClose }) {
  const featuredImage = previewImageFor("necklaces") || FALLBACK_PREVIEW;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 6, scale: 0.98 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="absolute left-1/2 top-full z-50 mt-3 -translate-x-1/2"
      role="menu"
    >
      {/* Invisible bridge so hover doesn't break between trigger and panel */}
      <span aria-hidden className="absolute -top-3 left-0 right-0 h-3" />

      {/* Top arrow */}
      <span
        aria-hidden
        className="absolute -top-1.5 left-1/2 -translate-x-1/2 h-3 w-3 rotate-45 bg-white/95 ring-1 ring-amber-200/70 border-l border-t border-white/80"
      />

      {/* Outer gold double-frame */}
      <div className="relative w-[min(94vw,940px)] rounded-2xl bg-gradient-to-br from-amber-200/40 via-amber-100/15 to-amber-200/40 p-[2px] ring-1 ring-amber-300/50 shadow-[0_40px_100px_-25px_rgba(80,60,20,0.35)]">
        <div className="relative rounded-[14px] bg-gradient-to-br from-white/98 via-white/96 to-[#f4f8fd]/95 backdrop-blur-xl overflow-hidden">
          {/* Decorative orbs */}
          <div className="pointer-events-none absolute -top-20 -right-16 h-48 w-48 rounded-full bg-amber-200/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-16 h-52 w-52 rounded-full bg-sky-200/30 blur-3xl" />

          {/* Corner flourishes */}
          <MenuCornerFlourish position="tl" />
          <MenuCornerFlourish position="tr" />
          <MenuCornerFlourish position="bl" />
          <MenuCornerFlourish position="br" />

          {/* Header strip */}
          <div className="relative flex items-center justify-between gap-3 px-6 pt-4 pb-3 border-b border-amber-200/40">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 text-[9.5px] uppercase tracking-[0.3em] text-amber-700 font-semibold">
                <span className="marcellus italic text-amber-600 text-sm leading-none">
                  §
                </span>
                The Collections · Vol. I—III
              </div>
              <div className="mt-1 marcellus text-[18px] text-slate-900 leading-tight">
                Six houses,{" "}
                <span className="italic gold-shimmer">one lineage.</span>
              </div>
            </div>
            <Link
              to="/collections"
              onClick={onClose}
              className="group shrink-0 inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.24em] font-semibold text-slate-600 hover:text-amber-700 transition-colors"
            >
              View All
              <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>

          {/* Main grid */}
          <div className="relative grid grid-cols-12 gap-5 p-5">
            {/* Houses column */}
            <div className="col-span-7">
              <div className="flex items-center gap-2 mb-3 px-0.5">
                <span className="text-[9.5px] font-semibold uppercase tracking-[0.26em] text-slate-500">
                  By House
                </span>
                <span className="h-px flex-1 bg-gradient-to-r from-amber-300/60 to-transparent" />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {CATEGORIES.map((cat, idx) => {
                  const image = previewImageFor(cat.id) || FALLBACK_PREVIEW;
                  const count = countByCategory(cat.id);
                  const numeral = ROMAN_NUMERALS[idx] || `${idx + 1}`;
                  return (
                    <Link
                      key={cat.id}
                      to={`/catalogue?category=${cat.id}`}
                      onClick={onClose}
                      className="group relative block rounded-xl overflow-hidden ring-1 ring-amber-200/60 bg-white shadow-[0_10px_24px_-14px_rgba(80,60,20,0.3)] hover:shadow-[0_20px_40px_-16px_rgba(212,160,23,0.5)] hover:ring-amber-300 hover:-translate-y-0.5 transition-all duration-300"
                    >
                      <div className="relative aspect-[5/4] overflow-hidden">
                        <img
                          src={image}
                          alt={cat.label}
                          loading="lazy"
                          decoding="async"
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.1]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                        {/* Inner gold frame */}
                        <div className="pointer-events-none absolute inset-1.5 rounded-lg ring-1 ring-amber-200/30" />

                        {/* Top: Roman numeral */}
                        <div className="absolute top-1.5 left-2 flex items-center gap-1.5">
                          <span className="marcellus italic text-white/95 text-[15px] drop-shadow leading-none">
                            {numeral}
                          </span>
                          <span className="h-px w-3 bg-white/70" />
                        </div>

                        {/* Top right: count chip */}
                        <span className="absolute top-1.5 right-1.5 inline-flex items-center rounded bg-black/30 backdrop-blur-sm px-1.5 py-0.5 text-[8.5px] font-semibold uppercase tracking-[0.16em] text-amber-200 ring-1 ring-white/15">
                          {count}
                        </span>

                        {/* Bottom caption */}
                        <div className="absolute bottom-1.5 left-2 right-2">
                          <div className="marcellus text-[13.5px] text-white leading-tight drop-shadow truncate">
                            {cat.label}
                          </div>
                          <div className="mt-0.5 text-[8.5px] uppercase tracking-[0.18em] text-amber-200/90 truncate">
                            {cat.subs?.[0]} · {cat.subs?.[1]}
                          </div>
                        </div>

                        {/* Shine sweep */}
                        <span className="pointer-events-none absolute -inset-x-1/2 -top-1/2 h-[200%] w-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-[300%] transition-transform duration-[1100ms] ease-out" />
                      </div>
                    </Link>
                  );
                })}
              </div>

              {/* Editorials row */}
              <div className="flex items-center gap-2 mt-4 mb-2 px-0.5">
                <span className="text-[9.5px] font-semibold uppercase tracking-[0.26em] text-slate-500">
                  Curated Editorials
                </span>
                <span className="h-px flex-1 bg-gradient-to-r from-amber-300/60 to-transparent" />
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {COLLECTION_EDITS.map((ed) => (
                  <Link
                    key={ed.slug}
                    to={ed.to}
                    onClick={onClose}
                    className="group flex flex-col items-start gap-1.5 rounded-lg px-2 py-2 bg-white/60 ring-1 ring-amber-100 hover:ring-amber-300 hover:bg-white hover:-translate-y-0.5 transition-all"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-amber-100 to-amber-200 ring-1 ring-amber-300/50 text-amber-700 group-hover:from-amber-300 group-hover:to-amber-500 group-hover:text-white group-hover:shadow-md group-hover:shadow-amber-400/40 transition-all">
                      <ed.icon className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 w-full">
                      <div className="marcellus text-[12.5px] text-slate-900 truncate group-hover:text-amber-800 transition-colors leading-tight">
                        {ed.label}
                      </div>
                      <div className="text-[9.5px] text-slate-500 truncate mt-0.5">
                        {ed.blurb}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Featured column */}
            <div className="col-span-5">
              <Link
                to="/collections"
                onClick={onClose}
                className="group relative block rounded-xl overflow-hidden ring-1 ring-amber-300/60 shadow-[0_24px_60px_-22px_rgba(80,60,20,0.45)] h-full min-h-[300px]"
              >
                <img
                  src={featuredImage}
                  alt="Bridal Heritage edit"
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1100ms] ease-out group-hover:scale-[1.06]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10" />
                <div className="pointer-events-none absolute inset-2 ring-1 ring-amber-200/40 rounded-lg" />

                {/* Spinning medallion */}
                <div className="absolute top-3 right-3">
                  <div className="relative h-11 w-11 flex items-center justify-center">
                    <svg
                      className="absolute inset-0 text-amber-300 animate-[spin_30s_linear_infinite]"
                      viewBox="0 0 44 44"
                      fill="none"
                    >
                      <circle
                        cx="22"
                        cy="22"
                        r="21"
                        stroke="currentColor"
                        strokeWidth="0.6"
                        strokeDasharray="2 3"
                      />
                    </svg>
                    <div className="absolute inset-1 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 ring-1 ring-amber-200/60 shadow-md shadow-amber-500/40" />
                    <div className="relative text-center text-white leading-none">
                      <div className="marcellus italic text-[8px]">RP</div>
                      <div className="marcellus italic text-[8px]">Gold</div>
                      <div className="text-[5.5px] tracking-[0.2em] mt-0.5">
                        1978
                      </div>
                    </div>
                  </div>
                </div>

                {/* Top kicker */}
                <div className="absolute top-3 left-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.22em] text-amber-200 ring-1 ring-white/20">
                    <Sparkles className="h-2.5 w-2.5" />
                    Featured Vol. I
                  </span>
                </div>

                {/* Bottom caption */}
                <div className="absolute bottom-3 left-4 right-4">
                  <div className="h-px w-10 bg-amber-300/90 mb-2.5" />
                  <div className="marcellus italic text-[22px] text-white leading-tight drop-shadow">
                    Bridal Heritage
                  </div>
                  <div className="mt-1 text-[10px] uppercase tracking-[0.24em] text-amber-200/95">
                    Spring · 2026 · {PRODUCTS.length}+ pcs
                  </div>
                  <div className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-gradient-to-r from-amber-400 to-amber-600 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-900 shadow-md shadow-amber-500/40 group-hover:from-amber-300 group-hover:to-amber-500 transition-colors">
                    Explore Edit
                    <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </div>
                </div>

                {/* Shine sweep */}
                <span className="pointer-events-none absolute -inset-x-1/2 -top-1/2 h-[200%] w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-[300%] transition-transform duration-[1200ms] ease-out" />
              </Link>
            </div>
          </div>

          {/* Footer ribbon */}
          <div className="relative flex items-center justify-between gap-3 px-6 py-3 border-t border-amber-200/40 bg-gradient-to-r from-amber-50/40 via-white/0 to-sky-50/40">
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-slate-500 font-semibold">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 blink-dot" />
              Est. 1978 · BIS Hallmarked · HUID Tagged
            </div>
            <Link
              to="/register"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-300 hover:via-amber-400 hover:to-amber-500 px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-slate-900 shadow-[0_8px_20px_-8px_rgba(212,160,23,0.6)] transition-all"
            >
              Trade Access
              <ChevronRight className="h-3 w-3" />
            </Link>
          </div>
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
      <div className="pointer-events-none absolute -top-12 -right-8 h-28 w-28 rounded-full bg-amber-200/30 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-12 -left-8 h-28 w-28 rounded-full bg-sky-200/30 blur-2xl" />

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
