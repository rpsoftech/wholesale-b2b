import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams, useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  SlidersHorizontal,
  X,
  ChevronDown,
  ChevronRight,
  ArrowRight,
  ArrowLeft,
  Check,
  Crown,
  LayoutGrid,
  Rows3,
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

const purityCount = (val) =>
  val === "all"
    ? PRODUCTS.length
    : PRODUCTS.filter((p) => p.purity === val).length;

export default function CataloguePage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Category lives in the path: /catalogue/<category> (e.g. /catalogue/pendants).
  // /catalogue with no slug = the full catalogue ("all").
  const slugCategory =
    slug && CATEGORIES.some((c) => c.id === slug) ? slug : "all";

  // Sub-category stays a query param: /catalogue/pendants?subcategory=Solitaire
  const initialSubcategory = (() => {
    const raw = searchParams.get("subcategory") || "";
    const cat = CATEGORIES.find((c) => c.id === slugCategory);
    return cat?.subs?.includes(raw) ? raw : "";
  })();

  const [category, setCategory] = useState(slugCategory);
  const [subcategory, setSubcategory] = useState(initialSubcategory);
  const [purity, setPurity] = useState("all");
  const [sort, setSort] = useState("newest");
  const [view, setView] = useState("grid"); // grid | list
  const [perPage, setPerPage] = useState(12);
  const [page, setPage] = useState(1);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  // Reset to page 1 when filters change
  useEffect(() => {
    setPage(1);
  }, [category, subcategory, purity, sort, perPage]);

  // Sync category state when the URL path changes (e.g. navbar category links)
  useEffect(() => {
    setCategory(slugCategory);
  }, [slugCategory]);

  // Push category into the path & keep sub-category as a query param, so
  // every filtered view has a clean, shareable URL like /catalogue/pendants
  useEffect(() => {
    const basePath = category === "all" ? "/catalogue" : `/catalogue/${category}`;
    const params = new URLSearchParams();
    if (subcategory) params.set("subcategory", subcategory);
    const qs = params.toString();
    const target = qs ? `${basePath}?${qs}` : basePath;
    const current = `${window.location.pathname}${window.location.search}`;
    if (current !== target) {
      navigate(target, { replace: true });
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
  }, [category, subcategory, purity, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const visible = filtered.slice((page - 1) * perPage, page * perPage);

  const subcatList = useMemo(() => {
    const cat = CATEGORIES.find((c) => c.id === category);
    return cat?.subs || [];
  }, [category]);

  const subCount = (sub) =>
    PRODUCTS.filter(
      (p) =>
        p.subcategory === sub &&
        (category === "all" || p.category === category)
    ).length;

  const heading = category === "all" ? "Catalogue" : categoryLabel(category);

  const activeCount =
    (category !== "all" ? 1 : 0) + (subcategory ? 1 : 0) + (purity !== "all" ? 1 : 0);

  const resetAll = () => {
    setCategory("all");
    setSubcategory("");
    setPurity("all");
    setSort("newest");
  };

  const filterPayload = {
    category,
    subcategory,
    purity,
    subcatList,
    subCount,
    setCategory,
    setSubcategory,
    setPurity,
  };

  return (
    <HomeLayout>
      {/* ─── Centered page header (cream) ─── */}
      <section className="border-b border-slate-200 bg-[#f4f1ea]">
        <div className="mx-auto w-full max-w-[1480px] px-5 py-10 text-center sm:px-8 sm:py-12">
          <div className="mb-3 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-amber-700">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            Public Catalogue
          </div>
          <h1 className="marcellus text-[28px] leading-tight text-slate-900 sm:text-[40px]">
            {category === "all"
              ? "Gold & Diamond Jewellery"
              : `Gold ${categoryLabel(category)}`}
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-[13.5px] leading-relaxed text-slate-500 sm:text-[14.5px]">
            Explore {PRODUCTS.length}+ BIS-hallmarked wholesale designs at RP
            Gold — traditional &amp; modern styles across {CATEGORIES.length}{" "}
            categories. Enquire directly on WhatsApp for trade pricing.
          </p>
          {/* Breadcrumb — centered */}
          <nav
            aria-label="Breadcrumb"
            className="mt-4 flex items-center justify-center gap-1.5 text-[12.5px] text-slate-500"
          >
            <Link to="/" className="transition-colors hover:text-amber-700">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            <Link
              to="/catalogue"
              className="transition-colors hover:text-amber-700"
            >
              Shop
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            <span className="font-medium text-slate-800">{heading}</span>
          </nav>
        </div>
      </section>

      {/* ─── Body ─── */}
      <section className="bg-white pb-16 pt-7 sm:pt-9">
        <div className="mx-auto w-full max-w-[1480px] px-5 sm:px-8">
          {/* Toolbar: FILTERS / CLEAR ALL ........ Sort By */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5 border-b border-slate-200 pb-3.5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="flex items-center gap-2 lg:pointer-events-none"
              >
                <SlidersHorizontal className="h-4 w-4 text-slate-700 lg:hidden" />
                <span className="text-[14px] font-bold uppercase tracking-[0.06em] text-slate-900">
                  Filters
                </span>
                {activeCount > 0 && (
                  <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-amber-500 px-1.5 text-[10.5px] font-bold text-white">
                    {activeCount}
                  </span>
                )}
              </button>
              {activeCount > 0 && (
                <button
                  type="button"
                  onClick={resetAll}
                  className="whitespace-nowrap text-[12px] font-bold uppercase tracking-[0.06em] text-rose-700 transition-colors hover:text-rose-800"
                >
                  Clear All
                </button>
              )}
            </div>

            <div className="ml-auto flex items-center gap-2.5 sm:gap-3">
              {/* View toggle */}
              <div className="hidden items-center rounded-lg border border-slate-200 p-0.5 sm:inline-flex">
                <button
                  type="button"
                  onClick={() => setView("grid")}
                  aria-label="Grid view"
                  aria-pressed={view === "grid"}
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
                    view === "grid"
                      ? "bg-amber-500 text-white"
                      : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setView("list")}
                  aria-label="List view"
                  aria-pressed={view === "list"}
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
                    view === "list"
                      ? "bg-amber-500 text-white"
                      : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  <Rows3 className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Sort dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setSortOpen((s) => !s)}
                  onBlur={() => setTimeout(() => setSortOpen(false), 150)}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap text-[13px] text-slate-700"
                  aria-haspopup="listbox"
                  aria-expanded={sortOpen}
                >
                  <span className="text-slate-400">
                    <span className="hidden sm:inline">Sort By</span>
                    <span className="sm:hidden">Sort</span> :
                  </span>
                  <span className="font-semibold text-slate-900">
                    {SORT_OPTIONS.find((o) => o.value === sort)?.label}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-slate-500 transition-transform ${
                      sortOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <AnimatePresence>
                  {sortOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 z-30 mt-2 w-56 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl shadow-slate-900/10"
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
                          className={`flex w-full items-center justify-between px-3.5 py-2.5 text-left text-[13px] transition-colors ${
                            sort === opt.value
                              ? "bg-amber-50 font-semibold text-amber-800"
                              : "text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          {opt.label}
                          {sort === opt.value && <Check className="h-3.5 w-3.5" />}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Sidebar + grid */}
          <div className="mt-6 grid gap-7 lg:grid-cols-12 lg:gap-9">
            {/* Sidebar — desktop */}
            <aside className="hidden lg:col-span-3 lg:block xl:col-span-2">
              <div className="sticky top-[170px]">
                <FilterPanel {...filterPayload} />
              </div>
            </aside>

            {/* Main */}
            <main className="lg:col-span-9 xl:col-span-10">
              <div className="mb-4 text-[13px] text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-900">
                  {visible.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-900">
                  {filtered.length}
                </span>{" "}
                designs
              </div>

              {visible.length === 0 ? (
                <EmptyState onReset={resetAll} />
              ) : view === "grid" ? (
                <AnimatePresence mode="popLayout">
                  <motion.div
                    layout
                    className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 xl:grid-cols-5"
                  >
                    {visible.map((p) => (
                      <CatalogueProductCard key={p.id} product={p} />
                    ))}
                    {page === 1 && <ExclusiveTeaserCard />}
                  </motion.div>
                </AnimatePresence>
              ) : (
                <AnimatePresence mode="popLayout">
                  <motion.div layout className="space-y-3.5">
                    {visible.map((p) => (
                      <CompactListCard key={p.id} product={p} />
                    ))}
                  </motion.div>
                </AnimatePresence>
              )}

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

      {/* Mobile filter drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="fixed inset-0 z-50 bg-slate-900/45 lg:hidden"
              onClick={() => setDrawerOpen(false)}
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 left-0 z-50 flex w-full max-w-[330px] flex-col bg-white shadow-2xl lg:hidden"
              role="dialog"
              aria-modal="true"
            >
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
                <div className="flex items-center gap-2">
                  <span className="text-[14px] font-bold uppercase tracking-[0.06em] text-slate-900">
                    Filters
                  </span>
                  {activeCount > 0 && (
                    <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-amber-500 px-1.5 text-[10.5px] font-bold text-white">
                      {activeCount}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                  aria-label="Close filters"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
                <FilterPanel {...filterPayload} />
              </div>

              <div className="flex shrink-0 items-center gap-2 border-t border-slate-200 px-5 py-3.5">
                <button
                  type="button"
                  onClick={resetAll}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2.5 text-[13px] font-medium text-slate-700"
                >
                  Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="inline-flex flex-1 items-center justify-center rounded-lg bg-amber-500 px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-amber-600"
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

/* ─────────────────────────  Filter panel  ───────────────────────── */

function FilterPanel({
  category,
  subcategory,
  purity,
  subcatList,
  subCount,
  setCategory,
  setSubcategory,
  setPurity,
}) {
  const categoryItems = [
    {
      key: "all",
      label: "All Categories",
      count: countByCategory("all"),
      checked: category === "all",
      onClick: () => {
        setCategory("all");
        setSubcategory("");
      },
    },
    ...CATEGORIES.map((c) => ({
      key: c.id,
      label: c.label,
      count: countByCategory(c.id),
      checked: category === c.id,
      onClick: () => {
        setCategory(c.id);
        setSubcategory("");
      },
    })),
  ];

  const subItems = subcatList.map((s) => ({
    key: s,
    label: s,
    count: subCount(s),
    checked: subcategory === s,
    onClick: () => setSubcategory(subcategory === s ? "" : s),
  }));

  const purityItems = PURITY_OPTIONS.filter((p) => p.value !== "all").map(
    (p) => ({
      key: p.value,
      label: p.label,
      count: purityCount(p.value),
      checked: purity === p.value,
      onClick: () => setPurity(purity === p.value ? "all" : p.value),
    })
  );

  return (
    <div>
      <FilterGroup title="Category">
        <CheckList items={categoryItems} />
      </FilterGroup>

      {subItems.length > 0 && (
        <FilterGroup title="Design Type">
          <CheckList items={subItems} />
        </FilterGroup>
      )}

      <FilterGroup title="Metal Purity">
        <CheckList items={purityItems} />
      </FilterGroup>

      {/* Retailer nudge */}
      <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
        <div className="flex items-start gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500 text-white">
            <Crown className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="text-[12.5px] font-semibold text-slate-900">
              Want more designs?
            </div>
            <p className="mt-0.5 text-[11.5px] leading-relaxed text-slate-500">
              Unlock 800+ exclusive SKUs after KYC approval.
            </p>
            <Link
              to="/register"
              className="mt-2 inline-flex items-center gap-1 text-[12px] font-semibold text-amber-700 hover:underline"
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

function FilterGroup({ title, children }) {
  return (
    <div className="border-b border-slate-200 py-4 first:pt-0">
      <h3 className="mb-2.5 text-[12px] font-bold uppercase tracking-[0.08em] text-slate-900">
        {title}
      </h3>
      {children}
    </div>
  );
}

function CheckList({ items }) {
  const [expanded, setExpanded] = useState(false);
  const LIMIT = 5;
  const shown = expanded ? items : items.slice(0, LIMIT);
  return (
    <div>
      <ul>
        {shown.map((it) => (
          <li key={it.key}>
            <CheckRow {...it} />
          </li>
        ))}
      </ul>
      {items.length > LIMIT && (
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="mt-1.5 inline-flex items-center gap-1 text-[12px] font-semibold text-amber-700 hover:text-amber-800"
        >
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${
              expanded ? "rotate-180" : ""
            }`}
          />
          {expanded ? "Show Less" : "Show More"}
        </button>
      )}
    </div>
  );
}

function CheckRow({ checked, label, count, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-center gap-2.5 py-1.5 text-left"
    >
      <span
        className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded border transition-colors ${
          checked
            ? "border-amber-500 bg-amber-500"
            : "border-slate-300 group-hover:border-amber-400"
        }`}
      >
        {checked && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
      </span>
      <span
        className={`flex-1 truncate text-[13px] transition-colors ${
          checked
            ? "font-semibold text-slate-900"
            : "text-slate-600 group-hover:text-slate-900"
        }`}
      >
        {label}
      </span>
      <span className="shrink-0 text-[12px] text-amber-700/70">({count})</span>
    </button>
  );
}

function EmptyState({ onReset }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-10 text-center sm:p-14">
      <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-600">
        <Search className="h-6 w-6" />
      </div>
      <h3 className="marcellus text-xl text-slate-900 sm:text-2xl">
        No products match your filters
      </h3>
      <p className="mx-auto mt-1.5 max-w-md text-[13px] text-slate-500 sm:text-sm">
        Try removing a filter or browsing all public collections.
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-amber-600"
      >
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
    <div className="mt-10 flex flex-col-reverse items-center justify-between gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:gap-3">
      <div className="inline-flex items-center gap-2 text-[12px] text-slate-500">
        <span>Show</span>
        <div className="inline-flex items-center rounded-lg border border-slate-200 p-0.5">
          {PER_PAGE_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => onPerPageChange(opt)}
              className={`rounded-md px-2.5 py-1 text-[11.5px] font-semibold transition-colors ${
                perPage === opt
                  ? "bg-amber-500 text-white"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
        <span>per page</span>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onPageChange(Math.max(1, page - 1))}
            disabled={page === 1}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-[12.5px] font-medium text-slate-700 transition-colors hover:border-amber-300 hover:text-amber-700 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:text-slate-700"
            aria-label="Previous page"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Previous</span>
          </button>

          <div className="flex flex-wrap items-center justify-center gap-1">
            {pages.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => onPageChange(p)}
                aria-current={p === page ? "page" : undefined}
                className={`h-9 min-w-[36px] rounded-lg text-[12.5px] font-semibold transition-colors ${
                  p === page
                    ? "bg-amber-500 text-white"
                    : "border border-slate-200 text-slate-700 hover:border-amber-300 hover:text-amber-700"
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
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-[12.5px] font-medium text-slate-700 transition-colors hover:border-amber-300 hover:text-amber-700 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:text-slate-700"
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
