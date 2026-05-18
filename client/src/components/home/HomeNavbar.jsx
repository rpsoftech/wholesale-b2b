import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  ChevronRight,
  Home,
  Layers,
  Sparkles,
  Info,
  Phone,
  LogIn,
  MessageCircle,
} from "lucide-react";
import { RPGoldMark, GoldWordmark } from "../brand/Brand";

const NAV_LINKS = [
  { label: "Home", to: "/", icon: Home },
  { label: "Catalogue", to: "/catalogue", icon: Layers },
  { label: "Collections", to: "/collections", icon: Sparkles },
  { label: "About", to: "/about", icon: Info },
  { label: "Contact", to: "/contact", icon: Phone },
];

export default function HomeNavbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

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
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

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
                  {NAV_LINKS.map((link, i) => (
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
                  ))}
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
