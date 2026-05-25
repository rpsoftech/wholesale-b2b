import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Crown,
  LayoutGrid,
  Loader2,
  Rows3,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from "lucide-react";
import HomeLayout from "../../components/home/HomeLayout";
import CatalogueProductCard from "../../components/catalogue/CatalogueProductCard";
import CompactListCard from "../../components/catalogue/CompactListCard";
import ExclusiveTeaserCard from "../../components/catalogue/ExclusiveTeaserCard";
import { publicCatalogueApi } from "../../api/publicCatalogue";
import { useRetailerAuth } from "../../context/RetailerAuthContext";
import { useBasket } from "../../context/BasketContext";

// Batch size for infinite scroll. Bigger batches → fewer round-trips, slower
// initial paint. 12 is a balance that fits roughly one viewport on desktop.
const BATCH_SIZE = 12;
// Trigger the next batch a viewport-and-a-bit before the user actually
// reaches the bottom so the cards are already there.
const SENTINEL_MARGIN = "240px";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "featured", label: "Featured" },
];

export default function CataloguePage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { retailer } = useRetailerAuth();
  const { count: basketCount } = useBasket();

  // Categories loaded from real API (with fallback to empty until they arrive).
  const [categories, setCategories] = useState([]);
  const [facetsLoaded, setFacetsLoaded] = useState(false);

  // Resolve category from URL — only honored once facets load.
  const initialQ = searchParams.get("q") || "";
  const [q, setQ] = useState(initialQ);
  const [category, setCategory] = useState(slug || "all");
  const [sort, setSort] = useState("newest");
  const [view, setView] = useState("grid");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  // ── Infinite scroll state ────────────────────────────────────────────
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0); // 0 = nothing loaded yet
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState(null);

  // Monotonically-increasing request id — every fetch tags itself and a
  // late response from a stale filter combo gets discarded. This is what
  // prevents "I typed 'ri' then 'rin' but the 'ri' response landed last".
  const requestIdRef = useRef(0);
  // Bottom sentinel — observed by IntersectionObserver to trigger next page.
  const sentinelRef = useRef(null);
  // Active fetched-id set, used to dedupe across appends (a product can
  // legitimately appear twice if it was created/deleted mid-pagination).
  const seenIdsRef = useRef(new Set());

  const hasMore = rows.length < total;

  // Sync category state with URL slug
  useEffect(() => {
    setCategory(slug || "all");
  }, [slug]);

  // Lock body when drawer open
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  // Load facets once
  useEffect(() => {
    publicCatalogueApi
      .facets()
      .then((d) => setCategories(d.categories || []))
      .catch(() => {})
      .finally(() => setFacetsLoaded(true));
  }, []);

  // Push category into URL (e.g. /catalogue/pendants)
  useEffect(() => {
    const target = category === "all" ? "/catalogue" : `/catalogue/${category}`;
    if (window.location.pathname !== target) {
      navigate(target, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  // The actual loader. `mode === "reset"` clears existing rows and starts at
  // page 1; `"append"` adds the next page to whatever's already there.
  const fetchData = useCallback(
    async (pageNum, mode) => {
      const reqId = ++requestIdRef.current;
      if (mode === "reset") {
        setLoadingInitial(true);
      } else {
        setLoadingMore(true);
      }
      setLoadError(null);
      try {
        const params = { page: pageNum, limit: BATCH_SIZE };
        if (category && category !== "all") params.category = category;
        if (q.trim()) params.q = q.trim();
        if (sort === "featured") params.isFeatured = true;
        const data = await publicCatalogueApi.list(params);

        // Stale-response guard: a newer fetch has already started, drop this.
        if (reqId !== requestIdRef.current) return;

        const fetched = data.data || [];
        setTotal(data.total || 0);
        setPage(pageNum);

        if (mode === "reset") {
          seenIdsRef.current = new Set(fetched.map((p) => p.id));
          setRows(fetched);
        } else {
          // Append, but de-dupe — a concurrent admin edit could have shifted
          // pages, and we'd rather drop a duplicate than show it twice.
          const fresh = [];
          for (const item of fetched) {
            if (!seenIdsRef.current.has(item.id)) {
              seenIdsRef.current.add(item.id);
              fresh.push(item);
            }
          }
          if (fresh.length > 0) {
            setRows((prev) => [...prev, ...fresh]);
          }
        }
      } catch (err) {
        if (reqId !== requestIdRef.current) return;
        setLoadError(err?.message || "Could not load products");
        if (mode === "reset") {
          seenIdsRef.current = new Set();
          setRows([]);
          setTotal(0);
        }
      } finally {
        if (reqId === requestIdRef.current) {
          setLoadingInitial(false);
          setLoadingMore(false);
        }
      }
    },
    [category, q, sort]
  );

  // Filter-change effect → reset to page 1. Debounce only the search input
  // so typing doesn't fire one request per keystroke.
  useEffect(() => {
    const delay = q ? 250 : 0;
    const t = setTimeout(() => {
      fetchData(1, "reset");
    }, delay);
    return () => clearTimeout(t);
  }, [category, sort, q, fetchData]);

  // Infinite scroll — observe a sentinel div near the bottom of the grid.
  // Recreate the observer whenever the conditions change so it always works
  // with the latest fetchData/page values.
  useEffect(() => {
    if (loadingInitial || loadingMore || !hasMore || loadError) return;
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          fetchData(page + 1, "append");
        }
      },
      { rootMargin: SENTINEL_MARGIN }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [loadingInitial, loadingMore, hasMore, loadError, page, fetchData]);

  const retryLoadMore = () => {
    setLoadError(null);
    fetchData(rows.length === 0 ? 1 : page + 1, rows.length === 0 ? "reset" : "append");
  };

  const heading = useMemo(() => {
    if (category === "all") return "Catalogue";
    return categories.find((c) => c.slug === category)?.name || "Catalogue";
  }, [category, categories]);

  const activeCount = (category !== "all" ? 1 : 0) + (q.trim() ? 1 : 0);

  const resetAll = () => {
    setCategory("all");
    setQ("");
    setSort("newest");
  };

  const filterPayload = {
    category,
    setCategory,
    categories,
  };

  return (
    <HomeLayout>
      {/* Floating basket FAB — sits above the WhatsApp float so the two don't collide */}
      <AnimatePresence>
        {retailer?.status === "APPROVED" && basketCount > 0 && (
          <motion.div
            key="basket-fab"
            initial={{ opacity: 0, y: 30, scale: 0.6 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.6 }}
            transition={{ type: "spring", stiffness: 320, damping: 22 }}
            className="fixed bottom-24 right-5 z-40"
          >
            {/* Pulsing rings (continuous attention loop) */}
            <span className="pointer-events-none absolute inset-0 rounded-full bg-amber-400/55 pulse-ring" />
            <span
              className="pointer-events-none absolute inset-0 rounded-full bg-amber-400/45 pulse-ring"
              style={{ animationDelay: "0.9s" }}
            />

            <Link
              to="/portal/basket"
              aria-label={`${basketCount} items in basket`}
              className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-2xl shadow-amber-500/40 transition-all hover:scale-110 hover:shadow-amber-500/60"
            >
              {/* Sheen sweep (clipped to the circle) */}
              <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
                <motion.span
                  aria-hidden
                  className="absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                  animate={{ x: ["-30%", "420%"] }}
                  transition={{
                    duration: 2.4,
                    ease: "easeInOut",
                    repeat: Infinity,
                    repeatDelay: 1.6,
                  }}
                />
              </span>

              {/* Bag icon — gentle bob */}
              <motion.span
                className="relative inline-flex"
                animate={{ y: [0, -2, 0] }}
                transition={{
                  duration: 1.6,
                  ease: "easeInOut",
                  repeat: Infinity,
                }}
              >
                <ShoppingBag className="h-6 w-6" />
              </motion.span>

              {/* Count badge — sits outside the circle, notification-style */}
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={basketCount}
                  initial={{ scale: 0.4, opacity: 0, y: -6 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.4, opacity: 0, y: 6 }}
                  transition={{ type: "spring", stiffness: 480, damping: 22 }}
                  className="absolute -top-1.5 -right-1.5 z-10 flex h-6 min-w-[24px] items-center justify-center rounded-full bg-rose-600 px-1.5 text-[12px] font-bold leading-none tabular-nums text-white ring-2 ring-white shadow-lg shadow-rose-600/40"
                >
                  {basketCount > 99 ? "99+" : basketCount}
                </motion.span>
              </AnimatePresence>
            </Link>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── Centered page header (cream) ─── */}
      <section className="border-b border-slate-200 bg-[#f4f1ea]">
        <div className="mx-auto w-full max-w-[1480px] px-5 py-10 text-center sm:px-8 sm:py-12">
          <div className="mb-3 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-amber-700">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            {retailer ? "Trade Catalogue" : "Public Catalogue"}
          </div>
          <h1 className="marcellus text-[28px] leading-tight text-slate-900 sm:text-[40px]">
            {category === "all" ? "Gold & Diamond Jewellery" : `Gold ${heading}`}
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-[13.5px] leading-relaxed text-slate-500 sm:text-[14.5px]">
            {retailer?.status === "APPROVED"
              ? "Add designs to your basket and raise a single bulk enquiry — we'll quote trade pricing offline."
              : `Explore ${total || ""} BIS-hallmarked wholesale designs at RP Gold. Sign in as a retailer to raise bulk enquiries.`}
          </p>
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
          {/* Toolbar */}
          <div className="flex flex-col gap-3.5 border-b border-slate-200 pb-3.5 lg:flex-row lg:items-center">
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

            {/* Search */}
            <div className="relative flex-1 lg:max-w-md">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search by name or SKU…"
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-11 pr-4 text-[13.5px] text-slate-700 placeholder:text-slate-400 outline-none focus:border-amber-300 focus:ring-2 focus:ring-amber-100"
              />
            </div>

            <div className="ml-auto flex items-center gap-2.5 sm:gap-3">
              {/* View toggle */}
              <div className="hidden items-center rounded-lg border border-slate-200 p-0.5 sm:inline-flex">
                <button
                  type="button"
                  onClick={() => setView("grid")}
                  aria-label="Grid view"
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
                >
                  <span className="text-slate-400">
                    <span className="hidden sm:inline">Sort By</span>
                    <span className="sm:hidden">Sort</span>:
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
            <aside className="hidden lg:col-span-3 lg:block xl:col-span-2">
              <div className="sticky top-[170px]">
                <FilterPanel {...filterPayload} loaded={facetsLoaded} retailer={retailer} />
              </div>
            </aside>

            <main className="lg:col-span-9 xl:col-span-10">
              <div className="mb-4 text-[13px] text-slate-500">
                {total > 0 ? (
                  <>
                    Showing{" "}
                    <span className="font-semibold text-slate-900">{rows.length}</span>{" "}
                    of{" "}
                    <span className="font-semibold text-slate-900">{total}</span>{" "}
                    designs
                  </>
                ) : (
                  <span className="opacity-0">·</span>
                )}
              </div>

              {loadingInitial ? (
                <LoadingGrid />
              ) : rows.length === 0 ? (
                loadError ? (
                  <ErrorBlock message={loadError} onRetry={retryLoadMore} />
                ) : (
                  <EmptyState onReset={resetAll} />
                )
              ) : view === "grid" ? (
                <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 xl:grid-cols-5">
                  {rows.map((p, i) => (
                    <Fragment key={p.id}>
                      <CatalogueProductCard product={p} />
                      {/* Drop the teaser card once after the first batch so it
                          stays at a fixed position even as more rows append.
                          Hidden for approved retailers — they already have access. */}
                      {retailer?.status !== "APPROVED" &&
                        i === Math.min(BATCH_SIZE - 1, rows.length - 1) &&
                        rows.length >= 4 && <ExclusiveTeaserCard />}
                    </Fragment>
                  ))}
                </div>
              ) : (
                <div className="space-y-3.5">
                  {rows.map((p) => (
                    <CompactListCard key={p.id} product={p} />
                  ))}
                </div>
              )}

              {/* Infinite-scroll footer: sentinel + loader + end / error states */}
              {rows.length > 0 && (
                <div className="mt-10">
                  {loadingMore && (
                    <div className="flex items-center justify-center gap-2 py-6 text-[13px] text-slate-500">
                      <Loader2 className="h-4 w-4 animate-spin text-amber-600" />
                      Loading more designs…
                    </div>
                  )}
                  {!loadingMore && loadError && (
                    <div className="flex flex-col items-center gap-2 py-6 text-[13px] text-rose-600">
                      <span>{loadError}</span>
                      <button
                        type="button"
                        onClick={retryLoadMore}
                        className="rounded-lg border border-rose-200 px-3 py-1.5 text-[12.5px] font-semibold text-rose-700 hover:bg-rose-50"
                      >
                        Try again
                      </button>
                    </div>
                  )}
                  {!loadingMore && !loadError && !hasMore && (
                    <div className="border-t border-slate-200 pt-6 text-center text-[12.5px] text-slate-400">
                      End of catalogue · {total}{" "}
                      {total === 1 ? "design" : "designs"} shown
                    </div>
                  )}
                  {/* Sentinel — IntersectionObserver target. Always rendered so
                      the observer has something to watch, but with zero height
                      so it doesn't add visual padding. */}
                  {hasMore && !loadError && (
                    <div ref={sentinelRef} aria-hidden className="h-1" />
                  )}
                </div>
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
                <FilterPanel {...filterPayload} loaded={facetsLoaded} retailer={retailer} />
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
                  Show {total} results
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </HomeLayout>
  );
}

/* ───────────── Filter panel ───────────── */
function FilterPanel({ category, setCategory, categories, loaded, retailer }) {
  const items = [
    { key: "all", label: "All Categories", onClick: () => setCategory("all") },
    ...categories.map((c) => ({
      key: c.slug,
      label: c.name,
      onClick: () => setCategory(c.slug),
    })),
  ];

  return (
    <div>
      <FilterGroup title="Category">
        {!loaded ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-7 animate-pulse rounded bg-slate-100" />
            ))}
          </div>
        ) : (
          <ul>
            {items.map((it) => (
              <li key={it.key}>
                <CheckRow {...it} checked={category === it.key} />
              </li>
            ))}
          </ul>
        )}
      </FilterGroup>

      {!retailer && (
        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-start gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500 text-white">
              <Crown className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="text-[12.5px] font-semibold text-slate-900">
                Want to enquire in bulk?
              </div>
              <p className="mt-0.5 text-[11.5px] leading-relaxed text-slate-500">
                Sign in as a retailer to add designs to a basket and raise one
                consolidated enquiry.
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
      )}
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

function CheckRow({ checked, label, onClick }) {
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
    </button>
  );
}

function LoadingGrid() {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 xl:grid-cols-5">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i}>
          <div className="aspect-square animate-pulse rounded-2xl bg-slate-100" />
          <div className="mt-2.5 space-y-2">
            <div className="h-3.5 w-3/4 animate-pulse rounded bg-slate-100" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100" />
            <div className="h-8 w-full animate-pulse rounded bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState({ onReset }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-10 text-center sm:p-14">
      <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-600">
        <Search className="h-6 w-6" />
      </div>
      <h3 className="marcellus text-xl text-slate-900 sm:text-2xl">
        No products found
      </h3>
      <p className="mx-auto mt-1.5 max-w-md text-[13px] text-slate-500 sm:text-sm">
        Try removing a filter or searching with a different term.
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

function ErrorBlock({ message, onRetry }) {
  return (
    <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-8 text-center sm:p-12">
      <h3 className="text-base font-semibold text-rose-700">
        Could not load catalogue
      </h3>
      <p className="mx-auto mt-1.5 max-w-md text-[13px] text-slate-600">
        {message}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-rose-500 px-4 py-2 text-[13px] font-semibold text-white hover:bg-rose-600"
      >
        Try again
      </button>
    </div>
  );
}
