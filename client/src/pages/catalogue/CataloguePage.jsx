import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  SlidersHorizontal,
  X,
  ChevronDown,
  ChevronRight,
  Tag,
  Crown,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  RotateCcw,
  Grid3x3,
  Rows3,
  LayoutGrid,
  Layers,
} from "lucide-react";
import HomeLayout from "../../components/home/HomeLayout";
import CatalogueProductCard from "../../components/catalogue/CatalogueProductCard";
import CompactListCard from "../../components/catalogue/CompactListCard";
import ExclusiveTeaserCard from "../../components/catalogue/ExclusiveTeaserCard";
import {
  CATEGORIES,
  PURITY_OPTIONS,
  SORT_OPTIONS,
  PRODUCTS,
  categoryLabel,
  countByCategory,
} from "../../components/catalogue/_data";

const PER_PAGE_OPTIONS = [12, 24, 48];

export default function CataloguePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Seed filters from URL so /catalogue?category=rings&subcategory=Solitaire
  // lands users on the right view (e.g. linked from the collections page).
  const initialCategory = (() => {
    const raw = searchParams.get("category");
    return raw && CATEGORIES.some((c) => c.id === raw) ? raw : "all";
  })();
  const initialSubcategory = (() => {
    const raw = searchParams.get("subcategory") || "";
    const cat = CATEGORIES.find((c) => c.id === initialCategory);
    return cat?.subs?.includes(raw) ? raw : "";
  })();

  const [category, setCategory] = useState(initialCategory);
  const [subcategory, setSubcategory] = useState(initialSubcategory);
  const [purity, setPurity] = useState("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [view, setView] = useState("grid"); // grid | list
  const [perPage, setPerPage] = useState(12);
  const [page, setPage] = useState(1);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  // Reset to page 1 when filters change
  useEffect(() => {
    setPage(1);
  }, [category, subcategory, purity, search, sort, perPage]);

  // Keep URL in sync with category / subcategory so filtered views are shareable
  useEffect(() => {
    const next = new URLSearchParams(searchParams);
    if (category === "all") next.delete("category");
    else next.set("category", category);
    if (subcategory) next.set("subcategory", subcategory);
    else next.delete("subcategory");
    if (next.toString() !== searchParams.toString()) {
      setSearchParams(next, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, subcategory]);

  // Lock body when drawer open
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  const filtered = useMemo(() => {
    let list = PRODUCTS;
    if (category !== "all") list = list.filter((p) => p.category === category);
    if (subcategory) list = list.filter((p) => p.subcategory === subcategory);
    if (purity !== "all") list = list.filter((p) => p.purity === purity);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.subcategory.toLowerCase().includes(q)
      );
    }
    const sorted = [...list];
    if (sort === "name-asc")
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    else if (sort === "name-desc")
      sorted.sort((a, b) => b.name.localeCompare(a.name));
    else if (sort === "weight-asc")
      sorted.sort((a, b) => a.weight - b.weight);
    else if (sort === "weight-desc")
      sorted.sort((a, b) => b.weight - a.weight);
    else sorted.sort((a, b) => b.addedAt.localeCompare(a.addedAt));
    return sorted;
  }, [category, subcategory, purity, search, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const visible = filtered.slice((page - 1) * perPage, page * perPage);

  const subcatList = useMemo(() => {
    const cat = CATEGORIES.find((c) => c.id === category);
    return cat?.subs || [];
  }, [category]);

  const activeChips = [];
  if (category !== "all")
    activeChips.push({
      key: "cat",
      label: categoryLabel(category),
      onClear: () => {
        setCategory("all");
        setSubcategory("");
      },
    });
  if (subcategory)
    activeChips.push({
      key: "sub",
      label: subcategory,
      onClear: () => setSubcategory(""),
    });
  if (purity !== "all")
    activeChips.push({
      key: "pur",
      label: purity,
      onClear: () => setPurity("all"),
    });
  if (search.trim())
    activeChips.push({
      key: "q",
      label: `"${search.trim()}"`,
      onClear: () => setSearch(""),
    });

  const resetAll = () => {
    setCategory("all");
    setSubcategory("");
    setPurity("all");
    setSearch("");
    setSort("newest");
  };

  const filterPayload = {
    category,
    subcategory,
    purity,
    subcatList,
    setCategory,
    setSubcategory,
    setPurity,
  };

  return (
    <HomeLayout>
      {/* ─── Header strip ─── */}
      <section className="relative pt-28 sm:pt-32 lg:pt-36 pb-5 sm:pb-6 lg:pb-8">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-32 -left-32 h-[36rem] w-[36rem] rounded-full bg-sky-300/30 blur-3xl float-orb-slow" />
          <div className="absolute top-1/3 -right-24 h-[28rem] w-[28rem] rounded-full bg-amber-200/30 blur-3xl" />
        </div>

        <div className="mx-auto w-full max-w-[1600px] px-3 sm:px-5 lg:px-8 2xl:px-12">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-[11px] sm:text-[12px] text-slate-500 mb-3"
          >
            <Link to="/" className="hover:text-amber-700 transition-colors">
              Home
            </Link>
            <ChevronRight className="h-3 w-3 text-slate-400" />
            <span className="text-slate-700 font-medium">Catalogue</span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 lg:gap-8">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
            >
              <div className="inline-flex items-center gap-2 rounded-full glass-soft px-3 py-1 text-[11px] font-medium text-amber-700 mb-3">
                <Tag className="h-3 w-3" />
                Public Catalogue · Open to all
              </div>
              <h1 className="marcellus text-3xl sm:text-4xl lg:text-5xl text-slate-800 leading-[1.15]">
                Browse our{" "}
                <span className="gold-shimmer italic">public collection.</span>
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12.5px] sm:text-[13px] text-slate-600">
                <span>
                  <span className="font-semibold text-slate-800">
                    {PRODUCTS.length}+
                  </span>{" "}
                  designs
                </span>
                <span className="text-slate-300">·</span>
                <span>
                  <span className="font-semibold text-slate-800">
                    {CATEGORIES.length}
                  </span>{" "}
                  categories
                </span>
                <span className="text-slate-300">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 blink-dot" />
                  <span className="text-emerald-700 font-medium">
                    Live · updated daily
                  </span>
                </span>
              </div>
            </motion.div>

            {/* Retailer CTA — compact card */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="hidden lg:flex shrink-0 items-center gap-3 rounded-2xl glass-premium gold-edge px-4 py-3"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-amber-600 text-white shadow-md shadow-amber-500/30">
                <Crown className="h-5 w-5" />
              </div>
              <div className="leading-tight">
                <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-700">
                  Unlock 800+ exclusive SKUs
                </div>
                <div className="text-[12px] text-slate-600">
                  Polki · Antique · Bridal — KYC in 24 hrs
                </div>
              </div>
              <Link
                to="/register"
                className="btn-gold inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium text-white whitespace-nowrap"
              >
                Register
                <ArrowRight className="h-3 w-3" />
              </Link>
            </motion.div>
          </div>

        </div>
      </section>

      {/* ─── Search + sort + view + filter bar (sticky) ─── */}
      <section className="sticky top-[68px] sm:top-[76px] z-20">
        <div className="mx-auto w-full max-w-[1600px] px-3 sm:px-5 lg:px-8 2xl:px-12 py-2 sm:py-3">
          <div className="flex items-center gap-2 sm:gap-3 rounded-2xl bg-gradient-to-b from-[#eef4fc] to-[#e0ecf8] backdrop-blur-xl ring-1 ring-white shadow-[0_14px_40px_-14px_rgba(56,100,168,0.28)] p-2">
            {/* Search */}
            <div className="relative flex-1 min-w-0">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, SKU, or sub-category…"
                className="w-full rounded-xl bg-white/60 ring-1 ring-slate-200 focus:ring-2 focus:ring-amber-300 focus:bg-white pl-9 pr-9 py-2 sm:py-2.5 text-[14px] text-slate-800 placeholder:text-slate-400 outline-none transition-all"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Result count chip (desktop only, inline) */}
            <div className="hidden lg:inline-flex items-center gap-1.5 rounded-xl bg-amber-50 ring-1 ring-amber-200 px-3 py-2 text-[12px] font-semibold text-amber-800 whitespace-nowrap shrink-0">
              <span className="text-slate-800">{filtered.length}</span>
              <span className="text-amber-700/80">results</span>
            </div>

            {/* View toggle */}
            <div className="hidden sm:inline-flex items-center rounded-xl bg-white/60 ring-1 ring-slate-200 p-0.5 shrink-0">
              <button
                type="button"
                onClick={() => setView("grid")}
                aria-label="Grid view"
                aria-pressed={view === "grid"}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                  view === "grid"
                    ? "bg-white text-amber-700 shadow-sm ring-1 ring-amber-200"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setView("list")}
                aria-label="List view"
                aria-pressed={view === "list"}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                  view === "list"
                    ? "bg-white text-amber-700 shadow-sm ring-1 ring-amber-200"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <Rows3 className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Sort dropdown */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setSortOpen((s) => !s)}
                onBlur={() => setTimeout(() => setSortOpen(false), 150)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/60 ring-1 ring-slate-200 hover:bg-white px-3 py-2 sm:py-2.5 text-[12.5px] font-medium text-slate-700 whitespace-nowrap"
                aria-haspopup="listbox"
                aria-expanded={sortOpen}
              >
                <Layers className="h-3.5 w-3.5 text-amber-600" />
                <span className="hidden sm:inline">
                  {SORT_OPTIONS.find((o) => o.value === sort)?.label}
                </span>
                <span className="sm:hidden">Sort</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${sortOpen ? "rotate-180" : ""}`}
                />
              </button>
              <AnimatePresence>
                {sortOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="absolute right-0 mt-1 w-56 rounded-xl bg-white ring-1 ring-slate-200 shadow-xl shadow-slate-900/10 z-30 overflow-hidden"
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          setSort(opt.value);
                          setSortOpen(false);
                        }}
                        className={`block w-full text-left px-3.5 py-2 text-[13px] transition-colors ${
                          sort === opt.value
                            ? "bg-amber-50 text-amber-800 font-semibold"
                            : "text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile filter trigger */}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden relative inline-flex h-10 items-center gap-1.5 rounded-xl bg-white/60 ring-1 ring-slate-200 hover:bg-white px-3 text-[12.5px] font-medium text-slate-700 shrink-0"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-amber-600" />
              <span className="hidden sm:inline">Filters</span>
              {activeChips.length > 0 && (
                <span className="absolute -top-1 -right-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-500 px-1 text-[9px] font-bold text-white ring-2 ring-white">
                  {activeChips.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* ─── Body ─── */}
      <section className="relative pb-16 sm:pb-20">
        <div className="mx-auto w-full max-w-[1600px] px-3 sm:px-5 lg:px-8 2xl:px-12">
          <div className="grid lg:grid-cols-12 gap-6 lg:gap-8">
            {/* Sidebar — desktop, sticky */}
            <aside className="hidden lg:block lg:col-span-3 xl:col-span-3">
              <div className="sticky top-[180px] max-h-[calc(100vh-200px)] overflow-y-auto pr-1 -mr-1 space-y-4 no-scrollbar">
                <FilterPanel {...filterPayload} />
              </div>
            </aside>

            {/* Main */}
            <main className="lg:col-span-9 xl:col-span-9">
              {/* Active chips + clear-all (mobile shows result count too) */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="lg:hidden text-[13px] text-slate-600">
                  Showing{" "}
                  <span className="font-semibold text-slate-800">
                    {visible.length}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-slate-800">
                    {filtered.length}
                  </span>{" "}
                  products
                </div>
                {activeChips.length > 0 && (
                  <button
                    type="button"
                    onClick={resetAll}
                    className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-amber-700 hover:underline ml-auto"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Clear all filters
                  </button>
                )}
              </div>

              {activeChips.length > 0 && (
                <motion.div
                  layout
                  className="flex flex-wrap items-center gap-2 mb-5"
                >
                  <AnimatePresence>
                    {activeChips.map((chip) => (
                      <motion.span
                        key={chip.key}
                        layout
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.85 }}
                        transition={{ duration: 0.2 }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 ring-1 ring-amber-200 px-2.5 py-1 text-[11.5px] font-medium text-amber-800"
                      >
                        {chip.label}
                        <button
                          type="button"
                          onClick={chip.onClear}
                          className="flex h-3.5 w-3.5 items-center justify-center rounded-full hover:bg-amber-200 transition-colors"
                          aria-label={`Remove ${chip.label} filter`}
                        >
                          <X className="h-2.5 w-2.5" />
                        </button>
                      </motion.span>
                    ))}
                  </AnimatePresence>
                </motion.div>
              )}

              {/* Grid / List / Empty */}
              {visible.length === 0 ? (
                <EmptyState onReset={resetAll} />
              ) : view === "grid" ? (
                <AnimatePresence mode="popLayout">
                  <motion.div
                    layout
                    className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-5"
                  >
                    {visible.map((p) => (
                      <CatalogueProductCard key={p.id} product={p} />
                    ))}
                    {page === 1 && <ExclusiveTeaserCard />}
                  </motion.div>
                </AnimatePresence>
              ) : (
                <AnimatePresence mode="popLayout">
                  <motion.div layout className="space-y-3 sm:space-y-3.5">
                    {visible.map((p) => (
                      <CompactListCard key={p.id} product={p} />
                    ))}
                  </motion.div>
                </AnimatePresence>
              )}

              {/* Pagination + per-page */}
              {visible.length > 0 && (
                <PaginationBar
                  page={page}
                  totalPages={totalPages}
                  perPage={perPage}
                  onPageChange={setPage}
                  onPerPageChange={setPerPage}
                />
              )}
            </main>
          </div>
        </div>
      </section>

      {/* ─── Final CTA banner ─── */}
      {/*  <section className="relative pb-16 sm:pb-20">
        <div className="mx-auto w-full max-w-[1600px] px-3 sm:px-5 lg:px-8 2xl:px-12">
          <div className="relative rounded-3xl glass-premium gold-edge p-6 sm:p-10 overflow-hidden">
            <div className="absolute -top-20 -right-20 h-60 w-60 rounded-full bg-amber-300/40 blur-3xl" />
            <div className="absolute -bottom-16 -left-16 h-52 w-52 rounded-full bg-sky-300/30 blur-3xl" />
            <div className="relative flex flex-col md:flex-row items-start md:items-center gap-6">
              <div className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 to-amber-600 text-white shadow-lg shadow-amber-500/30 shrink-0">
                <Crown className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="marcellus text-2xl sm:text-3xl text-slate-800 leading-snug">
                  Looking for{" "}
                  <span className="gold-shimmer italic">
                    exclusive collections?
                  </span>
                </h3>
                <p className="mt-1.5 text-[13px] sm:text-sm text-slate-600 max-w-xl">
                  Register as a retailer to unlock 800+ exclusive Polki,
                  Antique &amp; Bridal designs plus trade pricing &amp; direct
                  WhatsApp desk.
                </p>
              </div>
              <Link
                to="/register"
                className="btn-gold inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium text-white shrink-0 whitespace-nowrap"
              >
                Register as Retailer
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>*/}

      {/* Mobile filter drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="lg:hidden fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm"
              onClick={() => setDrawerOpen(false)}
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
            >
              <div className="pointer-events-none absolute -top-24 -right-12 h-48 w-48 rounded-full bg-amber-200/40 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-24 -left-12 h-56 w-56 rounded-full bg-sky-200/40 blur-3xl" />

              <div className="relative flex items-center justify-between gap-3 px-5 py-4 border-b border-white/60">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-amber-700" />
                  <span className="marcellus text-lg text-slate-800">
                    Filters
                  </span>
                  {activeChips.length > 0 && (
                    <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-amber-500 px-1.5 text-[10px] font-bold text-white">
                      {activeChips.length}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/80 ring-1 ring-white/80 text-slate-700 hover:bg-white"
                  aria-label="Close filters"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="relative flex-1 overflow-y-auto px-4 py-4">
                <FilterPanel {...filterPayload} />
              </div>

              <div className="relative px-5 py-4 border-t border-white/60 bg-white/30 flex items-center gap-2">
                <button
                  type="button"
                  onClick={resetAll}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/80 ring-1 ring-slate-200 px-4 py-2.5 text-[13px] font-medium text-slate-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="flex-1 btn-gold inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-[13px] font-medium text-white"
                >
                  Show {filtered.length} results
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </HomeLayout>
  );
}

function FilterPanel({
  category,
  subcategory,
  purity,
  subcatList,
  setCategory,
  setSubcategory,
  setPurity,
}) {
  return (
    <div className="space-y-3.5">
      {/* Categories */}
      <FilterCard icon={Grid3x3} title="Category">
        <ul className="space-y-0.5">
          <li>
            <CategoryRow
              active={category === "all"}
              label="All categories"
              count={countByCategory("all")}
              onClick={() => {
                setCategory("all");
                setSubcategory("");
              }}
            />
          </li>
          {CATEGORIES.map((c) => (
            <li key={c.id}>
              <CategoryRow
                active={category === c.id}
                label={c.label}
                count={countByCategory(c.id)}
                onClick={() => {
                  setCategory(c.id);
                  setSubcategory("");
                }}
              />
            </li>
          ))}
        </ul>
      </FilterCard>

      {/* Sub-category — only when a category is selected */}
      {subcatList.length > 0 && (
        <FilterCard icon={Tag} title="Sub-category" count={subcatList.length}>
          <div className="flex flex-wrap gap-1.5">
            <Pill
              active={!subcategory}
              onClick={() => setSubcategory("")}
              label="All"
            />
            {subcatList.map((s) => (
              <Pill
                key={s}
                active={subcategory === s}
                onClick={() => setSubcategory(s)}
                label={s}
              />
            ))}
          </div>
        </FilterCard>
      )}

      {/* Purity */}
      <FilterCard icon={Sparkles} title="Purity">
        <div className="flex flex-wrap gap-1.5">
          {PURITY_OPTIONS.map((p) => (
            <Pill
              key={p.value}
              active={purity === p.value}
              onClick={() => setPurity(p.value)}
              label={p.label}
            />
          ))}
        </div>
      </FilterCard>

      <div className="rounded-2xl bg-gradient-to-br from-amber-100 via-yellow-50 to-amber-50 ring-1 ring-amber-200 p-3.5">
        <div className="flex items-start gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 text-white shrink-0">
            <Crown className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-amber-800 leading-tight">
              Want more designs?
            </div>
            <div className="text-[11px] text-slate-600 mt-0.5">
              800+ exclusive SKUs after KYC approval.
            </div>
            <Link
              to="/register"
              className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 hover:underline"
            >
              Register as Retailer
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function FilterCard({ icon: Icon, title, count, children }) {
  return (
    <div className="rounded-2xl glass-soft p-3.5 sm:p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="inline-flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 ring-1 ring-amber-200 text-amber-700">
            <Icon className="h-3.5 w-3.5" />
          </span>
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-700">
            {title}
          </span>
        </div>
        {count != null && (
          <span className="text-[10px] font-semibold text-slate-400">
            {count}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

function CategoryRow({ active, label, count, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors ${
        active
          ? "bg-white ring-1 ring-amber-300 text-amber-800 shadow-sm"
          : "text-slate-700 hover:bg-white/70"
      }`}
    >
      <span className="truncate">{label}</span>
      <span className="flex items-center gap-1.5 shrink-0">
        <span
          className={`text-[10px] font-semibold rounded px-1.5 py-0.5 transition-colors ${
            active
              ? "bg-amber-100 text-amber-700"
              : "bg-slate-100 text-slate-500 group-hover:bg-amber-50 group-hover:text-amber-700"
          }`}
        >
          {count}
        </span>
        <ChevronRight
          className={`h-3.5 w-3.5 transition-colors ${
            active
              ? "text-amber-500"
              : "text-slate-300 group-hover:text-slate-400"
          }`}
        />
      </span>
    </button>
  );
}

function Pill({ active, onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center rounded-full px-3 py-1 text-[12px] font-medium transition-colors ${
        active
          ? "bg-amber-500 text-white shadow-sm shadow-amber-500/30"
          : "bg-white/80 ring-1 ring-slate-200 text-slate-700 hover:bg-white hover:ring-amber-300"
      }`}
    >
      {label}
    </button>
  );
}

function EmptyState({ onReset }) {
  return (
    <div className="rounded-2xl glass-soft p-10 sm:p-14 text-center">
      <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 ring-1 ring-amber-200 text-amber-700 mb-4">
        <Search className="h-6 w-6" />
      </div>
      <h3 className="marcellus text-xl sm:text-2xl text-slate-800">
        No products match your filters
      </h3>
      <p className="mt-1.5 text-[13px] sm:text-sm text-slate-600 max-w-md mx-auto">
        Try removing a filter, broadening your search term, or browsing all
        public collections.
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-white ring-1 ring-amber-200 hover:bg-amber-50 px-4 py-2 text-[13px] font-semibold text-amber-700"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        Reset all filters
      </button>
    </div>
  );
}

function PaginationBar({
  page,
  totalPages,
  perPage,
  onPageChange,
  onPerPageChange,
}) {
  const pages = [];
  for (let i = 1; i <= totalPages; i++) pages.push(i);

  return (
    <div className="mt-8 flex flex-col-reverse sm:flex-row items-center justify-between gap-4 sm:gap-3">
      {/* Per page */}
      <div className="inline-flex items-center gap-2 text-[12px] text-slate-600">
        <span>Show</span>
        <div className="inline-flex items-center rounded-lg bg-white ring-1 ring-slate-200 p-0.5">
          {PER_PAGE_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => onPerPageChange(opt)}
              className={`px-2.5 py-1 rounded-md text-[11.5px] font-semibold transition-colors ${
                perPage === opt
                  ? "bg-amber-500 text-white shadow-sm shadow-amber-500/30"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
        <span>per page</span>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onPageChange(Math.max(1, page - 1))}
            disabled={page === 1}
            className="inline-flex items-center gap-1 rounded-lg bg-white ring-1 ring-slate-200 hover:bg-amber-50 hover:ring-amber-300 px-3 py-2 text-[12.5px] font-medium text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            aria-label="Previous page"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Previous</span>
          </button>

          <div className="flex items-center gap-1">
            {pages.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => onPageChange(p)}
                aria-current={p === page ? "page" : undefined}
                className={`h-9 min-w-[36px] rounded-lg text-[12.5px] font-semibold transition-colors ${
                  p === page
                    ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-md shadow-amber-500/30"
                    : "bg-white ring-1 ring-slate-200 text-slate-700 hover:bg-amber-50 hover:ring-amber-300"
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onPageChange(Math.min(totalPages, page + 1))}
            disabled={page === totalPages}
            className="inline-flex items-center gap-1 rounded-lg bg-white ring-1 ring-slate-200 hover:bg-amber-50 hover:ring-amber-300 px-3 py-2 text-[12.5px] font-medium text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            aria-label="Next page"
          >
            <span className="hidden sm:inline">Next</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
