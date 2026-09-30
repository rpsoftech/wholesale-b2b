import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronDown,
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
import PageHero from "../../components/home/PageHero";
import CatalogueProductCard from "../../components/catalogue/CatalogueProductCard";
import CompactListCard from "../../components/catalogue/CompactListCard";
import ExclusiveTeaserCard from "../../components/catalogue/ExclusiveTeaserCard";
import { publicCatalogueApi } from "../../api/publicCatalogue";
import { useRetailerAuth } from "../../context/RetailerAuthContext";
import { useBasket } from "../../context/BasketContext";
import {
  DEFAULT_SORT,
  SORT_OPTIONS,
  WEIGHT_PRESETS,
  categoryNameFor,
  useCatalogueFacets,
} from "../../lib/useCatalogueFacets";

// Batch size for infinite scroll. Bigger batches → fewer round-trips, slower
// initial paint. 12 is a balance that fits roughly one viewport on desktop.
const BATCH_SIZE = 12;
// Trigger the next batch a viewport-and-a-bit before the user actually
// reaches the bottom so the cards are already there.
const SENTINEL_MARGIN = "240px";

const SORT_VALUES = new Set(SORT_OPTIONS.map((o) => o.value));

// Positive gram value from the query string, or null.
function gramsParam(v) {
  const n = Number(v);
  return v != null && v !== "" && Number.isFinite(n) && n > 0 ? n : null;
}

