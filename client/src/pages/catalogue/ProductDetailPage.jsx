import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2 } from "lucide-react";
import { publicCatalogueApi } from "../../api/publicCatalogue";
import AddToEnquiryButton from "../../components/catalogue/AddToEnquiryButton";
import ProductReviews from "../../components/catalogue/ProductReviews";
import { useRetailerAuth } from "../../context/RetailerAuthContext";
import { useBasket } from "../../context/BasketContext";
import { useSiteSettings } from "../../context/SiteSettingsContext";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  Ban,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Crown,
  Gem,
  Heart,
  Info,
  Layers,
  Lock,
  Maximize2,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  RefreshCcw,
  Ruler,
  Scale,
  Share2,
  ShieldCheck,
  Sparkles,
  Tag,
  Truck,
  X,
  ZoomIn,
} from "lucide-react";
import HomeLayout from "../../components/home/HomeLayout";
import SectionHead from "../../components/home/SectionHead";
import CatalogueProductCard from "../../components/catalogue/CatalogueProductCard";
import ProductPlaceholder from "../../components/catalogue/ProductPlaceholder";
import { cdnImg } from "../../utils/cdnImage";
import {
  pushRecentlyViewed,
  readRecentlyViewed,
  toCardShape,
} from "../../components/catalogue/recentlyViewed";
import {
  useCarousel,
  CarouselArrows,
  CarouselTrack,
} from "../../components/home/HomeCarousel";

/**
 * View model for the PDP, built strictly from the public detail API. Every
 * value shown on this page as a product fact comes from here — nothing is
 * derived or invented (ERP pieces have no images or description; the page
 * simply leaves those parts out).
 */
