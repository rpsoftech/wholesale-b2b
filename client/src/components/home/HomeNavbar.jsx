import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useSiteSettings } from "../../context/SiteSettingsContext";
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
  UserRound,
  LayoutDashboard,
  FileText,
  LogOut,
} from "lucide-react";
import { toast } from "sonner";
import { RPGoldMark, GoldWordmark } from "../brand/Brand";
import { CATEGORY_ICON } from "./jewelIcons";
import { useCatalogueFacets, WEIGHT_PRESETS } from "../../lib/useCatalogueFacets";
import ProductPlaceholder from "../catalogue/ProductPlaceholder";
import { retailerProfileApi } from "../../api/retailerProfile";
import { retailerAuthApi } from "../../api/retailerAuth";
import { publicCatalogueApi } from "../../api/publicCatalogue";
import { categoryImage, CATEGORY_FALLBACK_IMAGE } from "./homeData";

// Retailer account-menu links (shown when signed in).
const PROFILE_LINKS = [
  { to: "/portal/dashboard", label: "Dashboard", icon: LayoutDashboard },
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

const NAV_LINKS = [
  { label: "Home", to: "/", icon: Home },
  { label: "Catalogue", to: "/catalogue", icon: Layers, menu: "categories" },
  { label: "Collections", to: "/collections", icon: Sparkles, menu: "collections" },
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

// Featured tile in the collections menu — a hand-checked necklace photo.
const FALLBACK_PREVIEW = CATEGORY_FALLBACK_IMAGE.necklaces;

const fmtCount = (n) => `${n} ${n === 1 ? "design" : "designs"}`;

// Category-bar item styling (second-row desktop nav) — text-only with a
// gold underline that grows on hover / sits under the active item.
const barItemClass = (active) =>
  `group relative inline-flex items-center gap-1.5 whitespace-nowrap px-2.5 xl:px-3 py-2 text-[12px] xl:text-[12.5px] font-medium uppercase tracking-[0.12em] transition-colors after:absolute after:inset-x-2.5 xl:after:inset-x-3 after:-bottom-[9px] after:h-[2px] after:origin-center after:rounded-full after:bg-gold after:transition-transform after:duration-300 ${
    active
      ? "text-gold after:scale-x-100"
      : "text-ink/75 hover:text-gold after:scale-x-0 hover:after:scale-x-100"
  }`;

// Icons are dropped from the desktop bar for a cleaner, editorial look.
const barIconClass = () => "hidden";

export default function HomeNavbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { waLink, telHref, phoneDisplay } = useSiteSettings();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null); // "jewellery" | "collections" | null
  // Live, admin-managed categories (cached for the session).
  const { facets } = useCatalogueFacets();
  const categories = facets?.categories || [];
  const purities = facets?.purities || [];
  const [megaSlug, setMegaSlug] = useState(null); // category shown in the jewellery mega menu
  const [mobileMenu, setMobileMenu] = useState(null); // which drawer accordion is open
  const [searchText, setSearchText] = useState("");
  const [searchOpen, setSearchOpen] = useState(false); // mobile search row
  const menuRef = useRef(null);
  const closeTimerRef = useRef(null);
  const [retailer, setRetailer] = useState(null); // signed-in retailer, if any
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  // Active category from the /catalogue/:slug path so the category bar can
  // highlight it (a slug that isn't a category is a product page).
  const onCatalogue = location.pathname.startsWith("/catalogue");
  const pathSlug = onCatalogue ? location.pathname.split("/")[2] || null : null;
  const activeCategory = categories.some((c) => c.slug === pathSlug) ? pathSlug : null;

  const submitSearch = (e) => {
    e.preventDefault();
    const q = searchText.trim();
    navigate(q ? `/catalogue?q=${encodeURIComponent(q)}` : "/catalogue");
    setOpen(false);
    setSearchOpen(false);
  };

  const handleLogout = async () => {
    try {
      await retailerAuthApi.logout();
    } catch {
      // clear locally regardless
    }
    setRetailer(null);
    setProfileOpen(false);
    setOpen(false);
    toast.success("Signed out");
    navigate("/");
  };

  const openMenu = (name) => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setActiveMenu(name);
  };
  const scheduleCloseMenu = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => setActiveMenu(null), 180);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Detect a signed-in retailer so the header can show their account menu.
  useEffect(() => {
    let active = true;
    retailerProfileApi
      .getProfile()
      .then((data) => active && setRetailer(data))
      .catch(() => active && setRetailer(null));
    return () => {
      active = false;
    };
  }, []);

  // Close the profile dropdown on an outside click.
  useEffect(() => {
    if (!profileOpen) return;
    const onClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    window.addEventListener("mousedown", onClick);
    return () => window.removeEventListener("mousedown", onClick);
  }, [profileOpen]);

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
        setActiveMenu(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const onClick = (e) => {
      if (
        activeMenu &&
        menuRef.current &&
        !menuRef.current.contains(e.target)
      ) {
        setActiveMenu(null);
      }
    };
    window.addEventListener("mousedown", onClick);
    return () => window.removeEventListener("mousedown", onClick);
  }, [activeMenu]);

  useEffect(() => {
    setOpen(false);
    setActiveMenu(null);
    setSearchOpen(false);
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
            ? "border-line shadow-[0_4px_22px_-12px_rgba(15,23,42,0.3)]"
            : "border-champagne/70"
        }`}
      >
        <div className="mx-auto w-full px-5 sm:px-10 lg:px-15">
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
              <div className="leading-tight min-w-0">
                <GoldWordmark size="text-[15px] sm:text-base lg:text-lg" />
                <div className="hidden xl:block text-[9px] uppercase tracking-[0.28em] text-muted-ink mt-0.5 truncate">
                  Bullion · Jewellery · Wholesale
                </div>
              </div>
            </Link>

            {/* Search bar */}
            <form
              onSubmit={submitSearch}
              className="hidden md:flex min-w-0 flex-1 max-w-2xl"
            >
              <div className="relative w-full">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-ink/70" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Search designs, category or SKU…"
                  className="w-full rounded-full bg-ivory py-2.5 pl-10 pr-20 text-sm text-ink/80 placeholder:text-muted-ink/70 ring-1 ring-line outline-none transition focus:bg-white focus:ring-2 focus:ring-gold/40"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-ink px-4 py-1.5 text-[12px] font-medium text-white transition-colors hover:bg-gold"
                >
                  Search
                </button>
              </div>
            </form>

            {/* Primary nav moved to the category bar — second row below */}

            {/* Right side actions */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Trade desk — lg+ */}
              <a
                href={telHref}
                className="hidden xl:flex items-center gap-2 pr-1"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-champagne text-gold ring-1 ring-gold-pale">
                  <Phone className="h-4 w-4" />
                </span>
                <span className="leading-tight">
                  <span className="block text-[9px] font-semibold uppercase tracking-[0.16em] text-muted-ink/70">
                    Trade Desk
                  </span>
                  <span className="block text-[12.5px] font-semibold text-ink">
                    {phoneDisplay}
                  </span>
                </span>
              </a>

              <span className="hidden xl:block h-7 w-px bg-line" />

              {/* WhatsApp — sm+ */}
              <a
                href={waLink()}
                target="_blank"
                rel="noreferrer"
                aria-label="Chat on WhatsApp"
                className="hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-full text-emerald-600 ring-1 ring-line transition-colors hover:bg-emerald-50 hover:ring-emerald-200"
              >
                <MessageCircle className="h-[18px] w-[18px]" />
              </a>

              {/* Search toggle — mobile only */}
              <button
                type="button"
                onClick={() => setSearchOpen((v) => !v)}
                aria-label={searchOpen ? "Close search" : "Search catalogue"}
                aria-expanded={searchOpen}
                className={`md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full ring-1 transition-colors active:scale-95 ${
                  searchOpen
                    ? "bg-champagne text-gold ring-gold-pale"
                    : "text-ink ring-line hover:bg-ivory"
                }`}
              >
                {searchOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Search className="h-5 w-5" />
                )}
              </button>

              {retailer ? (
                /* Signed-in retailer — account dropdown */
                <div className="relative" ref={profileRef}>
                  <button
                    type="button"
                    onClick={() => setProfileOpen((v) => !v)}
                    aria-haspopup="true"
                    aria-expanded={profileOpen}
                    className="inline-flex items-center gap-2 rounded-full py-1 pl-1 pr-1.5 ring-1 ring-line transition-colors hover:bg-ivory sm:pr-2.5"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-[12px] font-semibold text-gold-bright">
                      {initialsOf(retailer.name)}
                    </span>
                    <span className="hidden max-w-[130px] truncate text-[12.5px] font-semibold text-ink lg:block">
                      {retailer.businessName || retailer.name}
                    </span>
                    <ChevronDown
                      className={`hidden h-3.5 w-3.5 text-muted-ink/70 transition-transform sm:block ${
                        profileOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <AnimatePresence>
                    {profileOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ duration: 0.16 }}
                        className="absolute right-0 top-[calc(100%+10px)] z-50 w-60 overflow-hidden rounded-xl bg-white p-1.5 ring-1 ring-line shadow-[0_24px_48px_-20px_rgba(15,23,42,0.3)]"
                      >
                        <div className="px-3 py-2.5">
                          <div className="truncate text-[13px] font-semibold text-ink">
                            {retailer.name}
                          </div>
                          <div className="truncate text-[11.5px] text-muted-ink">
                            {retailer.email}
                          </div>
                        </div>
                        <div className="h-px bg-champagne/70" />
                        <div className="py-1">
                          {PROFILE_LINKS.map((l) => (
                            <button
                              key={l.to}
                              type="button"
                              onClick={() => {
                                setProfileOpen(false);
                                navigate(l.to);
                              }}
                              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-muted-ink transition-colors hover:bg-champagne hover:text-gold"
                            >
                              <l.icon className="h-4 w-4 text-gold" />
                              {l.label}
                            </button>
                          ))}
                        </div>
                        <div className="h-px bg-champagne/70" />
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="mt-1 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-rose-600 transition-colors hover:bg-rose-50"
                        >
                          <LogOut className="h-4 w-4" />
                          Sign out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                /* Guest — single account menu (Sign in + Register) */
                <div className="relative" ref={profileRef}>
                  <button
                    type="button"
                    onClick={() => setProfileOpen((v) => !v)}
                    aria-haspopup="true"
                    aria-expanded={profileOpen}
                    aria-label="Account"
                    className="inline-flex items-center gap-2 rounded-full py-1 pl-1 pr-1.5 ring-1 ring-line transition-colors hover:bg-ivory sm:pr-2.5"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-gold-bright">
                      <UserRound className="h-[18px] w-[18px]" />
                    </span>
                    <span className="hidden text-[12.5px] font-semibold text-ink lg:block">
                      Account
                    </span>
                    <ChevronDown
                      className={`hidden h-3.5 w-3.5 text-muted-ink/70 transition-transform sm:block ${
                        profileOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <AnimatePresence>
                    {profileOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ duration: 0.16 }}
                        className="absolute right-0 top-[calc(100%+10px)] z-50 w-64 overflow-hidden rounded-xl bg-white p-1.5 ring-1 ring-line shadow-[0_24px_48px_-20px_rgba(15,23,42,0.3)]"
                      >
                        <div className="px-3 py-2.5">
                          <div className="text-[13px] font-semibold text-ink">
                            Trade account
                          </div>
                          <div className="text-[11.5px] text-muted-ink">
                            Sign in or register your business
                          </div>
                        </div>
                        <div className="h-px bg-champagne/70" />
                        <div className="space-y-1.5 p-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setProfileOpen(false);
                              navigate("/register");
                            }}
                            className="flex w-full items-center justify-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-gold"
                          >
                            Register as Retailer
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setProfileOpen(false);
                              navigate("/login");
                            }}
                            className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-medium text-ink/80 ring-1 ring-line transition-colors hover:bg-ivory"
                          >
                            <LogIn className="h-4 w-4 text-gold" />
                            Sign in
                          </button>
                        </div>
                        <div className="h-px bg-champagne/70" />
                        <div className="px-3 py-2 text-[11px] text-muted-ink/70">
                          Trade-only · KYC approved within 24 hrs
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              <button
                type="button"
                onClick={() => setOpen(true)}
                className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-full ring-1 ring-line text-ink hover:bg-ivory active:scale-95 transition-transform shrink-0"
                aria-label="Open menu"
                aria-expanded={open}
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </nav>
        </div>

        {/* ─── Mobile search row — expandable ──────────────────────────── */}
        <AnimatePresence initial={false}>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="md:hidden overflow-hidden border-t border-champagne/70"
            >
              <form
                onSubmit={submitSearch}
                className="px-4 py-3 sm:px-6"
              >
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-ink/70" />
                  <input
                    autoFocus
                    type="text"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder="Search designs, category or SKU…"
                    className="w-full rounded-full bg-ivory py-2.5 pl-10 pr-[88px] text-sm text-ink/80 placeholder:text-muted-ink/70 ring-1 ring-line outline-none transition focus:bg-white focus:ring-2 focus:ring-gold/40"
                  />
                  <button
                    type="submit"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-ink px-4 py-1.5 text-[12px] font-medium text-white transition-colors hover:bg-gold"
                  >
                    Search
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ─── Category bar — desktop second row ───────────────────────── */}
        <div className="hidden lg:block border-t border-champagne/70">
          <div className="mx-auto w-full px-5 sm:px-10 lg:px-15">
            <ul
              ref={menuRef}
              className="flex h-[52px] items-center justify-start gap-0.5 overflow-x-auto overflow-y-hidden [scrollbar-width:none] xl:gap-0.5 [&::-webkit-scrollbar]:hidden xl:[&>li:first-child]:ml-auto xl:[&>li:last-child]:mr-auto"
            >
              {/* All jewellery */}
              <li
                onMouseEnter={() => {
                  setMegaSlug(activeCategory || categories[0]?.slug || null);
                  openMenu("jewellery");
                }}
                onMouseLeave={scheduleCloseMenu}
              >
                <Link
                  to="/catalogue"
                  onClick={() => setActiveMenu(null)}
                  className={barItemClass(onCatalogue && !activeCategory)}
                  aria-haspopup="true"
                  aria-expanded={activeMenu === "jewellery"}
                >
                  <Layers
                    className={barIconClass(onCatalogue && !activeCategory)}
                  />
                  Catalogue
                </Link>
              </li>

              {/* Categories */}
              {categories.map((cat) => {
                const Icon = CATEGORY_ICON[cat.slug];
                const isActive = activeCategory === cat.slug;
                return (
                  <li
                    key={cat.slug}
                    onMouseEnter={() => {
                      setMegaSlug(cat.slug);
                      openMenu("jewellery");
                    }}
                    onMouseLeave={scheduleCloseMenu}
                  >
                    <Link
                      to={`/catalogue/${cat.slug}`}
                      onClick={() => setActiveMenu(null)}
                      className={barItemClass(isActive || (activeMenu === "jewellery" && megaSlug === cat.slug))}
                      aria-haspopup="true"
                      aria-expanded={activeMenu === "jewellery" && megaSlug === cat.slug}
                    >
                      {Icon && <Icon className={barIconClass(isActive)} />}
                      {cat.name}
                    </Link>
                  </li>
                );
              })}

              {/* Collections — keeps the mega-menu dropdown */}
              <li
                className="relative"
                onMouseEnter={() => openMenu("collections")}
                onMouseLeave={scheduleCloseMenu}
              >
                <NavLink
                  to="/collections"
                  onClick={() => setActiveMenu(null)}
                  className={barItemClass(
                    location.pathname.startsWith("/collections")
                  )}
                  aria-haspopup="true"
                  aria-expanded={activeMenu === "collections"}
                >
                  <Sparkles
                    className={barIconClass(
                      location.pathname.startsWith("/collections")
                    )}
                  />
                  Collections
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-gold/80 transition-transform duration-300 ${
                      activeMenu === "collections"
                        ? "rotate-180 text-gold"
                        : ""
                    }`}
                  />
                </NavLink>
                <AnimatePresence>
                  {activeMenu === "collections" && (
                    <CollectionsMegaMenu
                      categories={categories}
                      onClose={() => setActiveMenu(null)}
                    />
                  )}
                </AnimatePresence>
              </li>

              {/* Contact */}
              <li>
                <NavLink
                  to="/contact"
                  onClick={() => setActiveMenu(null)}
                  className={barItemClass(
                    location.pathname.startsWith("/contact")
                  )}
                >
                  <Phone
                    className={barIconClass(
                      location.pathname.startsWith("/contact")
                    )}
                  />
                  Contact
                </NavLink>
              </li>
            </ul>
          </div>
        </div>
        <AnimatePresence>
          {activeMenu === "jewellery" && categories.length > 0 && (
            <JewelleryMegaMenu
              categories={categories}
              purities={purities}
              slug={megaSlug}
              setSlug={setMegaSlug}
              onClose={() => setActiveMenu(null)}
              onMouseEnter={() => openMenu("jewellery")}
              onMouseLeave={scheduleCloseMenu}
            />
          )}
        </AnimatePresence>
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
              className="lg:hidden fixed inset-0 z-50 bg-ink/50 backdrop-blur-sm"
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />

            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="lg:hidden fixed inset-y-0 right-0 z-50 w-full max-w-[360px] bg-ivory shadow-[0_0_60px_-10px_rgba(27,22,17,0.4)] flex flex-col overflow-hidden"
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
            >
              {/* Decorative orbs */}
              <div className="pointer-events-none absolute -top-24 -right-12 h-48 w-48 rounded-full bg-gold-pale/45 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-24 -left-12 h-56 w-56 rounded-full bg-champagne/55 blur-3xl" />

              {/* Drawer Header */}
              <div className="relative flex shrink-0 items-center justify-between gap-3 px-5 py-4 border-b border-line">
                <Link
                  to="/"
                  className="flex items-center gap-2.5"
                  onClick={() => setOpen(false)}
                >
                  <RPGoldMark size={36} />
                  <div className="leading-tight">
                    <GoldWordmark size="text-base" />
                    <div className="text-[9px] uppercase tracking-[0.24em] text-muted-ink mt-0.5">
                      Bullion · Jewellery
                    </div>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white ring-1 ring-line text-ink hover:bg-champagne active:scale-95 transition-transform shrink-0"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Nav links */}
              <nav className="relative min-h-0 flex-1 overflow-y-auto px-3 py-4">
                <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-ink px-3 mb-2">
                  Explore
                </div>
                <ul className="space-y-0.5">
                  {NAV_LINKS.map((link, i) => {
                    if (link.menu) {
                      const isActive = location.pathname.startsWith(link.to);
                      const isExpanded = mobileMenu === link.menu;
                      return (
                        <motion.li
                          key={link.label}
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
                              setMobileMenu((v) =>
                                v === link.menu ? null : link.menu
                              )
                            }
                            aria-expanded={isExpanded}
                            className={`w-full flex items-center justify-between px-3 py-3 rounded-xl text-[15px] font-medium transition-colors ${
                              isActive
                                ? "bg-white ring-1 ring-gold-pale text-gold shadow-sm"
                                : "text-ink/80 hover:bg-ivory active:bg-white/85"
                            }`}
                          >
                            <span className="flex items-center gap-3">
                              <span
                                className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                                  isActive
                                    ? "bg-gradient-to-br from-gold-bright to-gold text-white shadow-sm shadow-gold/30"
                                    : "bg-white ring-1 ring-gold-pale/70 text-gold"
                                }`}
                              >
                                <link.icon className="h-4 w-4" />
                              </span>
                              {link.label}
                            </span>
                            <ChevronDown
                              className={`h-4 w-4 transition-all duration-300 ${
                                isExpanded
                                  ? "rotate-180 text-gold"
                                  : isActive
                                  ? "text-gold"
                                  : "text-muted-ink/70"
                              }`}
                            />
                          </button>

                          <AnimatePresence initial={false}>
                            {isExpanded && (
                              <motion.div
                                key={`mobile-${link.menu}-panel`}
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{
                                  duration: 0.3,
                                  ease: [0.22, 1, 0.36, 1],
                                }}
                                className="overflow-hidden"
                              >
                                {link.menu === "categories" ? (
                                  <MobileCategoriesPanel
                                    categories={categories}
                                    onSelect={() => setOpen(false)}
                                  />
                                ) : (
                                  <MobileCollectionsPanel
                                    categories={categories}
                                    onSelect={() => setOpen(false)}
                                  />
                                )}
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
                                ? "bg-white ring-1 ring-gold-pale text-gold shadow-sm"
                                : "text-ink/80 hover:bg-ivory active:bg-white/85"
                            }`
                          }
                        >
                          {({ isActive }) => (
                            <>
                              <span className="flex items-center gap-3">
                                <span
                                  className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                                    isActive
                                      ? "bg-gradient-to-br from-gold-bright to-gold text-white shadow-sm shadow-gold/30"
                                      : "bg-white ring-1 ring-gold-pale/70 text-gold"
                                  }`}
                                >
                                  <link.icon className="h-4 w-4" />
                                </span>
                                {link.label}
                              </span>
                              <ChevronRight
                                className={`h-4 w-4 transition-colors ${
                                  isActive ? "text-gold" : "text-muted-ink/70"
                                }`}
                              />
                            </>
                          )}
                        </NavLink>
                      </motion.li>
                    );
                  })}
                </ul>

                <div className="mt-6 text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-ink px-3 mb-2">
                  Quick actions
                </div>
                <ul className="space-y-0.5">
                  <li>
                    <a
                      href={waLink()}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between px-3 py-3 rounded-xl text-[15px] font-medium text-ink/80 hover:bg-ivory active:bg-white/85 transition-colors"
                    >
                      <span className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 ring-1 ring-emerald-200 text-emerald-700">
                          <MessageCircle className="h-4 w-4" />
                        </span>
                        WhatsApp Desk
                      </span>
                      <ChevronRight className="h-4 w-4 text-muted-ink/70" />
                    </a>
                  </li>
                  <li>
                    <a
                      href={telHref}
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between px-3 py-3 rounded-xl text-[15px] font-medium text-ink/80 hover:bg-ivory active:bg-white/85 transition-colors"
                    >
                      <span className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-champagne ring-1 ring-gold-pale text-gold">
                          <Phone className="h-4 w-4" />
                        </span>
                        Call · {phoneDisplay}
                      </span>
                      <ChevronRight className="h-4 w-4 text-muted-ink/70" />
                    </a>
                  </li>
                </ul>
              </nav>

              {/* Sticky footer CTAs */}
              <div className="relative shrink-0 px-5 py-4 border-t border-line bg-ivory space-y-2">
                {retailer ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        navigate("/portal/dashboard");
                      }}
                      className="btn-gold w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-white"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      My Dashboard
                    </button>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white/85 ring-1 ring-line hover:bg-white active:bg-white px-4 py-3 text-sm font-medium text-ink/80 transition-colors"
                    >
                      <LogOut className="h-4 w-4 text-rose-500" />
                      Sign out
                    </button>
                  </>
                ) : (
                  <>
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
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white/85 ring-1 ring-line hover:bg-white active:bg-white px-4 py-3 text-sm font-medium text-ink/80 transition-colors"
                    >
                      <LogIn className="h-4 w-4 text-gold" />
                      Sign in
                    </button>
                  </>
                )}
                <div className="pt-1 text-center text-[10px] text-muted-ink">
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
// MOBILE CATEGORIES PANEL — inline accordion content for the drawer
// ═══════════════════════════════════════════════════════════════════════════

function MobileCategoriesPanel({ categories, onSelect }) {
  return (
    <div className="relative mt-1.5 mb-1 mx-1 space-y-1.5 rounded-xl bg-gradient-to-br from-white/85 via-white/70 to-champagne/60 p-2.5 ring-1 ring-gold-pale/70 shadow-[0_10px_30px_-15px_rgba(80,60,20,0.25)]">
      {categories.length === 0 && (
        <div className="px-2 py-3 text-center text-[12px] text-muted-ink">
          Categories are loading…
        </div>
      )}
      {categories.map((cat) => {
        const image = categoryImage(cat);
        return (
          <div
            key={cat.slug}
            className="rounded-lg bg-white/85 p-2 ring-1 ring-gold-pale/60"
          >
            <Link
              to={`/catalogue/${cat.slug}`}
              onClick={onSelect}
              className="group flex items-center gap-2.5"
            >
              <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-md ring-1 ring-gold-pale/60">
                <img
                  src={image}
                  alt={cat.name}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="marcellus text-[13px] leading-tight text-ink">
                  {cat.name}
                </div>
                {cat.productCount > 0 && (
                  <div className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-gold">
                    {fmtCount(cat.productCount)}
                  </div>
                )}
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-ink/70 group-active:text-gold" />
            </Link>
          </div>
        );
      })}

      <Link
        to="/catalogue"
        onClick={onSelect}
        className="flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-gold-bright via-gold to-gold px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-ink shadow-[0_8px_20px_-8px_rgba(212,160,23,0.6)] hover:from-gold-pale hover:via-gold-bright hover:to-gold"
      >
        Browse Full Catalogue
        <ArrowUpRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// COLLECTIONS MEGA MENU — luxe dropdown panel (desktop only)
// ═══════════════════════════════════════════════════════════════════════════

const ROMAN_NUMERALS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

function CollectionsMegaMenu({ categories, onClose }) {
  const featuredImage = FALLBACK_PREVIEW;

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="fixed inset-x-0 top-[120px] z-50 border-b border-line bg-white shadow-[0_26px_44px_-26px_rgba(15,23,42,0.3)]"
      role="menu"
    >
      <div className="mx-auto w-full px-5 sm:px-10 lg:px-15 py-7">
        <div className="grid grid-cols-12 gap-7">
          {/* Shop by House */}
          <div className="col-span-6">
            <div className="mb-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
              Shop by House
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {categories.map((cat) => {
                const image = categoryImage(cat);
                return (
                  <Link
                    key={cat.slug}
                    to={`/catalogue/${cat.slug}`}
                    onClick={onClose}
                    className="group flex items-center gap-3 rounded-xl p-2 ring-1 ring-line transition-colors hover:bg-champagne/50 hover:ring-gold-pale"
                  >
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-champagne/70">
                      <img
                        src={image}
                        alt={cat.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-[13px] font-semibold text-ink transition-colors group-hover:text-gold">
                        {cat.name}
                      </div>
                      <div className="text-[11px] text-muted-ink">
                        {fmtCount(cat.productCount || 0)}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Curated Editorials */}
          <div className="col-span-3">
            <div className="mb-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
              Curated Editorials
            </div>
            <div className="space-y-1">
              {COLLECTION_EDITS.map((ed) => (
                <Link
                  key={ed.slug}
                  to={ed.to}
                  onClick={onClose}
                  className="group flex items-center gap-3 rounded-xl px-2.5 py-2 transition-colors hover:bg-champagne/50"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-champagne text-gold ring-1 ring-champagne transition-colors group-hover:bg-gold group-hover:text-white group-hover:ring-gold">
                    <ed.icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-semibold text-ink transition-colors group-hover:text-gold">
                      {ed.label}
                    </div>
                    <div className="truncate text-[11px] text-muted-ink">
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
              className="group relative block h-full min-h-[210px] overflow-hidden rounded-xl ring-1 ring-line"
            >
              <img
                src={featuredImage}
                alt="Bridal Heritage collection"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-ink/45" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-pale">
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
        <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-4">
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-ink/70">
            Est. 1998 · BIS Hallmarked · HUID Tagged
          </div>
          <Link
            to="/collections"
            onClick={onClose}
            className="group inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-ink transition-colors hover:text-gold"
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

function MobileCollectionsPanel({ categories, onSelect }) {
  const featuredImage = FALLBACK_PREVIEW;

  return (
    <div className="relative mt-1.5 mb-1 mx-1 rounded-xl bg-gradient-to-br from-white/85 via-white/70 to-champagne/60 ring-1 ring-gold-pale/70 p-2.5 shadow-[0_10px_30px_-15px_rgba(80,60,20,0.25)] overflow-hidden">
      {/* Decorative orbs */}
      <div className="pointer-events-none absolute -top-12 -right-8 h-28 w-28 rounded-full bg-gold-pale/35 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-12 -left-8 h-28 w-28 rounded-full bg-champagne/45 blur-2xl" />

      {/* Featured banner */}
      <Link
        to="/collections"
        onClick={onSelect}
        className="group relative block rounded-lg overflow-hidden ring-1 ring-gold-pale/60 shadow-[0_12px_30px_-12px_rgba(80,60,20,0.4)]"
      >
        <div className="relative aspect-[16/8]">
          <img
            src={featuredImage}
            alt="Bridal Heritage"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1100ms] group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
          <div className="pointer-events-none absolute inset-1.5 ring-1 ring-gold-pale/40 rounded-md" />

          <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-white/15 backdrop-blur px-1.5 py-0.5 text-[8.5px] font-semibold uppercase tracking-[0.2em] text-gold-pale ring-1 ring-white/20">
            <Sparkles className="h-2.5 w-2.5" />
            Featured
          </span>

          <div className="absolute bottom-2 left-2.5 right-2.5">
            <div className="h-px w-7 bg-gold-pale/90 mb-1.5" />
            <div className="marcellus italic text-[16px] text-white leading-tight drop-shadow">
              Bridal Heritage
            </div>
            <div className="mt-0.5 text-[9px] uppercase tracking-[0.22em] text-gold-pale/95">
              Spring · 2026
            </div>
          </div>
        </div>
      </Link>

      {/* Houses list */}
      <div className="relative mt-3 flex items-center gap-2 px-0.5">
        <span className="text-[9px] font-semibold uppercase tracking-[0.22em] text-muted-ink">
          By House
        </span>
        <span className="h-px flex-1 bg-gradient-to-r from-gold-pale/60 to-transparent" />
      </div>

      <div className="relative mt-2 grid grid-cols-2 gap-1.5">
        {categories.map((cat, idx) => {
          const image = categoryImage(cat);
          const numeral = ROMAN_NUMERALS[idx] || `${idx + 1}`;
          return (
            <Link
              key={cat.slug}
              to={`/catalogue/${cat.slug}`}
              onClick={onSelect}
              className="group relative flex items-center gap-2 rounded-lg bg-white/85 ring-1 ring-gold-pale/60 p-1.5 active:bg-white active:ring-gold-pale transition-all"
            >
              <div className="relative h-10 w-10 shrink-0 rounded-md overflow-hidden ring-1 ring-gold-pale/60">
                <img
                  src={image}
                  alt={cat.name}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                <span className="absolute top-0 left-1 marcellus italic text-[10px] text-white/95 leading-none drop-shadow">
                  {numeral}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="marcellus text-[12.5px] text-ink leading-tight truncate">
                  {cat.name}
                </div>
                <div className="text-[9px] uppercase tracking-[0.16em] text-gold font-semibold mt-0.5">
                  {fmtCount(cat.productCount || 0)}
                </div>
              </div>
              <ChevronRight className="h-3.5 w-3.5 text-muted-ink/70 group-active:text-gold shrink-0" />
            </Link>
          );
        })}
      </div>

      {/* Editorials */}
      <div className="relative mt-3 flex items-center gap-2 px-0.5">
        <span className="text-[9px] font-semibold uppercase tracking-[0.22em] text-muted-ink">
          Editorials
        </span>
        <span className="h-px flex-1 bg-gradient-to-r from-gold-pale/60 to-transparent" />
      </div>

      <div className="relative mt-2 grid grid-cols-2 gap-1.5">
        {COLLECTION_EDITS.map((ed) => (
          <Link
            key={ed.slug}
            to={ed.to}
            onClick={onSelect}
            className="group flex items-center gap-2 rounded-lg bg-ivory ring-1 ring-champagne px-2 py-1.5 active:bg-white active:ring-gold-pale transition-all"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-champagne to-gold-pale ring-1 ring-gold-pale/50 text-gold group-active:from-gold-pale group-active:to-gold group-active:text-white transition-colors">
              <ed.icon className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0">
              <div className="marcellus text-[11.5px] text-ink truncate leading-tight">
                {ed.label}
              </div>
              <div className="text-[9px] text-muted-ink truncate">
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
        className="relative mt-3 flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-gold-bright via-gold to-gold hover:from-gold-pale hover:via-gold-bright hover:to-gold px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-ink shadow-[0_8px_20px_-8px_rgba(212,160,23,0.6)] transition-all"
      >
        View All Collections
        <ArrowUpRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// JEWELLERY MEGA MENU — opens from "Catalogue" and every category in the bar.
// Left: categories (hover to switch) · middle: styles · right: live products.
// ═══════════════════════════════════════════════════════════════════════════

// Products per category, fetched once per session and shared across opens.
const megaProductCache = new Map();

function useMegaProducts(slug) {
  const [state, setState] = useState(() => megaProductCache.get(slug) || null);

  useEffect(() => {
    const cached = megaProductCache.get(slug);
    if (cached) {
      setState(cached);
      return;
    }
    let active = true;
    setState(null);
    publicCatalogueApi
      .list({ category: slug, limit: 3, page: 1 })
      .then((d) => d?.data || [])
      .catch(() => [])
      .then((rows) => {
        megaProductCache.set(slug, rows);
        if (active) setState(rows);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  return state; // null while loading
}

function MegaProductCard({ product, onClose }) {
  const [failed, setFailed] = useState(false);
  const fv = product.firstVariant;
  const weight = Number(fv?.grossWeight);
  return (
    <Link
      to={`/catalogue/${product.slug || product.sku}`}
      onClick={onClose}
      className="group block min-w-0"
    >
      <div className="relative aspect-square overflow-hidden rounded-xl bg-champagne ring-1 ring-line">
        {product.image && !failed ? (
          <img
            src={product.image}
            alt={product.altText || product.name}
            loading="lazy"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <ProductPlaceholder category={product.category?.name} sku={product.sku} />
        )}
      </div>
      <div className="mt-2.5 truncate text-[13px] font-medium text-ink transition-colors group-hover:text-gold">
        {product.name}
      </div>
      <div className="mt-0.5 truncate text-[11.5px] text-muted-ink">
        {[
          product.sku,
          fv?.purityName,
          Number.isFinite(weight) && weight > 0 ? `${weight.toFixed(2)} g` : null,
        ]
          .filter(Boolean)
          .join(" · ")}
      </div>
    </Link>
  );
}

function JewelleryMegaMenu({ categories, purities, slug, setSlug, onClose, onMouseEnter, onMouseLeave }) {
  const cat = categories.find((c) => c.slug === slug) || categories[0];
  const image = categoryImage(cat);
  const products = useMegaProducts(cat.slug);
  const lower = cat.name.toLowerCase();

  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className="fixed inset-x-0 top-[120px] z-50 hidden border-y border-line bg-white shadow-[0_30px_50px_-30px_rgba(27,22,17,0.35)] lg:block"
      role="menu"
    >
      <div className="mx-auto grid max-h-[calc(100vh-140px)] w-full grid-cols-12 gap-8 overflow-y-auto px-5 py-8 sm:px-10 lg:px-15">
        {/* Categories */}
        <div className="col-span-3 border-r border-line pr-6">
          <div className="mb-3 text-[11px] font-medium uppercase tracking-[0.24em] text-gold">
            Shop by category
          </div>
          <ul className="space-y-0.5">
            {categories.map((c) => {
              const on = c.slug === cat.slug;
              return (
                <li key={c.slug}>
                  <Link
                    to={`/catalogue/${c.slug}`}
                    onMouseEnter={() => setSlug(c.slug)}
                    onFocus={() => setSlug(c.slug)}
                    onClick={onClose}
                    className={`group flex items-center justify-between gap-3 rounded-lg px-3 py-2 transition-colors ${
                      on ? "bg-ivory text-gold" : "text-ink hover:bg-ivory"
                    }`}
                  >
                    <span className="marcellus truncate text-[16px]">{c.name}</span>
                    <span className="flex shrink-0 items-center gap-1.5">
                      {c.productCount > 0 && (
                        <span className="text-[11px] tabular-nums text-muted-ink/80">
                          {c.productCount}
                        </span>
                      )}
                      <ChevronRight
                        className={`h-4 w-4 transition-all ${
                          on ? "translate-x-0 opacity-100" : "-translate-x-1 opacity-0 group-hover:opacity-60"
                        }`}
                      />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link
            to="/catalogue"
            onClick={onClose}
            className="mt-4 inline-flex items-center gap-1.5 px-3 text-[12px] font-medium uppercase tracking-[0.14em] text-ink underline decoration-gold/50 underline-offset-[6px] transition-colors hover:text-gold"
          >
            Full catalogue
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Purity + weight shortcuts, scoped to the hovered category */}
        <div className="col-span-2">
          {purities.length > 0 && (
            <>
              <div className="mb-3 text-[11px] font-medium uppercase tracking-[0.24em] text-gold">
                Shop by purity
              </div>
              <ul className="mb-6 space-y-1">
                {purities.map((p) => (
                  <li key={p.slug}>
                    <Link
                      to={`/catalogue/${cat.slug}?purity=${encodeURIComponent(p.slug)}`}
                      onClick={onClose}
                      className="block py-1 text-[14px] text-muted-ink transition-colors hover:text-gold"
                    >
                      {p.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
          <div className="mb-3 text-[11px] font-medium uppercase tracking-[0.24em] text-gold">
            Shop by weight
          </div>
          <ul className="space-y-1">
            {WEIGHT_PRESETS.map((w) => {
              const qs = new URLSearchParams();
              if (w.min != null) qs.set("minWeight", String(w.min));
              if (w.max != null) qs.set("maxWeight", String(w.max));
              return (
                <li key={w.key}>
                  <Link
                    to={`/catalogue/${cat.slug}?${qs.toString()}`}
                    onClick={onClose}
                    className="block py-1 text-[14px] text-muted-ink transition-colors hover:text-gold"
                  >
                    {w.label}
                  </Link>
                </li>
              );
            })}
            <li>
              <Link
                to={`/catalogue/${cat.slug}`}
                onClick={onClose}
                className="mt-2 inline-flex items-center gap-1 py-1.5 text-[14px] font-medium text-ink transition-colors hover:text-gold"
              >
                All {lower}
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </li>
          </ul>
        </div>

        {/* Live picks + category banner */}
        <div className="col-span-7 grid grid-cols-4 gap-5">
          <Link
            to={`/catalogue/${cat.slug}`}
            onClick={onClose}
            className="group relative col-span-1 overflow-hidden rounded-xl bg-champagne"
          >
            <img
              src={image}
              alt={cat.name}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4">
              <div className="text-[10px] font-medium uppercase tracking-[0.22em] text-gold-pale">
                {cat.productCount > 0 ? fmtCount(cat.productCount) : "BIS hallmarked"}
              </div>
              <div className="mt-1 marcellus text-[20px] leading-tight text-white">
                {cat.name}
              </div>
              <span className="mt-2 inline-flex items-center gap-1 text-[12px] font-medium text-white/85">
                Shop now
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </div>
          </Link>

          <div className="col-span-3">
            <div className="mb-3 text-[11px] font-medium uppercase tracking-[0.24em] text-gold">
              Trending in {cat.name}
            </div>
            <div className="grid grid-cols-3 gap-5">
              {products === null
                ? Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="animate-pulse">
                      <div className="aspect-square rounded-xl bg-champagne" />
                      <div className="mt-2.5 h-3.5 w-3/4 rounded bg-champagne" />
                      <div className="mt-1.5 h-3 w-1/2 rounded bg-champagne" />
                    </div>
                  ))
                : products.length === 0
                  ? (
                      <div className="col-span-3 flex aspect-[3/1] items-center justify-center rounded-xl border border-dashed border-line text-[13px] text-muted-ink">
                        New {lower} designs are on the way.
                      </div>
                    )
                  : products.map((p) => (
                      <MegaProductCard key={p.id} product={p} onClose={onClose} />
                    ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