export default function CataloguePage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { retailer } = useRetailerAuth();
  const { count: basketCount } = useBasket();

  // Live categories + purities (cached across the storefront).
  const { facets, loading: facetsLoading } = useCatalogueFacets();
  const categories = facets?.categories || [];
  const purities = facets?.purities || [];
  const facetsLoaded = !facetsLoading || !!facets;

  // ── Filters live in the URL so every view is shareable ─────────────
  // /catalogue/:category?q=&purity=&minWeight=&maxWeight=&sort=
  const category = slug || "all";
  const urlQ = searchParams.get("q") || "";
  const purity = searchParams.get("purity") || "";
  const minWeight = gramsParam(searchParams.get("minWeight"));
  const maxWeight = gramsParam(searchParams.get("maxWeight"));
  const sortParam = searchParams.get("sort");
  const sort = SORT_VALUES.has(sortParam) ? sortParam : DEFAULT_SORT;

  // The search box is local so typing stays snappy; it is debounced into ?q=.
  const [q, setQ] = useState(urlQ);
  const [view, setView] = useState("grid");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  /** Navigate to a new filter combination. `patch` keys set to null/"" are removed. */
  const applyFilters = useCallback(
    (patch, { replace = false } = {}) => {
      const next = new URLSearchParams(window.location.search);
      let nextCategory = category;
      for (const [key, value] of Object.entries(patch)) {
        if (key === "category") {
          nextCategory = value || "all";
          continue;
        }
        if (value == null || value === "") next.delete(key);
        else next.set(key, String(value));
      }
      if (next.get("sort") === DEFAULT_SORT) next.delete("sort");
      const path = nextCategory === "all" ? "/catalogue" : `/catalogue/${nextCategory}`;
      const qs = next.toString();
      navigate(qs ? `${path}?${qs}` : path, { replace });
    },
    [category, navigate]
  );

  const setCategory = (c) => applyFilters({ category: c });
  const setPurity = (p) => applyFilters({ purity: p || null });
  const setWeight = (min, max) =>
    applyFilters({ minWeight: min ?? null, maxWeight: max ?? null });
  const setSort = (v) => applyFilters({ sort: v === DEFAULT_SORT ? null : v });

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

  // Follow ?q= when it changes from outside (header search, shared links).
  useEffect(() => {
    // Keep a trailing space the user is still typing.
    setQ((prev) => (prev.trim() === urlQ.trim() ? prev : urlQ));
  }, [urlQ]);

  // Debounce the search box into the URL (replace — no history per keystroke).
  useEffect(() => {
    const term = q.trim();
    if (term === urlQ.trim()) return;
    const t = setTimeout(() => applyFilters({ q: term || null }, { replace: true }), 300);
    return () => clearTimeout(t);
  }, [q, urlQ, applyFilters]);

  // Lock body when drawer open
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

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
        if (urlQ.trim()) params.q = urlQ.trim();
        if (purity) params.purity = purity;
        if (minWeight != null) params.minWeight = minWeight;
        if (maxWeight != null) params.maxWeight = maxWeight;
        params.sort = sort;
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
    [category, urlQ, purity, minWeight, maxWeight, sort]
  );

  // Any filter change (all of them live in the URL) → reset to page 1.
  // The search box is already debounced before it reaches the URL.
  useEffect(() => {
    fetchData(1, "reset");
  }, [fetchData]);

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
    return categoryNameFor(facets, category);
  }, [category, facets]);

  const activeCount =
    (category !== "all" ? 1 : 0) +
    (urlQ.trim() ? 1 : 0) +
    (purity ? 1 : 0) +
    (minWeight != null || maxWeight != null ? 1 : 0);

  const weightLabel =
    minWeight != null && maxWeight != null
      ? `${minWeight} – ${maxWeight} g`
      : minWeight != null
        ? `${minWeight} g & above`
        : maxWeight != null
          ? `Under ${maxWeight} g`
          : null;
  const activeChips = [
    category !== "all" && {
      key: "category",
      label: heading,
      onRemove: () => setCategory("all"),
    },
    purity && {
      key: "purity",
      label: `Purity ${purities.find((p) => p.slug === purity)?.name || purity.toUpperCase()}`,
      onRemove: () => setPurity(null),
    },
    weightLabel && {
      key: "weight",
      label: weightLabel,
      onRemove: () => setWeight(null, null),
    },
    urlQ.trim() && {
      key: "q",
      label: `“${urlQ.trim()}”`,
      onRemove: () => {
        setQ("");
        applyFilters({ q: null });
      },
    },
  ].filter(Boolean);

  const resetAll = () => {
    setQ("");
    navigate("/catalogue");
  };

  const filterPayload = {
    category,
    setCategory,
    categories,
    purity,
    setPurity,
    purities,
    minWeight,
    maxWeight,
    setWeight,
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
            <span className="pointer-events-none absolute inset-0 rounded-full bg-gold/40 pulse-ring" />
            <span
              className="pointer-events-none absolute inset-0 rounded-full bg-gold/40 pulse-ring"
              style={{ animationDelay: "0.9s" }}
            />

            <Link
              to="/portal/basket"
              aria-label={`${basketCount} items in basket`}
              className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-ink text-gold-bright ring-1 ring-gold-bright/40 shadow-2xl shadow-gold/25 transition-all hover:scale-110 hover:bg-ink-soft hover:shadow-gold/45"
            >
              {/* Sheen sweep (clipped to the circle) */}
              <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
                <motion.span
                  aria-hidden
                  className="absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-gold-bright/30 to-transparent"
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
      <PageHero
        eyebrow={retailer ? "Trade Catalogue" : "Public Catalogue"}
        title={category === "all" ? "Gold Jewellery" : `Gold ${heading}`}
        desc={
          retailer?.status === "APPROVED"
            ? "Add designs to your basket and raise a single bulk enquiry — we'll quote trade pricing offline."
            : `Explore ${total ? `${total.toLocaleString("en-IN")} ` : ""}wholesale gold designs at RP Gold. Sign in as a retailer to raise bulk enquiries.`
        }
        crumbs={[
          { label: "Home", to: "/" },
          { label: "Shop", to: "/catalogue" },
          { label: heading },
        ]}
      />

      {/* ─── Body ─── */}
      <section className="bg-white pb-16 pt-7 sm:pt-9">
        <div className="mx-auto w-full px-5 sm:px-10 lg:px-15">
          {/* Toolbar */}
          <div className="flex flex-col gap-3.5 border-b border-line pb-3.5 lg:flex-row lg:items-center">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="flex items-center gap-2 lg:pointer-events-none"
              >
                <SlidersHorizontal className="h-4 w-4 text-gold lg:hidden" />
                <span className="text-[12px] font-medium uppercase tracking-[0.24em] text-ink">
                  Filters
                </span>
                {activeCount > 0 && (
                  <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-ink px-1.5 text-[10.5px] font-bold text-gold-bright">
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
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-ink/60" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search by name or SKU…"
                className="w-full rounded-full border border-line bg-white py-2.5 pl-11 pr-4 text-[13.5px] text-ink placeholder:text-muted-ink/60 outline-none focus:border-gold focus:ring-2 focus:ring-gold/20"
              />
            </div>

            <div className="ml-auto flex items-center gap-2.5 sm:gap-3">
              {/* View toggle */}
              <div className="hidden items-center rounded-full border border-line p-0.5 sm:inline-flex">
                <button
                  type="button"
                  onClick={() => setView("grid")}
                  aria-label="Grid view"
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
                    view === "grid"
                      ? "bg-ink text-gold-bright"
                      : "text-muted-ink/70 hover:text-gold"
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setView("list")}
                  aria-label="List view"
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
                    view === "list"
                      ? "bg-ink text-gold-bright"
                      : "text-muted-ink/70 hover:text-gold"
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
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-white px-4 py-2 text-[13px] text-ink/80 transition-colors hover:border-gold"
                >
                  <span className="text-muted-ink/70">
                    <span className="hidden sm:inline">Sort By</span>
                    <span className="sm:hidden">Sort</span>:
                  </span>
                  <span className="font-semibold text-ink">
                    {SORT_OPTIONS.find((o) => o.value === sort)?.label}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-gold transition-transform ${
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
                      className="absolute right-0 z-30 mt-2 w-56 overflow-hidden rounded-xl border border-line bg-white shadow-[0_18px_38px_-16px_rgba(27,22,17,0.25)]"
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
                              ? "bg-gold-pale/40 font-semibold text-gold"
                              : "text-ink/80 hover:bg-ivory"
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

          {/* Active filters — removable chips (shareable state lives in the URL) */}
          {activeChips.length > 0 && (
            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.onRemove}
                  className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-line bg-ivory px-3 py-1 text-[12px] text-ink transition-colors hover:border-gold hover:text-gold"
                  aria-label={`Remove filter ${chip.label}`}
                >
                  <span className="truncate">{chip.label}</span>
                  <X className="h-3 w-3 shrink-0" />
                </button>
              ))}
            </div>
          )}

          {/* Sidebar + grid */}
          <div className="mt-6 grid gap-7 lg:grid-cols-12 lg:gap-9">
            <aside className="hidden lg:col-span-3 lg:block xl:col-span-2">
              <div className="sticky top-[170px] max-h-[calc(100vh-190px)] overflow-y-auto pr-1 [scrollbar-width:thin]">
                <FilterPanel {...filterPayload} loaded={facetsLoaded} retailer={retailer} />
              </div>
            </aside>

            <main className="lg:col-span-9 xl:col-span-10">
              <div className="mb-4 text-[13px] text-muted-ink">
                {total > 0 ? (
                  <>
                    Showing{" "}
                    <span className="font-semibold text-ink">{rows.length}</span>{" "}
                    of{" "}
                    <span className="font-semibold text-ink">{total}</span>{" "}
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
                <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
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
                    <div className="flex items-center justify-center gap-2 py-6 text-[13px] text-muted-ink">
                      <Loader2 className="h-4 w-4 animate-spin text-gold" />
                      Loading more designs…
                    </div>
                  )}
                  {!loadingMore && loadError && (
                    <div className="flex flex-col items-center gap-2 py-6 text-[13px] text-rose-600">
                      <span>{loadError}</span>
                      <button
                        type="button"
                        onClick={retryLoadMore}
                        className="rounded-full border border-rose-200 px-3.5 py-1.5 text-[12.5px] font-semibold text-rose-700 hover:bg-rose-50"
                      >
                        Try again
                      </button>
                    </div>
                  )}
                  {!loadingMore && !loadError && !hasMore && (
                    <div className="border-t border-line pt-6 text-center text-[12.5px] text-muted-ink/70">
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
              className="fixed inset-0 z-50 bg-ink/50 lg:hidden"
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
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line px-5 py-4">
                <div className="flex items-center gap-2">
                  <span className="text-[12px] font-medium uppercase tracking-[0.24em] text-ink">
                    Filters
                  </span>
                  {activeCount > 0 && (
                    <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-ink px-1.5 text-[10.5px] font-bold text-gold-bright">
                      {activeCount}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink hover:border-gold hover:text-gold"
                  aria-label="Close filters"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
                <FilterPanel {...filterPayload} loaded={facetsLoaded} retailer={retailer} />
              </div>

              <div className="flex shrink-0 items-center gap-2 border-t border-line px-5 py-3.5">
                <button
                  type="button"
                  onClick={resetAll}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-line bg-white px-4 py-2.5 text-[13px] font-medium text-ink transition-colors hover:border-gold hover:text-gold"
                >
                  Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="inline-flex flex-1 items-center justify-center rounded-full bg-ink px-5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-ink-soft"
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
function FilterPanel({
  category,
  setCategory,
  categories,
  purity,
  setPurity,
  purities,
  minWeight,
  maxWeight,
  setWeight,
  loaded,
  retailer,
}) {
  const allCount = categories.reduce((sum, c) => sum + (Number(c.productCount) || 0), 0);
  const items = [
    {
      key: "all",
      label: "All Categories",
      count: allCount || null,
      onClick: () => setCategory("all"),
    },
    ...categories.map((c) => ({
      key: c.slug,
      label: c.name,
      count: c.productCount,
      onClick: () => setCategory(c.slug),
    })),
  ];
  const weightActive = minWeight != null || maxWeight != null;
  const presetKey = WEIGHT_PRESETS.find(
    (w) => (w.min ?? null) === minWeight && (w.max ?? null) === maxWeight
  )?.key;

  return (
    <div>
      <FilterGroup title="Category">
        {!loaded ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-7 animate-pulse rounded-full bg-champagne" />
            ))}
          </div>
        ) : (
          <ul>
            {items.map(({ key, ...it }) => (
              <li key={key}>
                <CheckRow {...it} checked={category === key} />
              </li>
            ))}
          </ul>
        )}
      </FilterGroup>

      {loaded && purities.length > 0 && (
        <FilterGroup
          title="Purity"
          action={purity ? { label: "Clear", onClick: () => setPurity(null) } : null}
        >
          <ul>
            {purities.map((p) => (
              <li key={p.slug}>
                <CheckRow
                  label={p.name}
                  count={p.productCount}
                  checked={purity === p.slug}
                  onClick={() => setPurity(purity === p.slug ? null : p.slug)}
                />
              </li>
            ))}
          </ul>
        </FilterGroup>
      )}

      <FilterGroup
        title="Gross weight"
        action={weightActive ? { label: "Clear", onClick: () => setWeight(null, null) } : null}
      >
        <ul>
          {WEIGHT_PRESETS.map((w) => (
            <li key={w.key}>
              <CheckRow
                label={w.label}
                checked={presetKey === w.key}
                onClick={() =>
                  presetKey === w.key ? setWeight(null, null) : setWeight(w.min, w.max)
                }
              />
            </li>
          ))}
          {weightActive && !presetKey && (
            <li>
              <CheckRow
                label={
                  minWeight != null && maxWeight != null
                    ? `${minWeight} – ${maxWeight} g`
                    : minWeight != null
                      ? `${minWeight} g & above`
                      : `Under ${maxWeight} g`
                }
                checked
                onClick={() => setWeight(null, null)}
              />
            </li>
          )}
        </ul>
      </FilterGroup>

      {!retailer && (
        <div className="mt-5 rounded-xl border border-line bg-ivory p-4">
          <div className="flex items-start gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-gold-bright">
              <Crown className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="marcellus text-[14px] text-ink">
                Want to enquire in bulk?
              </div>
              <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted-ink">
                Sign in as a retailer to add designs to a basket and raise one
                consolidated enquiry.
              </p>
              <Link
                to="/register"
                className="mt-2 inline-flex items-center gap-1 text-[12px] font-semibold text-gold hover:underline"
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

function FilterGroup({ title, action, children }) {
  return (
    <div className="border-b border-line py-4 first:pt-0">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <h3 className="text-[11px] font-medium uppercase tracking-[0.32em] text-gold">
          {title}
        </h3>
        {action && (
          <button
            type="button"
            onClick={action.onClick}
            className="text-[11px] font-medium text-muted-ink underline decoration-line underline-offset-4 transition-colors hover:text-gold hover:decoration-gold"
          >
            {action.label}
          </button>
        )}
      </div>
      {children}
    </div>
  );
}

function CheckRow({ checked, label, count, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={checked}
      className="group flex w-full items-center gap-2.5 py-1.5 text-left"
    >
      <span
        className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded border transition-colors ${
          checked
            ? "border-ink bg-ink"
            : "border-line bg-white group-hover:border-gold"
        }`}
      >
        {checked && <Check className="h-3 w-3 text-gold-bright" strokeWidth={3} />}
      </span>
      <span
        className={`min-w-0 flex-1 truncate text-[13px] transition-colors ${
          checked
            ? "font-semibold text-ink"
            : "text-muted-ink group-hover:text-gold"
        }`}
      >
        {label}
      </span>
      {count > 0 && (
        <span className="shrink-0 text-[11.5px] tabular-nums text-muted-ink/70">
          {count.toLocaleString("en-IN")}
        </span>
      )}
    </button>
  );
}

function LoadingGrid() {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i}>
          <div className="aspect-[4/5] animate-pulse rounded-xl bg-champagne" />
          <div className="mt-2.5 space-y-2">
            <div className="h-3.5 w-3/4 animate-pulse rounded bg-champagne" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-champagne" />
            <div className="h-8 w-full animate-pulse rounded bg-champagne" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState({ onReset }) {
  return (
    <div className="rounded-xl border border-line bg-ivory p-10 text-center sm:p-14">
      <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full border border-line bg-white text-gold">
        <Search className="h-6 w-6" />
      </div>
      <h3 className="marcellus text-xl text-ink sm:text-2xl">
        No products found
      </h3>
      <p className="mx-auto mt-1.5 max-w-md text-[13px] leading-relaxed text-muted-ink sm:text-sm">
        Try removing a filter or searching with a different term.
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-ink px-5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-ink-soft"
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
      <p className="mx-auto mt-1.5 max-w-md text-[13px] text-muted-ink">
        {message}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-rose-500 px-4 py-2 text-[13px] font-semibold text-white hover:bg-rose-600"
      >
        Try again
      </button>
    </div>
  );
}