function toViewModel(p) {
  if (!p) return null;
  const variants = p.variants || [];
  const v = variants[0] || null;
  const badge = p.isNewArrival
    ? "New Arrival"
    : p.isBestSeller
      ? "Bestseller"
      : p.isFeatured
        ? "Featured"
        : null;
  return {
    id: p.id,
    sku: p.sku,
    slug: p.slug,
    name: p.name,
    description: p.description?.trim() || null,
    shortDescription: p.shortDescription?.trim() || null,
    productType: p.productType || null,
    gender: p.gender || null,
    tags: Array.isArray(p.tags) ? p.tags.filter(Boolean) : [],
    visibility: p.visibility,
    available: p.available !== false, // ERP-inactive → out of stock
    category: p.category || null, // { id, slug, name }
    collections: p.collections || [],
    isErp: p.syncSource === "ERP",
    lastSyncedAt: p.lastSyncedAt || null,
    variant: v,
    variantCount: variants.length,
    purity: v?.purity?.name || null,
    gross: positive(v?.grossWeight),
    net: positive(v?.netWeight),
    // Only present for a logged-in, KYC-approved retailer.
    tradeTerms: v?.tradeTerms || null,
    badge,
    _variants: variants,
    _allImages: p.images || [],
    _apiProduct: p,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Value helpers — return null for empty values so callers can skip the row
// ─────────────────────────────────────────────────────────────────────────────

function positive(v) {
  const n = Number(v);
  return v != null && v !== "" && Number.isFinite(n) && n > 0 ? n : null;
}

/** 23.152 → "23.152 g", 4.5 → "4.5 g" (ERP weights carry up to 3 decimals). */
function grams(v) {
  const n = positive(v);
  return n == null ? null : `${+n.toFixed(3)} g`;
}

function percent(v) {
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? `${+n.toFixed(2)}%` : null;
}

function dimensionsOf(v) {
  const parts = [v?.length, v?.width, v?.height].map(positive);
  if (parts.every((x) => x == null)) return null;
  return parts.map((x) => (x == null ? "–" : +x.toFixed(2))).join(" × ") + " mm";
}

/** Only facts that exist — [label, value] pairs. */
function specRows(product) {
  const v = product.variant || {};
  const collections = product.collections.map((c) => c.name).filter(Boolean).join(", ");
  const rows = [
    ["SKU", product.sku],
    v.sku && v.sku !== product.sku ? ["Variant SKU", v.sku] : null,
    ["Category", product.category?.name],
    ["Collection", collections],
    ["Product type", product.productType],
    ["Purity", product.purity],
    ["Gross weight", grams(v.grossWeight)],
    ["Net weight", grams(v.netWeight)],
    ["Metal colour", v.metalColor?.name],
    ["Size", v.size],
    ["Stone type", v.stoneType?.name],
    ["Stone weight", grams(v.stoneWeight)],
    ["Diamond weight", v.diamondWeight != null && positive(v.diamondWeight) ? `${+Number(v.diamondWeight).toFixed(3)} ct` : null],
    ["No. of stones", positive(v.numberOfStones) ? String(v.numberOfStones) : null],
    ["Dimensions", dimensionsOf(v)],
    ["Certification", v.certification],
    ["Certificate no.", v.certificateNo],
    ["Gender", product.gender ? product.gender[0] + product.gender.slice(1).toLowerCase() : null],
    product.variantCount > 1 ? ["Variants", `${product.variantCount} options`] : null,
  ];
  return rows.filter((r) => r && r[1] != null && String(r[1]).trim() !== "");
}

// ─────────────────────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────────────────────

export default function ProductDetailPage() {
  // Route param is :slug; can be a product slug ("religious-om-pendant")
  // or SKU ("KS-PND-001") — the API resolves both.
  const { slug: sku } = useParams();
  const navigate = useNavigate();
  const { retailer } = useRetailerAuth();
  // Trade terms are only returned to an approved retailer's session, so
  // re-fetch (quietly) when the session changes on this page.
  const authKey = retailer ? `${retailer.id}:${retailer.status}` : "guest";

  const [apiProduct, setApiProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const loadedSkuRef = useRef(null);

  useEffect(() => {
    let active = true;
    const isNewProduct = loadedSkuRef.current !== sku;
    if (isNewProduct) setLoading(true);
    publicCatalogueApi
      .detail(sku)
      .then((d) => {
        if (!active) return;
        loadedSkuRef.current = sku;
        setApiProduct(d);
      })
      .catch(() => {
        if (active && isNewProduct) setApiProduct(null);
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [sku, authKey]);

  const product = useMemo(() => toViewModel(apiProduct), [apiProduct]);

  // Reset scroll on product change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [sku]);

  if (loading) {
    return (
      <HomeLayout>
        <ProductDetailSkeleton />
      </HomeLayout>
    );
  }

  if (!product) {
    return (
      <HomeLayout>
        <NotFoundBlock onBack={() => navigate("/catalogue")} />
      </HomeLayout>
    );
  }

  return (
    <HomeLayout>
      <ProductDetailInner product={product} />
    </HomeLayout>
  );
}

function ProductDetailInner({ product }) {
  const [qty, setQty] = useState(1);
  const hasDescription = !!(product.description || product.shortDescription);
  const [activeTab, setActiveTab] = useState(hasDescription ? "description" : "specs");
  const [wished, setWished] = useState(false);
  const [copied, setCopied] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  // Push WhatsApp float up on mobile so it doesn't collide with sticky bar
  useEffect(() => {
    document.body.setAttribute("data-pdp-bar", "1");
    return () => document.body.removeAttribute("data-pdp-bar");
  }, []);

  // Deep link from the retailer portal ("Rate & review this piece") lands here
  // with #reviews — scroll the reviews block into view once it has rendered.
  const location = useLocation();
  useEffect(() => {
    if (location.hash !== "#reviews") return;
    const t = setTimeout(() => {
      document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 350);
    return () => clearTimeout(t);
  }, [location.hash, product.id]);

  const gallery = useMemo(() => buildGallery(product), [product]);

  const related = useRelatedProducts(product);

  // Show what was viewed before this product, then remember this one.
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  useEffect(() => {
    setRecentlyViewed(
      readRecentlyViewed()
        .filter((p) => p.id !== product.id)
        .slice(0, 5)
    );
    if (product._apiProduct) pushRecentlyViewed(toCardShape(product._apiProduct));
  }, [product]);

  const message = `Hello RP Gold, I'd like to enquire about ${product.name} (${product.sku}). Quantity: ${qty}.`;

  function handleShare() {
    const url = window.location.href;
    if (navigator.share) {
      navigator
        .share({ title: product.name, text: product.name, url })
        .catch(() => copyToClipboard(url));
    } else {
      copyToClipboard(url);
    }
  }

  function copyToClipboard(text) {
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }

  return (
    <>
      {/* Trust marquee */}
      {/* <TopTrustRibbon /> */}

      {/* Breadcrumb + chapter pretext */}
      <section className="relative pt-5 sm:pt-8">
        <ParchmentBackdrop />
        <div className="relative mx-auto w-full max-w-[1500px] px-4 sm:px-8 lg:px-12 2xl:px-16">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1 sm:gap-1.5 text-[9.5px] sm:text-[10.5px] uppercase tracking-[0.18em] sm:tracking-[0.24em] text-muted-ink flex-wrap"
          >
            <Link to="/" className="hover:text-gold transition-colors">
              Home
            </Link>
            <span className="text-gold/50">◆</span>
            <Link
              to="/catalogue"
              className="hover:text-gold transition-colors"
            >
              Catalogue
            </Link>
            <span className="text-gold/50">◆</span>
            {product.category && (
              <>
                <Link
                  to={`/catalogue/${product.category.slug}`}
                  className="hover:text-gold transition-colors"
                >
                  {product.category.name}
                </Link>
                <span className="text-gold/50">◆</span>
              </>
            )}
            <span className="text-ink truncate max-w-[55vw] sm:max-w-[40vw]">
              {product.name}
            </span>
          </nav>
        </div>
      </section>

      {/* Hero: gallery + info */}
      <section className="relative pt-4 sm:pt-8 pb-10 sm:pb-20">
        <div className="relative mx-auto w-full max-w-[1500px] px-4 sm:px-8 lg:px-12 2xl:px-16">
          <div className="grid gap-6 sm:gap-8 lg:grid-cols-2 lg:items-start lg:gap-12 xl:gap-16">
            {/* Gallery */}
            <div className="lg:min-w-0">
              <ProductGallery
                product={product}
                gallery={gallery}
                onOpen={(i) => gallery.length > 0 && setLightboxIndex(i)}
              />
            </div>

            {/* Info panel */}
            <div className="lg:min-w-0">
              <ProductInfoPanel
                product={product}
                qty={qty}
                setQty={setQty}
                wished={wished}
                onToggleWish={() => setWished((v) => !v)}
                onShare={handleShare}
                copied={copied}
                message={message}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Certification strip */}
      <CertificationStrip />

      {/* Tabs: Description / Specs / Craftsmanship / Care / Shipping */}
      <section className="relative pt-10 sm:pt-20 pb-10 sm:pb-16">
        <div className="relative mx-auto w-full max-w-[1500px] px-4 sm:px-8 lg:px-12 2xl:px-16">
          <SectionHeading
            volume="Vol. I"
            kicker="The Dossier"
            title="The"
            italic="archive"
            suffix=" entry."
          />
          <DetailTabs
            product={product}
            hasDescription={hasDescription}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
          />
        </div>
      </section>

      {/* Craftsmanship feature block */}
      <section className="relative pb-10 sm:pb-20">
        <div className="relative mx-auto w-full max-w-[1500px] px-4 sm:px-8 lg:px-12 2xl:px-16">
          <CraftsmanshipBlock />
        </div>
      </section>

      {/* Reviews & ratings — verified retailers, admin-moderated */}
      <div id="reviews" className="scroll-mt-20 lg:scroll-mt-[120px]">
        <ProductReviews product={product} />
      </div>

      {/* You may also favour — live products, same category first */}
      {(related.loading || related.items.length > 0) && (
        <ProductRail
          className="bg-white"
          eyebrow={related.sameCategory ? "From the same house" : "Hand-picked for you"}
          title="You may also"
          accent="favour"
          desc={
            related.sameCategory
              ? `More designs from our ${product.category?.name || "gold"} range.`
              : "More designs from across the RP Gold catalogue."
          }
          viewAll={
            product.category
              ? { to: `/catalogue/${product.category.slug}`, label: `All ${product.category.name}` }
              : { to: "/catalogue", label: "Full catalogue" }
          }
          loading={related.loading}
          items={related.items}
        />
      )}

      {/* Recently viewed — this browser's own history */}
      {recentlyViewed.length > 0 && (
        <ProductRail
          className="bg-ivory"
          eyebrow="Continue browsing"
          title="Recently"
          accent="viewed"
          desc="Pick up where you left off."
          items={recentlyViewed}
        />
      )}

      {/* Trade-access velvet CTA — extra bottom padding so sticky bar doesn't overlap */}
      <section className="relative pb-28 sm:pb-32">
        <div className="relative mx-auto w-full max-w-[1500px] px-4 sm:px-8 lg:px-12 2xl:px-16">
          <VelvetTradeCTA />
        </div>
      </section>

      {/* Sticky mobile action bar */}
      <MobileStickyBar product={product} message={message} />

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && gallery.length > 0 && (
          <Lightbox
            images={gallery}
            startIndex={lightboxIndex}
            onClose={() => setLightboxIndex(null)}
            productName={product.name}
          />
        )}
      </AnimatePresence>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Helpers / data builders
// ═══════════════════════════════════════════════════════════════════════════

function buildGallery(product) {
  const list = [];

  // 1. Real product images from the API
  if (product._allImages?.length) {
    for (const img of product._allImages) {
      if (img.imageUrl) list.push(img.imageUrl);
    }
  }
  // 2. Variant images (gives nice colour/finish variation in the thumbs)
  if (product._variants?.length) {
    for (const v of product._variants) {
      if (v.images?.length) {
        for (const img of v.images) {
          if (img.imageUrl) list.push(img.imageUrl);
        }
      }
    }
  }
  // de-dup & cap at 5
  return Array.from(new Set(list)).slice(0, 5);
}

// ═══════════════════════════════════════════════════════════════════════════
// PRODUCT GALLERY — main image with zoom + thumbnails + medallion
// ═══════════════════════════════════════════════════════════════════════════

function ProductGallery({ product, gallery, onOpen }) {
  const [active, setActive] = useState(0);
  const [hoverPos, setHoverPos] = useState(null);
  const wrapRef = useRef(null);

  // No photographs yet (every ERP piece until an admin uploads one): a single
  // branded plate — no zoom, thumbnails, counter or lightbox.
  if (gallery.length === 0) {
    return (
      <div className="relative w-full mx-auto sm:max-w-[460px] lg:mx-0 lg:max-w-full lg:sticky lg:top-24">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full rounded-xl bg-white p-1 sm:p-1.5 ring-1 ring-line shadow-[0_24px_60px_-25px_rgba(27,22,17,0.25)] sm:shadow-[0_40px_100px_-30px_rgba(27,22,17,0.3)]"
        >
          <div className="relative aspect-square overflow-hidden rounded-xl ring-1 ring-line">
            <ProductPlaceholder
              size="hero"
              category={product.category?.name}
              sku={product.sku}
            />
            {product.badge && (
              <span className="absolute top-3 right-3 sm:top-5 sm:right-5 inline-flex items-center gap-1 sm:gap-1.5 rounded-full bg-white/95 px-2 sm:px-3 py-0.5 sm:py-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.18em] sm:tracking-[0.24em] text-gold ring-1 ring-line shadow-sm">
                <Sparkles className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                {product.badge}
              </span>
            )}
          </div>
        </motion.div>
      </div>
    );
  }

  const image = gallery[active] || gallery[0];

  function handleMove(e) {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setHoverPos({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
  }

  return (
    <div className="relative w-full mx-auto sm:max-w-[460px] lg:mx-0 lg:max-w-full lg:sticky lg:top-24">
      {/* Main image */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full rounded-xl sm:rounded-xl bg-white p-1 sm:p-1.5 ring-1 ring-line shadow-[0_24px_60px_-25px_rgba(27,22,17,0.25)] sm:shadow-[0_40px_100px_-30px_rgba(27,22,17,0.3)]"
      >
        <div
          ref={wrapRef}
          onMouseMove={handleMove}
          onMouseLeave={() => setHoverPos(null)}
          className="group relative aspect-square rounded-xl sm:rounded-xl overflow-hidden bg-champagne ring-1 ring-line cursor-zoom-in"
          onClick={() => onOpen(active)}
        >
          <img
            src={cdnImg(image, 1200)}
            alt={product.name}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out"
            style={
              hoverPos
                ? {
                    transformOrigin: `${hoverPos.x}% ${hoverPos.y}%`,
                    transform: "scale(1.7)",
                  }
                : undefined
            }
          />

          {/* Inner gold frame */}
          <div className="pointer-events-none absolute inset-3 rounded-xl ring-1 ring-white/40" />

          {/* Corner ornaments */}
          <CornerSparkle position="tl" />
          <CornerSparkle position="tr" />
          <CornerSparkle position="bl" />
          <CornerSparkle position="br" />

          {/* Gold medallion */}
          <div className="absolute top-3 left-3 sm:top-5 sm:left-5">
            <Medallion />
          </div>

          {/* Badge */}
          {product.badge && (
            <span className="absolute top-3 right-3 sm:top-5 sm:right-5 inline-flex items-center gap-1 sm:gap-1.5 rounded-full bg-white/95 backdrop-blur px-2 sm:px-3 py-0.5 sm:py-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.18em] sm:tracking-[0.24em] text-gold ring-1 ring-line shadow-sm">
              <Sparkles className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
              {product.badge}
            </span>
          )}

          {/* Bottom dark wash */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-black/55 to-transparent" />

          {/* Bottom-left caption — SKU · purity · counter */}
          <div className="absolute bottom-3 sm:bottom-4 left-3 sm:left-4 right-14 sm:right-16">
            <div className="text-[9px] sm:text-[10px] uppercase tracking-[0.24em] sm:tracking-[0.28em] text-white/90 drop-shadow font-semibold truncate">
              {product.sku}
              {product.purity && (
                <>
                  <span className="mx-1.5 text-gold-bright/80">◆</span>
                  {product.purity}
                </>
              )}
              <span className="mx-1.5 text-gold-bright/80">◆</span>
              <span className="text-gold-bright">
                {String(active + 1).padStart(2, "0")} /{" "}
                {String(gallery.length).padStart(2, "0")}
              </span>
            </div>
          </div>

          {/* Zoom hint pill — desktop hover only */}
          <div className="hidden sm:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink ring-1 ring-line shadow">
              <ZoomIn className="h-3 w-3" />
              Hover to zoom
            </span>
          </div>

          {/* Fullscreen control */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpen(active);
            }}
            aria-label="Open fullscreen"
            className="absolute bottom-3 sm:bottom-4 right-3 sm:right-4 inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-white/95 ring-1 ring-line text-ink shadow hover:bg-white hover:text-gold active:scale-95 transition"
          >
            <Maximize2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </button>

          {/* Prev / Next arrows — visible on mobile, hover on desktop */}
          {gallery.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActive((a) => (a - 1 + gallery.length) % gallery.length);
                }}
                aria-label="Previous image"
                className="absolute top-1/2 left-2 sm:left-3 -translate-y-1/2 inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-white/90 ring-1 ring-line text-ink shadow sm:opacity-0 sm:group-hover:opacity-100 hover:bg-white hover:text-gold active:scale-95 transition"
              >
                <ChevronLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActive((a) => (a + 1) % gallery.length);
                }}
                aria-label="Next image"
                className="absolute top-1/2 right-2 sm:right-3 -translate-y-1/2 inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-white/90 ring-1 ring-line text-ink shadow sm:opacity-0 sm:group-hover:opacity-100 hover:bg-white hover:text-gold active:scale-95 transition"
              >
                <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </button>
            </>
          )}
        </div>
      </motion.div>

      {/* Thumbnail strip — centered on mobile, scrollable on tablet+ */}
      {gallery.length > 1 && (
      <div className="mt-3 sm:mt-4 flex items-center justify-center sm:justify-start gap-2 overflow-x-auto overflow-y-hidden py-2 [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {gallery.map((img, i) => (
          <button
            key={img + i}
            type="button"
            onClick={() => setActive(i)}
            aria-label={`View image ${i + 1}`}
            className={`relative shrink-0 h-14 w-14 sm:h-20 sm:w-20 rounded-lg sm:rounded-xl overflow-hidden ring-1 transition-all ${
              i === active
                ? "ring-2 ring-gold shadow-md shadow-gold/25 scale-[1.04]"
                : "ring-line hover:ring-gold/60"
            }`}
          >
            <img
              src={cdnImg(img, 160)}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />
            {i === active && (
              <span className="absolute inset-0 ring-1 ring-gold-bright/60 rounded-lg sm:rounded-xl" />
            )}
          </button>
        ))}
      </div>
      )}
    </div>
  );
}

function Medallion() {
  return (
    <div className="relative h-12 w-12 sm:h-14 sm:w-14 flex items-center justify-center">
      <svg
        className="absolute inset-0 text-gold-bright animate-[spin_30s_linear_infinite]"
        viewBox="0 0 64 64"
        fill="none"
      >
        <circle
          cx="32"
          cy="32"
          r="30"
          stroke="currentColor"
          strokeWidth="0.6"
          strokeDasharray="2 3"
        />
      </svg>
      <div className="absolute inset-1.5 rounded-full bg-gradient-to-b from-gold-bright to-gold ring-1 ring-gold-pale/60 shadow-[0_8px_20px_-6px_rgba(154,116,49,0.6)]" />
      <div className="relative text-center text-white leading-none">
        <div className="marcellus italic text-[9px] sm:text-[10px]">RP</div>
        <div className="marcellus italic text-[9px] sm:text-[10px]">Gold</div>
        <div className="text-[5.5px] sm:text-[6px] tracking-[0.2em] mt-0.5">
          1978
        </div>
      </div>
    </div>
  );
}

function CornerSparkle({ position }) {
  const placement = {
    tl: "top-3 left-3",
    tr: "top-3 right-3",
    bl: "bottom-3 left-3",
    br: "bottom-3 right-3",
  }[position];
  return (
    <span
      aria-hidden
      className={`absolute ${placement} h-3 w-3 text-gold-bright pointer-events-none`}
    >
      <svg viewBox="0 0 12 12" fill="currentColor" className="h-full w-full">
        <path d="M6 0 L7 5 L12 6 L7 7 L6 12 L5 7 L0 6 L5 5 Z" />
      </svg>
    </span>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// PRODUCT INFO PANEL — pricing, specs, CTAs
// ═══════════════════════════════════════════════════════════════════════════

function ProductInfoPanel({
  product,
  qty,
  setQty,
  wished,
  onToggleWish,
  onShare,
  copied,
  message,
}) {
  const { waLink, telHref } = useSiteSettings();
  const outOfStock = product.available === false;
  const words = product.name.trim().split(/\s+/);
  const head = words.length > 1 ? words.slice(0, -1).join(" ") : words[0];
  const tail = words.length > 1 ? words[words.length - 1] : null;
  const collections = product.collections.map((c) => c.name).filter(Boolean);

  // Quick facts — only what the API actually returned.
  const v = product.variant || {};
  const quick = [
    { icon: Scale, label: "Gross weight", value: grams(v.grossWeight) },
    { icon: Layers, label: "Net weight", value: grams(v.netWeight) },
    { icon: Gem, label: "Purity", value: product.purity },
    { icon: Ruler, label: "Size", value: v.size || null },
    { icon: Sparkles, label: "Stone weight", value: grams(v.stoneWeight) },
    { icon: Tag, label: "Product type", value: product.productType },
  ].filter((c) => c.value);

  return (
    <div className="space-y-4 lg:space-y-5">
      {/* Header block */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="flex items-center gap-2 flex-wrap">
          {product.category && (
            <Link
              to={`/catalogue/${product.category.slug}`}
              className="inline-flex items-center gap-1 rounded-full bg-gold-pale/40 ring-1 ring-line px-2 py-0.5 text-[10px] uppercase tracking-[0.22em] font-semibold text-gold hover:ring-gold transition"
            >
              <span className="marcellus italic text-gold text-sm leading-none">§</span>
              {product.category.name}
            </Link>
          )}
          {product.purity && (
            <span className="inline-flex items-center gap-1 rounded-full bg-ink px-2 py-0.5 text-[10px] uppercase tracking-[0.22em] font-semibold text-gold-bright">
              <Gem className="h-2.5 w-2.5" />
              {product.purity}
            </span>
          )}
          {product.badge && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 ring-1 ring-emerald-200 px-2 py-0.5 text-[10px] uppercase tracking-[0.22em] font-semibold text-emerald-700">
              <Sparkles className="h-2.5 w-2.5" />
              {product.badge}
            </span>
          )}
          {product.visibility === "RETAILERS_ONLY" && (
            <span className="inline-flex items-center gap-1 rounded-full bg-ink/90 px-2 py-0.5 text-[10px] uppercase tracking-[0.22em] font-semibold text-gold-pale">
              Trade only
            </span>
          )}
        </div>

        <h1 className="mt-3 marcellus text-[26px] sm:text-[38px] lg:text-[48px] text-ink leading-[1.05] tracking-tight break-words">
          {head}
          {tail && (
            <>
              {" "}
              <span className="italic text-gold">{tail}</span>
            </>
          )}
        </h1>

        <div className="mt-3 flex items-center gap-x-3 gap-y-1.5 flex-wrap">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 text-[12px] font-semibold tracking-[0.12em] text-ink">
            <Tag className="h-3 w-3 text-gold" />
            SKU {product.sku}
          </span>
          {collections.length > 0 && (
            <span className="text-[11px] uppercase tracking-[0.22em] text-muted-ink font-semibold">
              {collections.join(" · ")}
            </span>
          )}
        </div>

        {product.shortDescription && (
          <p className="mt-3 text-[14px] leading-relaxed text-muted-ink">
            {product.shortDescription}
          </p>
        )}
      </motion.div>

      {/* Quick facts — real values only */}
      {quick.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.05 }}
          className="grid grid-cols-2 gap-2"
        >
          {quick.map((c) => (
            <SpecChip key={c.label} icon={c.icon} label={c.label} value={c.value} />
          ))}
        </motion.div>
      )}

      {/* Trade terms (approved retailers) or a quiet sign-in hint */}
      <TradeTerms product={product} />

      {/* Private trade quotation card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="relative rounded-xl bg-ink ring-1 ring-gold-bright/25 overflow-hidden shadow-[0_24px_60px_-25px_rgba(27,22,17,0.5)]"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(201,163,90,0.18),transparent_55%)]" />
        <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-gold-bright/70 to-transparent" />

        <div className="relative p-4 sm:p-5">
          <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.24em] sm:tracking-[0.28em] text-gold-bright font-semibold">
            <span className="h-1.5 w-1.5 rounded-full bg-gold-bright" />
            Private Trade Quotation
          </div>

          <div className="mt-3 flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-b from-gold-bright to-gold text-ink shadow-md shadow-gold/25">
              <ClipboardCheck className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="marcellus text-[22px] sm:text-[26px] text-white leading-tight">
                Quote on{" "}
                <span className="italic text-gold-bright">request.</span>
              </div>
              <div className="mt-1 text-[11.5px] text-white/70 leading-relaxed">
                Trade-only pricing — shared privately on enquiry, at the day&rsquo;s gold rate.
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Quantity + CTAs */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="rounded-xl bg-white ring-1 ring-line p-3.5 sm:p-4 shadow-[0_18px_40px_-22px_rgba(27,22,17,0.2)]"
      >
        {outOfStock && (
          <div className="flex items-start gap-2.5 rounded-xl bg-champagne/70 ring-1 ring-line px-3.5 py-3 text-ink">
            <Ban className="mt-0.5 h-4 w-4 shrink-0 text-muted-ink" />
            <div>
              <div className="text-[13px] font-semibold">Currently out of stock</div>
              <div className="mt-0.5 text-[12px] text-muted-ink leading-relaxed">
                This piece isn’t available to order right now. Explore similar designs below, or check back soon.
              </div>
            </div>
          </div>
        )}

        <div className={`flex items-center justify-between gap-3 flex-wrap ${outOfStock ? "hidden" : ""}`}>
          <div className="flex items-center gap-2.5 sm:gap-3">
            <span className="text-[10px] sm:text-[10.5px] uppercase tracking-[0.2em] sm:tracking-[0.24em] font-semibold text-muted-ink">
              Quantity
            </span>
            <div className="inline-flex items-center rounded-full ring-1 ring-line bg-white overflow-hidden">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="h-10 w-10 sm:h-9 sm:w-9 inline-flex items-center justify-center text-muted-ink hover:bg-ivory hover:text-gold active:scale-95 transition"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <div className="w-10 text-center text-sm font-semibold text-ink">
                {qty}
              </div>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty((q) => Math.min(99, q + 1))}
                className="h-10 w-10 sm:h-9 sm:w-9 inline-flex items-center justify-center text-muted-ink hover:bg-ivory hover:text-gold active:scale-95 transition"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Primary CTA — hidden while out of stock */}
        {!outOfStock && (
          <div className="mt-4">
            <a
              href={waLink(message)}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] hover:bg-[#1ebe5a] active:scale-[0.99] px-4 py-3 text-[12px] sm:text-[12.5px] font-semibold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-white shadow-[0_14px_28px_-12px_rgba(37,211,102,0.5)] transition-all"
            >
              <MessageCircle className="h-4 w-4 shrink-0" />
              <span className="truncate">Enquire on WhatsApp</span>
            </a>
          </div>
        )}

        {/* Retailer-only: add to bulk enquiry basket */}
        <RetailerBasketRow product={product} qty={qty} outOfStock={outOfStock} />

        {/* Secondary actions */}
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={onToggleWish}
            aria-label={wished ? "Remove from lookbook" : "Save to lookbook"}
            className={`inline-flex items-center justify-center gap-1.5 rounded-full px-2 py-2 text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] sm:tracking-[0.18em] ring-1 transition ${
              wished
                ? "bg-rose-50 ring-rose-200 text-rose-700"
                : "bg-white ring-line text-ink hover:ring-gold hover:text-gold"
            }`}
          >
            <Heart
              className={`h-3.5 w-3.5 shrink-0 ${
                wished ? "fill-rose-500 text-rose-500" : ""
              }`}
            />
            <span className="truncate">{wished ? "Saved" : "Save"}</span>
          </button>
          <button
            type="button"
            onClick={onShare}
            aria-label="Share product"
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-white ring-1 ring-line hover:ring-gold hover:text-gold px-2 py-2 text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] sm:tracking-[0.18em] text-ink transition"
          >
            {copied ? (
              <>
                <ClipboardCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span className="truncate">Copied</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Share</span>
              </>
            )}
          </button>
          <a
            href={telHref}
            aria-label="Call sales desk"
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-white ring-1 ring-line hover:ring-gold hover:text-gold px-2 py-2 text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] sm:tracking-[0.18em] text-ink transition"
          >
            <Phone className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Call</span>
          </a>
        </div>
      </motion.div>

    </div>
  );
}

/**
 * Tunch / wastage for this piece. The API includes `tradeTerms` only for a
 * logged-in, KYC-approved retailer — everyone else gets a quiet hint.
 */
function TradeTerms({ product }) {
  const { retailer, loading } = useRetailerAuth();
  const t = product.tradeTerms;
  const tunch = percent(t?.tunch);
  const wastage = percent(t?.wastage);

  if (tunch || wastage) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.08 }}
        className="rounded-xl border border-gold/30 bg-ivory p-4"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="text-[11px] font-medium uppercase tracking-[0.32em] text-gold">
            Your trade terms
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-700 ring-1 ring-emerald-200">
            <BadgeCheck className="h-3 w-3" />
            Approved
          </span>
        </div>
        <dl className="mt-3 grid grid-cols-2 gap-2">
          {tunch && (
            <div className="rounded-lg border border-line bg-white px-3 py-2.5">
              <dt className="text-[9.5px] font-semibold uppercase tracking-[0.2em] text-muted-ink">
                Tunch
              </dt>
              <dd className="marcellus mt-0.5 text-[22px] leading-none text-ink">{tunch}</dd>
            </div>
          )}
          {wastage && (
            <div className="rounded-lg border border-line bg-white px-3 py-2.5">
              <dt className="text-[9.5px] font-semibold uppercase tracking-[0.2em] text-muted-ink">
                Wastage
              </dt>
              <dd className="marcellus mt-0.5 text-[22px] leading-none text-ink">{wastage}</dd>
            </div>
          )}
        </dl>
        <p className="mt-2.5 text-[11.5px] leading-relaxed text-muted-ink">
          Confidential to your account. Final pricing is confirmed on your quotation.
        </p>
      </motion.div>
    );
  }

  // Approved but no terms on this piece — nothing to hint at.
  if (loading || retailer?.status === "APPROVED") return null;

  const to = retailer ? "/kyc-status" : "/login";
  const text = retailer
    ? "Trade terms (tunch & wastage) unlock once your KYC is approved."
    : "Log in as an approved retailer to see trade terms (tunch & wastage).";

  return (
    <Link
      to={to}
      className="group flex items-center gap-3 rounded-xl border border-dashed border-line bg-ivory/60 px-3.5 py-3 text-[12.5px] text-muted-ink transition-colors hover:border-gold hover:text-ink"
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-white text-gold">
        <Lock className="h-3.5 w-3.5" />
      </span>
      <span className="min-w-0 flex-1">{text}</span>
      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-gold transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

function SpecChip({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl bg-white ring-1 ring-line px-3 py-2.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-champagne ring-1 ring-line text-gold">
        <Icon className="h-3.5 w-3.5" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[9.5px] uppercase tracking-[0.2em] text-muted-ink font-semibold truncate">
          {label}
        </div>
        <div className="marcellus text-[13.5px] text-ink leading-tight truncate">
          {value}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Certification strip
// ═══════════════════════════════════════════════════════════════════════════

function CertificationStrip() {
  const cells = [
    { icon: Award, label: "Hallmarked", meta: "BIS promise" },
    { icon: ShieldCheck, label: "Trade-only", meta: "Verified retailers" },
    { icon: BadgeCheck, label: "Private", meta: "Quotes on enquiry" },
    { icon: Truck, label: "Insured", meta: "Pan-India dispatch" },
  ];

  return (
    <div className="relative mt-2">
      <div className="mx-auto w-full max-w-[1500px] px-4 sm:px-8 lg:px-12 2xl:px-16">
        <div className="relative rounded-xl bg-ink ring-1 ring-gold-bright/20 overflow-hidden shadow-[0_30px_80px_-30px_rgba(27,22,17,0.5)]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(201,163,90,0.14),transparent_55%)]" />
          <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-gold-bright/60 to-transparent" />

          <div className="relative grid grid-cols-2 lg:grid-cols-4 divide-x divide-white/10">
            {cells.map(({ icon: Icon, label, meta }) => (
              <div
                key={label}
                className="flex items-center gap-2.5 sm:gap-3.5 px-3.5 sm:px-6 py-4 sm:py-5"
              >
                <span className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full bg-white/5 ring-1 ring-gold-bright/30 text-gold-bright">
                  <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                </span>
                <div className="min-w-0">
                  <div className="text-[10.5px] sm:text-[12px] font-semibold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-gold-bright truncate">
                    {label}
                  </div>
                  <div className="text-[10px] sm:text-[11px] text-white/65 truncate">
                    {meta}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// TABS — Description / Specs / Craftsmanship / Care / Shipping
// ═══════════════════════════════════════════════════════════════════════════

const TABS = [
  { id: "description", label: "Description" },
  { id: "specs", label: "Specifications" },
  { id: "care", label: "Care guide" },
  { id: "shipping", label: "Shipping" },
];

function DetailTabs({ product, hasDescription, activeTab, setActiveTab }) {
  const tabs = hasDescription ? TABS : TABS.filter((t) => t.id !== "description");
  return (
    <div className="relative rounded-xl sm:rounded-xl bg-white p-[2px] ring-1 ring-line shadow-[0_20px_60px_-25px_rgba(27,22,17,0.18)] sm:shadow-[0_30px_80px_-30px_rgba(27,22,17,0.22)]">
      <div className="relative rounded-xl sm:rounded-xl bg-ivory overflow-hidden">
        {/* Tab bar */}
        <div className="relative border-b border-line bg-white">
          <div className="flex items-center gap-1 overflow-x-auto overflow-y-hidden px-2 sm:px-5 [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {tabs.map((t) => {
              const active = t.id === activeTab;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`relative shrink-0 px-2.5 sm:px-4 py-3 sm:py-3.5 text-[10.5px] sm:text-[11px] uppercase tracking-[0.18em] sm:tracking-[0.24em] font-semibold transition-colors ${
                    active
                      ? "text-gold"
                      : "text-muted-ink hover:text-gold"
                  }`}
                >
                  {t.label}
                  {active && (
                    <motion.span
                      layoutId="pdpTabIndicator"
                      className="absolute inset-x-2 bottom-0 h-[2px] bg-gold rounded-full"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                </button>
              );
            })}
          </div>
          {/* Mobile right-edge fade for scrollable cue */}
          <div className="pointer-events-none sm:hidden absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-white to-transparent" />
        </div>

        {/* Tab body */}
        <div className="relative p-4 sm:p-7 lg:p-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              {activeTab === "description" && hasDescription && (
                <TabDescription product={product} />
              )}
              {activeTab === "specs" && <TabSpecs product={product} />}
              {activeTab === "care" && <TabCare />}
              {activeTab === "shipping" && <TabShipping />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function TabDescription({ product }) {
  const facts = specRows(product).slice(0, 6);
  return (
    <div className="grid lg:grid-cols-12 gap-6 lg:gap-8">
      <div className="lg:col-span-7">
        <h3 className="marcellus text-[22px] sm:text-2xl lg:text-3xl text-ink leading-tight">
          About this <span className="italic text-gold">piece.</span>
        </h3>
        {product.shortDescription && product.description && (
          <p className="mt-4 text-[15px] sm:text-[16px] text-ink/80 leading-relaxed">
            {product.shortDescription}
          </p>
        )}
        <p className="mt-4 whitespace-pre-line text-[14px] sm:text-[15px] text-muted-ink leading-relaxed">
          {product.description || product.shortDescription}
        </p>
      </div>

      <aside className="lg:col-span-5">
        <div className="rounded-xl bg-white ring-1 ring-line p-5 shadow-sm">
          <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.32em] text-gold font-medium">
            <Crown className="h-3 w-3" />
            At a glance
          </div>
          <dl className="mt-3 divide-y divide-line">
            {facts.map(([k, val]) => (
              <div key={k} className="flex items-center justify-between gap-3 py-2 text-[12.5px]">
                <dt className="text-muted-ink">{k}</dt>
                <dd className="min-w-0 truncate text-right font-medium text-ink">{val}</dd>
              </div>
            ))}
          </dl>
        </div>
      </aside>
    </div>
  );
}

function TabSpecs({ product }) {
  const rows = specRows(product);
  const synced =
    product.isErp && product.lastSyncedAt
      ? new Date(product.lastSyncedAt).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : null;

  return (
    <div>
      <h3 className="marcellus text-[22px] sm:text-2xl lg:text-3xl text-ink leading-tight">
        Detailed{" "}
        <span className="italic text-gold">specifications.</span>
      </h3>
      <p className="mt-2 text-[12.5px] sm:text-[13px] text-muted-ink">
        {synced
          ? `Synced from our inventory records · last updated ${synced}.`
          : "As recorded in our catalogue."}
      </p>

      <div className="mt-5 rounded-xl ring-1 ring-line overflow-hidden bg-white">
        <dl className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-line">
          {rows.map((r, idx) => (
            <div
              key={r[0]}
              className={`flex items-center justify-between gap-3 px-3.5 sm:px-4 py-2.5 text-[12px] sm:text-[12.5px] ${
                idx % 2 === 0 ? "bg-ivory" : "bg-white"
              }`}
            >
              <dt className="text-muted-ink uppercase tracking-[0.14em] sm:tracking-[0.16em] font-semibold text-[10px] sm:text-[10.5px] shrink-0">
                {r[0]}
              </dt>
              <dd className="text-ink font-medium text-right marcellus min-w-0 truncate">
                {r[1]}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      {product.tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {product.tags.map((t) => (
            <span
              key={t}
              className="rounded-full border border-line bg-white px-2.5 py-0.5 text-[11px] text-muted-ink"
            >
              {t}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function TabCare() {
  const tips = [
    {
      icon: ShieldCheck,
      title: "Store separately",
      body: "Wrap in the velvet pouch to avoid abrasion from harder pieces.",
    },
    {
      icon: RefreshCcw,
      title: "Daily polish",
      body: "Use the provided lint cloth — never paper towels or detergents.",
    },
    {
      icon: Info,
      title: "Avoid moisture",
      body: "Remove before bathing, swimming, perfume application or salon visits.",
    },
    {
      icon: Truck,
      title: "Annual checkup",
      body: "Drop in once a year — we re-polish & re-plate complimentary for life.",
    },
  ];
  return (
    <div>
      <h3 className="marcellus text-[22px] sm:text-2xl lg:text-3xl text-ink leading-tight">
        Care{" "}
        <span className="italic text-gold">like an heirloom.</span>
      </h3>
      <p className="mt-2 text-[13px] text-muted-ink max-w-2xl">
        Gold ages in lustre, not in value. A few simple habits keep every piece
        looking the way it left our karkhana.
      </p>
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {tips.map((t) => (
          <div
            key={t.title}
            className="flex items-start gap-3 rounded-xl bg-white ring-1 ring-line p-4"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-champagne ring-1 ring-line text-gold">
              <t.icon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="marcellus text-[16px] text-ink leading-tight">
                {t.title}
              </div>
              <div className="mt-1 text-[12.5px] text-muted-ink leading-relaxed">
                {t.body}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TabShipping() {
  const cells = [
    {
      icon: Truck,
      title: "Dispatch on confirmation",
      body: "Timelines are confirmed with your quotation, based on availability of the piece.",
    },
    {
      icon: ShieldCheck,
      title: "Fully insured",
      body: "Each consignment is insured at the trade value till proof of delivery.",
    },
    {
      icon: RefreshCcw,
      title: "Trade buyback",
      body: "Buyback and exchange terms are shared by your trade desk with each quotation.",
    },
    {
      icon: BadgeCheck,
      title: "Hallmark assurance",
      body: "Any hallmark discrepancy is resolved by our desk at our cost.",
    },
  ];
  return (
    <div>
      <h3 className="marcellus text-[22px] sm:text-2xl lg:text-3xl text-ink leading-tight">
        Trade-only{" "}
        <span className="italic text-gold">logistics.</span>
      </h3>
      <p className="mt-2 text-[13px] text-muted-ink max-w-2xl">
        Built for the B2B floor — every consignment routes through insured,
        trade-grade lanes. Exact terms are confirmed on your quotation.
      </p>
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {cells.map((c) => (
          <div
            key={c.title}
            className="flex items-start gap-3 rounded-xl bg-white ring-1 ring-line p-4"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-gold-bright">
              <c.icon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="marcellus text-[16px] text-ink leading-tight">
                {c.title}
              </div>
              <div className="mt-1 text-[12.5px] text-muted-ink leading-relaxed">
                {c.body}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Craftsmanship feature block — magazine-style hero
// ═══════════════════════════════════════════════════════════════════════════

// Atelier photography for the "behind this piece" story. Deliberately not the
// product's own gallery: reusing those repeated the hero shot (or showed an
// unrelated piece) under a "photographed in the atelier" caption.
const ATELIER_IMAGES = {
  bench: "https://images.unsplash.com/photo-1609619742069-f5e18afeef17?w=1100&q=75&auto=format&fit=crop",
  setting: "https://images.unsplash.com/photo-1628058494685-6c2f796ac24a?w=600&q=75&auto=format&fit=crop",
};

function CraftsmanshipBlock() {
  const img1 = ATELIER_IMAGES.bench;
  const img2 = ATELIER_IMAGES.setting;

  return (
    <article className="relative rounded-xl sm:rounded-xl bg-ivory ring-1 ring-line overflow-hidden shadow-[0_20px_60px_-25px_rgba(27,22,17,0.18)] sm:shadow-[0_30px_80px_-30px_rgba(27,22,17,0.25)]">
      <div className="pointer-events-none absolute -top-24 -right-20 h-72 w-72 rounded-full bg-gold-pale/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-champagne/60 blur-3xl" />

      <div className="grid grid-cols-1 lg:grid-cols-12 lg:min-h-[420px]">
        {/* Photo cluster — explicit aspect on mobile so grid doesn't collapse */}
        <div className="relative order-2 lg:order-1 lg:col-span-7 grid grid-cols-3 grid-rows-3 gap-1.5 p-3 sm:p-4 aspect-[5/4] sm:aspect-[7/5] lg:aspect-auto">
          <div className="col-span-2 row-span-3 relative rounded-xl sm:rounded-xl overflow-hidden ring-1 ring-line bg-champagne">
            <img
              src={cdnImg(img1, 900)}
              alt="Karigar soldering gold at the bench"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-black/30 to-transparent" />
            <div className="absolute top-2 left-2 sm:top-3 sm:left-3 scale-90 sm:scale-100 origin-top-left">
              <Medallion />
            </div>
            <div className="absolute bottom-2 sm:bottom-3 left-3 sm:left-4 right-3 sm:right-4 text-[8.5px] sm:text-[9.5px] uppercase tracking-[0.24em] sm:tracking-[0.3em] text-white/85 truncate">
              Inside the RP Gold atelier
            </div>
          </div>
          <div className="col-span-1 row-span-2 relative rounded-xl sm:rounded-xl overflow-hidden ring-1 ring-line bg-champagne">
            <img
              src={cdnImg(img2, 500)}
              alt="Hand-setting a stone into a ring"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
          <div className="col-span-1 row-span-1 relative rounded-xl sm:rounded-xl overflow-hidden ring-1 ring-line bg-champagne flex items-center justify-center">
            <div className="text-center px-1.5 sm:px-2">
              <div className="marcellus italic text-xl sm:text-2xl text-gold leading-none">
                VI
              </div>
              <div className="mt-0.5 sm:mt-1 text-[7.5px] sm:text-[8.5px] uppercase tracking-[0.18em] sm:tracking-[0.24em] text-gold font-semibold">
                Hand
                <br />
                stations
              </div>
            </div>
          </div>
        </div>

        {/* Copy */}
        <div className="relative order-1 lg:order-2 lg:col-span-5 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
          <div className="inline-flex items-center gap-2 sm:gap-2.5 text-[9.5px] sm:text-[10px] uppercase tracking-[0.24em] sm:tracking-[0.32em] text-gold font-medium">
            <span className="marcellus italic text-base text-gold">§</span>
            The Karkhana · Our atelier
          </div>

          <h2 className="mt-3 sm:mt-4 marcellus text-[26px] sm:text-3xl lg:text-[40px] text-ink leading-tight">
            Six hands.{" "}
            <span className="italic text-gold">One signature.</span>
          </h2>

          <p className="mt-3 sm:mt-4 text-[13px] sm:text-[14px] text-muted-ink leading-relaxed max-w-md">
            Our designs pass through dedicated hand stations — wax, cast,
            file, polish, set and hallmark — before they reach the trade
            floor. Quality is signed off in-house on every consignment.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3 sm:gap-4">
            <Link
              to="/about"
              className="inline-flex items-center gap-2 rounded-full bg-ink hover:bg-ink-soft px-4 sm:px-5 py-2.5 sm:py-3 text-[11px] sm:text-[12px] font-semibold uppercase tracking-[0.18em] sm:tracking-[0.2em] text-white transition-all [&>svg]:text-gold-bright"
            >
              Atelier Story
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              to="/collections"
              className="text-[11px] sm:text-[11.5px] uppercase tracking-[0.22em] sm:tracking-[0.26em] font-semibold text-ink hover:text-gold transition-colors border-b border-gold/40 hover:border-gold pb-1"
            >
              All Collections →
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Related products — live catalogue rail (same look as the home rails)
// ═══════════════════════════════════════════════════════════════════════════

const RELATED_MIN = 4;
const RELATED_MAX = 10;

/**
 * Same-category products first; when the category is small, tops up with
 * other live designs so the rail never looks empty. Mock data is never used.
 */
function useRelatedProducts(product) {
  const [state, setState] = useState({ loading: true, items: [], sameCategory: true });

  useEffect(() => {
    let active = true;
    setState({ loading: true, items: [], sameCategory: true });

    const safeList = (params) =>
      publicCatalogueApi
        .list(params)
        .then((d) => d?.data || [])
        .catch(() => []);

    const notCurrent = (p) => p.id !== product.id;

    const catSlug = product.category?.slug;
    const firstBatch = catSlug
      ? safeList({ category: catSlug, limit: RELATED_MAX + 1, page: 1 })
      : Promise.resolve([]);
    firstBatch.then(
      async (sameRaw) => {
        const same = sameRaw.filter(notCurrent);
        let items = same;
        if (same.length < RELATED_MIN) {
          const seen = new Set(same.map((p) => p.id));
          const others = (await safeList({ limit: 24, page: 1 })).filter(
            (p) => notCurrent(p) && !seen.has(p.id)
          );
          items = [...same, ...others];
        }
        if (!active) return;
        setState({
          loading: false,
          items: items.slice(0, RELATED_MAX),
          sameCategory: same.length >= RELATED_MIN,
        });
      }
    );

    return () => {
      active = false;
    };
  }, [product.id, product.category?.slug]);

  return state;
}

const RAIL_ITEM =
  "w-[calc((100%-16px)/2.1)] shrink-0 snap-start md:w-[calc((100%-40px)/3)] lg:w-[calc((100%-60px)/4)] xl:w-[calc((100%-80px)/5)]";

function RailCardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-square rounded-2xl bg-champagne" />
      <div className="mt-3 h-4 w-3/4 rounded bg-champagne" />
      <div className="mt-2 h-3 w-1/2 rounded bg-champagne" />
      <div className="mt-3 h-9 rounded-full bg-champagne" />
    </div>
  );
}

function ProductRail({ className = "", eyebrow, title, accent, desc, viewAll, loading, items }) {
  const { trackRef, edges, scroll } = useCarousel();

  return (
    <section className={`py-14 sm:py-20 ${className}`}>
      <div className="relative mx-auto w-full max-w-[1500px] px-4 sm:px-8 lg:px-12 2xl:px-16">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHead align="left" eyebrow={eyebrow} title={title} accent={accent} desc={desc} />
          <div className="flex items-center gap-3 self-start sm:self-auto">
            {viewAll && (
              <Link
                to={viewAll.to}
                className="group inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white px-5 py-2.5 text-[13px] font-medium text-ink transition-colors hover:border-gold hover:text-gold"
              >
                {viewAll.label}
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            )}
            <CarouselArrows edges={edges} scroll={scroll} />
          </div>
        </div>

        <div className="mt-10">
          <CarouselTrack trackRef={trackRef} gapClass="gap-4 md:gap-5">
            {loading
              ? Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className={RAIL_ITEM}>
                    <RailCardSkeleton />
                  </div>
                ))
              : items.map((p) => (
                  <div key={p.id} className={RAIL_ITEM}>
                    <CatalogueProductCard product={p} />
                  </div>
                ))}
          </CarouselTrack>
        </div>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Velvet CTA
// ═══════════════════════════════════════════════════════════════════════════

function VelvetTradeCTA() {
  const { waLink } = useSiteSettings();
  return (
    <div className="relative rounded-xl sm:rounded-xl overflow-hidden ring-1 ring-gold-bright/20 shadow-[0_24px_80px_-30px_rgba(27,22,17,0.45)] sm:shadow-[0_40px_120px_-40px_rgba(27,22,17,0.55)]">
      <div className="absolute inset-0 bg-ink" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(201,163,90,0.2),transparent_60%)]" />

      <div className="relative p-6 sm:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 sm:gap-2.5 text-[9.5px] sm:text-[10px] uppercase tracking-[0.24em] sm:tracking-[0.32em] text-gold-bright font-medium">
            <Crown className="h-3 w-3" />
            Trade Access · By Invitation
          </div>
          <h3 className="mt-3 marcellus text-[26px] sm:text-4xl lg:text-[40px] text-white leading-tight max-w-xl">
            An archive that{" "}
            <span className="italic text-gold-bright">only opens</span> with a signature.
          </h3>
          <p className="mt-3 text-[13px] sm:text-[13.5px] text-white/70 leading-relaxed max-w-lg">
            Approved retailers unlock the full trade archive with their own trade
            terms, a dedicated WhatsApp desk and private quotations.
          </p>
        </div>
        <div className="lg:col-span-5 flex flex-col gap-2.5">
          <Link
            to="/register"
            className="group inline-flex items-center justify-center gap-2 sm:gap-3 rounded-full bg-gradient-to-b from-gold-bright to-gold px-5 sm:px-6 py-3 sm:py-3.5 text-[12px] sm:text-[12.5px] font-semibold uppercase tracking-[0.18em] sm:tracking-[0.22em] text-ink shadow-lg shadow-gold/25 hover:shadow-gold/45 transition-all"
          >
            <span className="truncate">Request Trade Access</span>
            <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" />
          </Link>
          <a
            href={waLink()}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 sm:gap-3 rounded-full border border-white/25 hover:bg-white/10 px-5 sm:px-6 py-3 sm:py-3.5 text-[12px] sm:text-[12.5px] font-medium uppercase tracking-[0.18em] sm:tracking-[0.22em] text-white transition-colors"
          >
            <MessageCircle className="h-4 w-4 text-emerald-300 shrink-0" />
            <span className="truncate">WhatsApp the desk</span>
          </a>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Sticky mobile action bar
// ═══════════════════════════════════════════════════════════════════════════

function MobileStickyBar({ product, message }) {
  const { waLink } = useSiteSettings();
  return (
    <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 pointer-events-none">
      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-auto bg-white border-t border-line shadow-[0_-12px_40px_-12px_rgba(27,22,17,0.18)] px-4 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] flex items-center gap-2"
      >
        <div className="min-w-0 flex-1 px-1.5">
          <div className="text-[8.5px] sm:text-[9.5px] uppercase tracking-[0.18em] sm:tracking-[0.2em] text-gold font-semibold truncate">
            {[product.sku, product.purity, product.category?.name].filter(Boolean).join(" · ")}
          </div>
          <div className="marcellus text-[15px] sm:text-[16px] text-ink leading-tight truncate">
            {product.name}
          </div>
        </div>
        <a
          href={waLink(message)}
          target="_blank"
          rel="noreferrer"
          aria-label="Enquire on WhatsApp"
          className="shrink-0 inline-flex items-center gap-1 sm:gap-1.5 rounded-full bg-ink hover:bg-ink-soft active:scale-95 px-3.5 sm:px-4 py-2 sm:py-2.5 [&>svg]:text-gold-bright text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] sm:tracking-[0.18em] text-white shadow-md transition-all"
        >
          <MessageCircle className="h-3.5 w-3.5 shrink-0" />
          <span>Enquire</span>
        </a>
      </motion.div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Lightbox
// ═══════════════════════════════════════════════════════════════════════════

function Lightbox({ images, startIndex, onClose, productName }) {
  const [idx, setIdx] = useState(startIndex || 0);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") setIdx((i) => (i - 1 + images.length) % images.length);
      if (e.key === "ArrowRight") setIdx((i) => (i + 1) % images.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [images.length, onClose]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-[60] bg-ink/92 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close fullscreen"
        className="absolute top-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/20 text-white hover:bg-white/20 active:scale-95 transition"
      >
        <X className="h-5 w-5" />
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setIdx((i) => (i - 1 + images.length) % images.length);
        }}
        aria-label="Previous"
        className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/20 text-white hover:bg-white/20 active:scale-95 transition"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setIdx((i) => (i + 1) % images.length);
        }}
        aria-label="Next"
        className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/20 text-white hover:bg-white/20 active:scale-95 transition"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      <motion.img
        key={idx}
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        src={cdnImg(images[idx], 1600)}
        alt={productName}
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[88vh] max-w-[92vw] object-contain rounded-xl ring-1 ring-gold-bright/30 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)]"
      />

      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 inline-flex items-center gap-2 rounded-full bg-white/10 ring-1 ring-white/20 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.22em] text-gold-bright font-semibold">
        {String(idx + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
        <span className="text-gold-bright/70">◆</span>
        {productName}
      </div>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Section heading + Parchment
// ═══════════════════════════════════════════════════════════════════════════

function SectionHeading({ volume, kicker, title, italic, suffix, cta }) {
  return (
    <header className="mb-6 sm:mb-9">
      <div className="flex items-end justify-between gap-3 sm:gap-4 flex-wrap">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-2 sm:gap-2.5 text-[9.5px] sm:text-[10px] uppercase tracking-[0.24em] sm:tracking-[0.32em] text-gold font-medium">
            <span className="marcellus italic text-base text-gold leading-none">
              §
            </span>
            <span className="truncate">
              {volume} · {kicker}
            </span>
          </div>
          <h2 className="mt-2.5 sm:mt-3 marcellus text-[22px] sm:text-3xl lg:text-[40px] text-ink leading-[1.05]">
            {title} <span className="italic text-gold">{italic}</span>
            {suffix ? `${suffix}` : ""}
          </h2>
          <div className="mt-2.5 sm:mt-3 h-px w-12 sm:w-16 bg-gradient-to-r from-gold to-transparent" />
        </div>
        {cta && (
          <Link
            to={cta.to}
            className="group inline-flex items-center gap-2 text-[10.5px] sm:text-[11px] uppercase tracking-[0.22em] sm:tracking-[0.26em] font-semibold text-ink hover:text-gold transition-colors"
          >
            {cta.label}
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>
    </header>
  );
}

function ParchmentBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(201,163,90,0.08),transparent_55%)]" />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// 404 / not found
// ═══════════════════════════════════════════════════════════════════════════

function NotFoundBlock({ onBack }) {
  return (
    <div className="pt-32 pb-24 min-h-[70vh] flex items-center">
      <div className="mx-auto max-w-xl text-center px-6">
        <div className="inline-flex items-center gap-2.5 text-[10px] uppercase tracking-[0.32em] text-gold font-medium">
          <span className="marcellus italic text-gold">§</span>
          Lost in the archive
        </div>
        <h1 className="mt-4 marcellus text-4xl sm:text-5xl text-ink leading-tight">
          This piece has{" "}
          <span className="italic text-gold">slipped</span> the vault.
        </h1>
        <p className="mt-3 text-[14px] text-muted-ink">
          The SKU you followed has been retired or never existed. Browse the open
          catalogue to find a companion.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-gold-bright to-gold px-5 py-3 text-[12px] font-semibold uppercase tracking-[0.22em] text-ink shadow-lg shadow-gold/25 hover:shadow-gold/45 transition-shadow"
          >
            Back to Catalogue
            <ArrowRight className="h-4 w-4" />
          </button>
          <Link
            to="/collections"
            className="text-[11px] uppercase tracking-[0.26em] font-semibold text-ink hover:text-gold transition-colors border-b border-gold/40 pb-1"
          >
            Browse Collections →
          </Link>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Retailer-only bulk enquiry row — invisible for guests, gives signed-in
// retailers a one-click way to add this design (any variant) to their basket.
// ═══════════════════════════════════════════════════════════════════════════

function RetailerBasketRow({ product, qty = 1, outOfStock = false }) {
  const { retailer } = useRetailerAuth();
  const { count } = useBasket();

  if (!retailer) return null;

  const isApproved = retailer.status === "APPROVED";
  const trade = product.visibility === "RETAILERS_ONLY";

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-line bg-ivory px-3 py-2.5">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-[10px] font-bold text-gold-bright">
        RP
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[12px] font-semibold text-ink">
          {isApproved
            ? "Add to your bulk enquiry basket"
            : "KYC approval required to raise enquiries"}
          {trade && (
            <span className="ml-2 rounded-full bg-ink px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.1em] text-gold-bright">
              Trade only
            </span>
          )}
        </div>
        <div className="mt-0.5 text-[11px] text-muted-ink">
          {count > 0
            ? `${count} item${count === 1 ? "" : "s"} already in your basket`
            : "Build a multi-item enquiry, submit in one go."}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {count > 0 && (
          <Link
            to="/portal/basket"
            className="text-[11.5px] font-semibold text-gold hover:underline"
          >
            View basket →
          </Link>
        )}
        <AddToEnquiryButton
          slug={product.slug || product.sku}
          product={product._apiProduct}
          quantity={qty}
          outOfStock={outOfStock}
          variant="compact"
        />
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Skeleton — mirrors the real PDP layout so there's no layout shift on load
// ═══════════════════════════════════════════════════════════════════════════

function ProductDetailSkeleton() {
  return (
    <>
      {/* Breadcrumb-ish bar */}
      <section className="border-b border-line bg-ivory">
        <div className="mx-auto w-full max-w-[1500px] px-4 py-4 sm:px-8 lg:px-12">
          <div className="h-3 w-56 animate-pulse rounded bg-champagne" />
        </div>
      </section>

      <section className="bg-white pb-16 pt-6 sm:pt-10">
        <div className="mx-auto w-full max-w-[1500px] px-4 sm:px-8 lg:px-12">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Gallery */}
            <div className="lg:col-span-6">
              <div className="aspect-square animate-pulse rounded-xl bg-champagne" />
              <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-6">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className="aspect-square animate-pulse rounded-lg bg-champagne"
                  />
                ))}
              </div>
            </div>

            {/* Info side */}
            <div className="lg:col-span-6">
              <div className="h-3 w-24 animate-pulse rounded bg-gold-pale/50" />
              <div className="mt-3 h-9 w-3/4 animate-pulse rounded bg-champagne" />
              <div className="mt-2 h-9 w-1/2 animate-pulse rounded bg-champagne" />

              <div className="mt-5 flex flex-wrap gap-3">
                <div className="h-5 w-28 animate-pulse rounded bg-champagne" />
                <div className="h-5 w-32 animate-pulse rounded bg-champagne" />
                <div className="h-5 w-24 animate-pulse rounded bg-champagne" />
              </div>

              <div className="mt-6 space-y-2">
                <div className="h-3 w-full animate-pulse rounded bg-champagne" />
                <div className="h-3 w-5/6 animate-pulse rounded bg-champagne" />
                <div className="h-3 w-4/6 animate-pulse rounded bg-champagne" />
              </div>

              {/* Variants block */}
              <div className="mt-7">
                <div className="mb-3 h-3 w-24 animate-pulse rounded bg-champagne" />
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-16 animate-pulse rounded-xl bg-champagne"
                    />
                  ))}
                </div>
              </div>

              {/* CTAs */}
              <div className="mt-7 space-y-2">
                <div className="h-12 w-full animate-pulse rounded-xl bg-gold-pale/50" />
                <div className="h-12 w-full animate-pulse rounded-xl bg-champagne" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
