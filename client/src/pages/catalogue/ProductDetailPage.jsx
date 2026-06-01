import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2 } from "lucide-react";
import { publicCatalogueApi } from "../../api/publicCatalogue";
import AddToEnquiryButton from "../../components/catalogue/AddToEnquiryButton";
import { useRetailerAuth } from "../../context/RetailerAuthContext";
import { useBasket } from "../../context/BasketContext";
import { useSiteSettings } from "../../context/SiteSettingsContext";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  Boxes,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Copy,
  Crown,
  Diamond,
  ExternalLink,
  Gem,
  Heart,
  Info,
  Maximize2,
  MessageCircle,
  Minus,
  Package,
  Phone,
  Plus,
  RefreshCcw,
  Ruler,
  Scale,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  Truck,
  X,
  ZoomIn,
} from "lucide-react";
import HomeLayout from "../../components/home/HomeLayout";
import SectionHead from "../../components/home/SectionHead";
import {
  CATEGORIES,
  PRODUCTS,
  categoryLabel,
  formatWeight,
} from "../../components/catalogue/_data";

/**
 * Adapter — maps the publicCatalogueApi product shape onto the legacy mock
 * shape used throughout this 1800-line page. Keeps the entire UI untouched.
 */
function adaptApiProduct(p) {
  if (!p) return null;
  const v = p.variants?.[0];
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
    description: p.description,
    shortDescription: p.shortDescription,
    category: p.category?.slug || "other",
    subcategory: p.productType || "Standard",
    purity: v?.purity?.name || "—",
    weight: Number(v?.grossWeight) || 0,
    badge,
    image: p.images?.[0]?.imageUrl || null,
    addedAt: p.createdAt,
    visibility: p.visibility,
    // Extras carried for the bulk-enquiry CTA + gallery construction
    _variants: p.variants || [],
    _allImages: p.images || [],
    _apiProduct: p,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Spec helpers
// ─────────────────────────────────────────────────────────────────────────────

function huidFor(p) {
  return "HUID-" + p.sku.replace(/[^A-Z0-9]/gi, "").slice(0, 6).toUpperCase();
}

function netWeight(p) {
  return p.badge === "Diamond" ? +(p.weight * 0.86).toFixed(2) : p.weight;
}

function stoneWeight(p) {
  return p.badge === "Diamond" ? +(p.weight * 0.14).toFixed(2) : 0;
}

// ─────────────────────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────────────────────

export default function ProductDetailPage() {
  // Route param is :slug; can be a product slug ("religious-om-pendant")
  // or SKU ("KS-PND-001") — the API resolves both.
  const { slug: sku } = useParams();
  const navigate = useNavigate();

  const [apiProduct, setApiProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    publicCatalogueApi
      .detail(sku)
      .then((d) => active && setApiProduct(d))
      .catch(() => active && setApiProduct(null))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [sku]);

  const product = useMemo(() => adaptApiProduct(apiProduct), [apiProduct]);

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
  const { waLink, telHref } = useSiteSettings();
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState("description");
  const [wished, setWished] = useState(false);
  const [copied, setCopied] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  // Push WhatsApp float up on mobile so it doesn't collide with sticky bar
  useEffect(() => {
    document.body.setAttribute("data-pdp-bar", "1");
    return () => document.body.removeAttribute("data-pdp-bar");
  }, []);

  const huid = huidFor(product);

  const gallery = useMemo(() => buildGallery(product), [product]);

  const related = useMemo(
    () =>
      PRODUCTS.filter(
        (p) => p.id !== product.id && p.category === product.category
      ).slice(0, 8),
    [product]
  );
  const recentlyViewed = useMemo(
    () =>
      PRODUCTS.filter(
        (p) => p.id !== product.id && p.category !== product.category
      ).slice(0, 4),
    [product]
  );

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
            className="flex items-center gap-1 sm:gap-1.5 text-[9.5px] sm:text-[10.5px] uppercase tracking-[0.18em] sm:tracking-[0.24em] text-slate-500 flex-wrap"
          >
            <Link to="/" className="hover:text-amber-700 transition-colors">
              Home
            </Link>
            <span className="text-amber-400">◆</span>
            <Link
              to="/catalogue"
              className="hover:text-amber-700 transition-colors"
            >
              Catalogue
            </Link>
            <span className="text-amber-400">◆</span>
            <Link
              to={`/catalogue/${product.category}`}
              className="hover:text-amber-700 transition-colors"
            >
              {categoryLabel(product.category)}
            </Link>
            <span className="text-amber-400">◆</span>
            <span className="text-slate-700 truncate max-w-[55vw] sm:max-w-[40vw]">
              {product.name}
            </span>
          </nav>
        </div>
      </section>

      {/* Hero: gallery + info */}
      <section className="relative pt-4 sm:pt-8 pb-10 sm:pb-20">
        <div className="relative mx-auto w-full max-w-[1500px] px-4 sm:px-8 lg:px-12 2xl:px-16">
          <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10">
            {/* Gallery */}
            <div className="lg:col-span-6">
              <ProductGallery
                product={product}
                gallery={gallery}
                onOpen={(i) => setLightboxIndex(i)}
                huid={huid}
              />
            </div>

            {/* Info panel */}
            <div className="lg:col-span-6">
              <ProductInfoPanel
                product={product}
                qty={qty}
                setQty={setQty}
                huid={huid}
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
            huid={huid}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
          />
        </div>
      </section>

      {/* Craftsmanship feature block */}
      <section className="relative pb-10 sm:pb-20">
        <div className="relative mx-auto w-full max-w-[1500px] px-4 sm:px-8 lg:px-12 2xl:px-16">
          <CraftsmanshipBlock product={product} gallery={gallery} />
        </div>
      </section>

      {/* You may also favour */}
      <section className="bg-white py-14 sm:py-20">
        <div className="relative mx-auto w-full max-w-[1480px] px-4 sm:px-8 lg:px-12">
          <SectionHead
            eyebrow="From the same house"
            title="You may also"
            accent="favour"
            desc={`More designs from our ${categoryLabel(product.category)} collection.`}
          />
          <div className="mt-9 sm:mt-12">
            <RelatedCarousel items={related} />
          </div>
          <div className="mt-7 flex justify-center">
            <Link
              to={`/catalogue/${product.category}`}
              className="inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-white px-5 py-2.5 text-[12.5px] font-semibold uppercase tracking-[0.18em] text-amber-700 transition-colors hover:bg-amber-50"
            >
              All {categoryLabel(product.category)}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Recently viewed */}
      {recentlyViewed.length > 0 && (
        <section className="bg-[#faf8f2] py-14 sm:py-20">
          <div className="relative mx-auto w-full max-w-[1480px] px-4 sm:px-8 lg:px-12">
            <SectionHead
              eyebrow="Continue browsing"
              title="Recently"
              accent="viewed"
              desc="Pick up where you left off."
            />
            <div className="mt-9 grid grid-cols-2 gap-3 sm:mt-12 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
              {recentlyViewed.map((p, i) => (
                <MiniProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          </div>
        </section>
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
        {lightboxIndex !== null && (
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
  // 3. Primary fallback
  if (product.image) list.unshift(product.image);

  // de-dup & cap at 5
  return Array.from(new Set(list)).slice(0, 5);
}

// ═══════════════════════════════════════════════════════════════════════════
// Top ribbon — animated marquee
// ═══════════════════════════════════════════════════════════════════════════

function TopTrustRibbon() {
  const items = [
    "BIS Hallmarked",
    "HUID Tagged",
    "Live 22K Rate",
    "Trade-only SKUs",
    "24-Hour KYC",
    "Same-Day Dispatch",
    "Master Karigars · Jaipur",
  ];
  const loop = [...items, ...items, ...items];

  return (
    <div className="relative pt-24 sm:pt-28 lg:pt-32 -mb-2">
      <div className="relative bg-gradient-to-r from-slate-900 via-[#0f1a30] to-slate-900 py-2.5 overflow-hidden border-y border-amber-500/20">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />
        <div className="flex gap-10 sm:gap-14 animate-[scroll-x_38s_linear_infinite] whitespace-nowrap">
          {loop.map((label, i) => (
            <div
              key={`${label}-${i}`}
              className="inline-flex items-center gap-3 text-[10.5px] sm:text-[11px] uppercase tracking-[0.3em] text-amber-200/90"
            >
              <svg width="10" height="10" viewBox="0 0 10 10" className="text-amber-400">
                <path
                  d="M5 0 L6 4 L10 5 L6 6 L5 10 L4 6 L0 5 L4 4 Z"
                  fill="currentColor"
                />
              </svg>
              {label}
            </div>
          ))}
        </div>
      </div>
      <style>{`
        @keyframes scroll-x {
          from { transform: translateX(0); }
          to { transform: translateX(-33.333%); }
        }
      `}</style>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// PRODUCT GALLERY — main image with zoom + thumbnails + medallion
// ═══════════════════════════════════════════════════════════════════════════

function ProductGallery({ product, gallery, onOpen, huid }) {
  const [active, setActive] = useState(0);
  const [hoverPos, setHoverPos] = useState(null);
  const wrapRef = useRef(null);

  const image = gallery[active] || product.image;

  function handleMove(e) {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setHoverPos({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
  }

  return (
    <div className="relative w-full mx-auto sm:max-w-[460px] lg:mx-0 lg:max-w-[min(100%,calc(100vh-300px))] lg:sticky lg:top-24">
      {/* Main image */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full rounded-[22px] sm:rounded-[28px] bg-gradient-to-br from-amber-200/30 via-amber-100/15 to-amber-200/30 p-1 sm:p-1.5 ring-1 ring-amber-300/50 shadow-[0_24px_60px_-25px_rgba(80,60,20,0.35)] sm:shadow-[0_40px_100px_-30px_rgba(80,60,20,0.4)]"
      >
        <div
          ref={wrapRef}
          onMouseMove={handleMove}
          onMouseLeave={() => setHoverPos(null)}
          className="group relative aspect-square rounded-[18px] sm:rounded-[22px] overflow-hidden bg-[#fbf6ec] ring-1 ring-amber-200/60 cursor-zoom-in"
          onClick={() => onOpen(active)}
        >
          <img
            src={image}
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
          <div className="pointer-events-none absolute inset-3 rounded-[16px] ring-1 ring-amber-200/50" />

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
            <span className="absolute top-3 right-3 sm:top-5 sm:right-5 inline-flex items-center gap-1 sm:gap-1.5 rounded-full bg-white/95 backdrop-blur px-2 sm:px-3 py-0.5 sm:py-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.18em] sm:tracking-[0.24em] text-amber-700 ring-1 ring-amber-200 shadow-sm">
              <Sparkles className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
              {product.badge}
            </span>
          )}

          {/* Bottom dark wash */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-black/55 to-transparent" />

          {/* Bottom-left caption — HUID · purity · counter combined */}
          <div className="absolute bottom-3 sm:bottom-4 left-3 sm:left-4 right-14 sm:right-16">
            <div className="text-[9px] sm:text-[10px] uppercase tracking-[0.24em] sm:tracking-[0.28em] text-white/90 drop-shadow font-semibold truncate">
              {huid}
              <span className="mx-1.5 text-amber-300/70">◆</span>
              {product.purity}
              <span className="mx-1.5 text-amber-300/70">◆</span>
              <span className="®text-amber-200">
                {String(active + 1).padStart(2, "0")} /{" "}
                {String(gallery.length).padStart(2, "0")}
              </span>
            </div>
          </div>

          {/* Zoom hint pill — desktop hover only */}
          <div className="hidden sm:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-700 ring-1 ring-amber-200 shadow">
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
            className="absolute bottom-3 sm:bottom-4 right-3 sm:right-4 inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-white/95 ring-1 ring-amber-200 text-slate-700 shadow hover:bg-white active:scale-95 transition"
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
                className="absolute top-1/2 left-2 sm:left-3 -translate-y-1/2 inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-white/90 ring-1 ring-amber-200 text-slate-700 shadow sm:opacity-0 sm:group-hover:opacity-100 hover:bg-white active:scale-95 transition"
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
                className="absolute top-1/2 right-2 sm:right-3 -translate-y-1/2 inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-white/90 ring-1 ring-amber-200 text-slate-700 shadow sm:opacity-0 sm:group-hover:opacity-100 hover:bg-white active:scale-95 transition"
              >
                <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </button>
            </>
          )}
        </div>
      </motion.div>

      {/* Thumbnail strip — centered on mobile, scrollable on tablet+ */}
      <div className="mt-3 sm:mt-4 flex items-center justify-center sm:justify-start gap-2 overflow-x-auto py-2 [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {gallery.map((img, i) => (
          <button
            key={img + i}
            type="button"
            onClick={() => setActive(i)}
            aria-label={`View image ${i + 1}`}
            className={`relative shrink-0 h-14 w-14 sm:h-20 sm:w-20 rounded-lg sm:rounded-xl overflow-hidden ring-1 transition-all ${
              i === active
                ? "ring-2 ring-amber-500 shadow-md shadow-amber-500/30 scale-[1.04]"
                : "ring-amber-200/70 hover:ring-amber-400"
            }`}
          >
            <img
              src={img}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />
            {i === active && (
              <span className="absolute inset-0 ring-1 ring-amber-300/60 rounded-lg sm:rounded-xl" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

function Medallion() {
  return (
    <div className="relative h-12 w-12 sm:h-14 sm:w-14 flex items-center justify-center">
      <svg
        className="absolute inset-0 text-amber-300 animate-[spin_30s_linear_infinite]"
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
      <div className="absolute inset-1.5 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 ring-1 ring-amber-200/60 shadow-[0_8px_20px_-6px_rgba(180,120,30,0.6)]" />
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
      className={`absolute ${placement} h-3 w-3 text-amber-300 pointer-events-none`}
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
  huid,
  wished,
  onToggleWish,
  onShare,
  copied,
  message,
}) {
  const { waLink, telHref } = useSiteSettings();
  return (
    <div className="space-y-4 lg:space-y-5">
      {/* Header block */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 ring-1 ring-amber-200 px-2 py-0.5 text-[10px] uppercase tracking-[0.22em] font-semibold text-amber-700">
            <span className="marcellus italic text-amber-600 text-sm leading-none">
              §
            </span>
            {categoryLabel(product.category)} · {product.subcategory}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-2 py-0.5 text-[10px] uppercase tracking-[0.22em] font-semibold text-amber-200">
            <Gem className="h-2.5 w-2.5" />
            {product.purity}
          </span>
          {product.badge && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 ring-1 ring-emerald-200 px-2 py-0.5 text-[10px] uppercase tracking-[0.22em] font-semibold text-emerald-700">
              <Sparkles className="h-2.5 w-2.5" />
              {product.badge}
            </span>
          )}
        </div>

        <h1 className="mt-3 marcellus text-[26px] sm:text-[38px] lg:text-[48px] text-slate-900 leading-[1.05] tracking-tight">
          {product.name.split(" ")[0]}{" "}
          <span className="italic gold-shimmer">
            {product.name.split(" ").slice(1).join(" ")}
          </span>
        </h1>

        <div className="mt-2 flex items-center gap-3 text-[11px] uppercase tracking-[0.22em] text-slate-500 font-semibold flex-wrap">
          <span className="inline-flex items-center gap-1.5">
            <Tag className="h-3 w-3 text-amber-600" />
            SKU · {product.sku}
          </span>
          <span className="h-3 w-px bg-amber-200" />
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3 w-3 text-amber-600" />
            {huid}
          </span>
        </div>

        {/* Rating row */}
        <div className="mt-3 flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className="h-3.5 w-3.5 text-amber-500 fill-amber-500"
              />
            ))}
          </div>
          <span className="text-[11px] text-slate-600">
            <span className="font-semibold text-slate-800">4.9</span> · 218 trade reviews
          </span>
          <span className="text-[10px] uppercase tracking-[0.2em] text-emerald-700 font-semibold inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 blink-dot" />
            In Stock · 24h Dispatch
          </span>
        </div>
      </motion.div>

      {/* Private trade quotation card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.05 }}
        className="relative rounded-2xl bg-gradient-to-br from-[#0f172a] via-[#111c33] to-[#0b1429] ring-1 ring-amber-500/30 overflow-hidden shadow-[0_24px_60px_-25px_rgba(0,0,0,0.5)]"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(212,160,23,0.22),transparent_55%)]" />
        <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/70 to-transparent" />

        <div className="relative p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.24em] sm:tracking-[0.28em] text-amber-300 font-semibold">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 blink-dot" />
              Private Trade Quotation
            </div>
            <span className="text-[9.5px] sm:text-[10px] uppercase tracking-[0.18em] text-slate-400">
              Same-day reply
            </span>
          </div>

          <div className="mt-3 flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-amber-600 text-slate-900 shadow-md shadow-amber-500/30">
              <ClipboardCheck className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="marcellus text-[22px] sm:text-[26px] text-white leading-tight">
                Quote on{" "}
                <span className="italic gold-shimmer">request.</span>
              </div>
              <div className="mt-1 text-[11.5px] text-slate-300/95 leading-relaxed">
                Trade-only pricing — shared privately on enquiry, locked at the moment your quote is raised.
              </div>
            </div>
          </div>

          {/* Trust row */}
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-white/5 ring-1 ring-amber-500/20 px-2 py-2">
              <div className="text-[9.5px] uppercase tracking-[0.18em] text-amber-300 font-semibold">
                Reply
              </div>
              <div className="mt-0.5 marcellus italic text-[14px] text-white">
                ≤ 2 hrs
              </div>
            </div>
            <div className="rounded-lg bg-white/5 ring-1 ring-amber-500/20 px-2 py-2">
              <div className="text-[9.5px] uppercase tracking-[0.18em] text-amber-300 font-semibold">
                Dispatch
              </div>
              <div className="mt-0.5 marcellus italic text-[14px] text-white">
                Same day
              </div>
            </div>
            <div className="rounded-lg bg-white/5 ring-1 ring-amber-500/20 px-2 py-2">
              <div className="text-[9.5px] uppercase tracking-[0.18em] text-amber-300 font-semibold">
                KYC
              </div>
              <div className="mt-0.5 marcellus italic text-[14px] text-white">
                Under 24h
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
        className="rounded-2xl bg-white/85 ring-1 ring-amber-200/60 p-3.5 sm:p-4 shadow-[0_18px_40px_-22px_rgba(80,60,20,0.25)]"
      >
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <span className="text-[10px] sm:text-[10.5px] uppercase tracking-[0.2em] sm:tracking-[0.24em] font-semibold text-slate-600">
              Quantity
            </span>
            <div className="inline-flex items-center rounded-lg ring-1 ring-amber-200 bg-white overflow-hidden">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="h-10 w-10 sm:h-9 sm:w-9 inline-flex items-center justify-center text-slate-600 hover:bg-amber-50 active:scale-95 transition"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <div className="w-10 text-center text-sm font-semibold text-slate-800">
                {qty}
              </div>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty((q) => Math.min(99, q + 1))}
                className="h-10 w-10 sm:h-9 sm:w-9 inline-flex items-center justify-center text-slate-600 hover:bg-amber-50 active:scale-95 transition"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <div className="text-[10px] sm:text-[10.5px] uppercase tracking-[0.18em] sm:tracking-[0.22em] text-slate-500">
            MOQ <span className="font-semibold text-slate-800">1 pc</span>
            <span className="mx-1.5 sm:mx-2 text-amber-400">◆</span>
            Made to{" "}
            <span className="font-semibold text-amber-700">order</span>
          </div>
        </div>

        {/* Primary CTA */}
        <div className="mt-4">
          <a
            href={waLink(message)}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 active:scale-[0.99] px-4 py-3 text-[12px] sm:text-[12.5px] font-semibold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-white shadow-[0_14px_28px_-12px_rgba(16,185,129,0.55)] transition-all"
          >
            <MessageCircle className="h-4 w-4 shrink-0" />
            <span className="truncate">Enquire on WhatsApp</span>
          </a>
        </div>

        {/* Retailer-only: add to bulk enquiry basket */}
        <RetailerBasketRow product={product} />

        {/* Secondary actions */}
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={onToggleWish}
            aria-label={wished ? "Remove from lookbook" : "Save to lookbook"}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] sm:tracking-[0.18em] ring-1 transition ${
              wished
                ? "bg-rose-50 ring-rose-200 text-rose-700"
                : "bg-white ring-slate-200 text-slate-600 hover:bg-amber-50 hover:ring-amber-200"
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
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-white ring-1 ring-slate-200 hover:bg-amber-50 hover:ring-amber-200 px-2 py-2 text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] sm:tracking-[0.18em] text-slate-600 transition"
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
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-white ring-1 ring-slate-200 hover:bg-amber-50 hover:ring-amber-200 px-2 py-2 text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] sm:tracking-[0.18em] text-slate-600 transition"
          >
            <Phone className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Call</span>
          </a>
        </div>
      </motion.div>

      {/* Quick spec strip */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.15 }}
        className="grid grid-cols-2 gap-2"
      >
        <SpecChip
          icon={Scale}
          label="Gross weight"
          value={formatWeight(product.weight)}
        />
        <SpecChip
          icon={Diamond}
          label="Net metal"
          value={formatWeight(netWeight(product))}
        />
        <SpecChip
          icon={Gem}
          label="Purity"
          value={`${product.purity} · 916`}
        />
        <SpecChip
          icon={Ruler}
          label="Size"
          value={
            product.category === "rings"
              ? "12 (resizable)"
              : product.category === "chains"
              ? "18 / 20 / 22 in"
              : "Standard"
          }
        />
      </motion.div>

      {/* Trust strip */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="grid grid-cols-2 gap-2"
      >
        <TrustChip icon={Award} label="BIS Hallmark" hint="HUID tagged" />
        <TrustChip icon={Truck} label="24h Dispatch" hint="Pan-India insured" />
        <TrustChip icon={RefreshCcw} label="Trade Buyback" hint="At market rate" />
        <TrustChip icon={Package} label="Velvet Pouch" hint="+ Heritage box" />
      </motion.div>
    </div>
  );
}

function SpecChip({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl bg-white/85 ring-1 ring-amber-200/60 px-3 py-2.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-amber-100 to-amber-200 ring-1 ring-amber-300/50 text-amber-700">
        <Icon className="h-3.5 w-3.5" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[9.5px] uppercase tracking-[0.2em] text-slate-500 font-semibold truncate">
          {label}
        </div>
        <div className="marcellus text-[13.5px] text-slate-900 leading-tight truncate">
          {value}
        </div>
      </div>
    </div>
  );
}

function TrustChip({ icon: Icon, label, hint }) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl bg-amber-50/50 ring-1 ring-amber-200/60 px-3 py-2">
      <Icon className="h-4 w-4 text-amber-700 shrink-0" />
      <div className="min-w-0">
        <div className="text-[11.5px] font-semibold text-slate-800 truncate">
          {label}
        </div>
        <div className="text-[9.5px] uppercase tracking-[0.18em] text-slate-500 truncate">
          {hint}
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
    { icon: Award, label: "BIS Hallmark", meta: "HUID on every SKU" },
    { icon: ShieldCheck, label: "GIA / IGI Certified", meta: "Where applicable" },
    { icon: BadgeCheck, label: "100% Authentic", meta: "Trade buyback" },
    { icon: Truck, label: "Same-Day Dispatch", meta: "Pan-India · insured" },
  ];

  return (
    <div className="relative mt-2">
      <div className="mx-auto w-full max-w-[1500px] px-4 sm:px-8 lg:px-12 2xl:px-16">
        <div className="relative rounded-2xl bg-gradient-to-br from-[#0f172a] via-[#111c33] to-[#0b1429] ring-1 ring-amber-500/20 overflow-hidden shadow-[0_30px_80px_-30px_rgba(0,0,0,0.5)]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(212,160,23,0.18),transparent_55%)]" />
          <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />

          <div className="relative grid grid-cols-2 lg:grid-cols-4 divide-x divide-amber-500/15">
            {cells.map(({ icon: Icon, label, meta }) => (
              <div
                key={label}
                className="flex items-center gap-2.5 sm:gap-3.5 px-3.5 sm:px-6 py-4 sm:py-5"
              >
                <span className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-amber-600 text-slate-900 shadow-md shadow-amber-500/30">
                  <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                </span>
                <div className="min-w-0">
                  <div className="text-[10.5px] sm:text-[12px] font-semibold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-amber-200 truncate">
                    {label}
                  </div>
                  <div className="text-[10px] sm:text-[11px] text-slate-300/90 truncate">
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
  { id: "craftsmanship", label: "Craftsmanship" },
  { id: "care", label: "Care guide" },
  { id: "shipping", label: "Shipping & returns" },
];

function DetailTabs({ product, huid, activeTab, setActiveTab }) {
  return (
    <div className="relative rounded-[22px] sm:rounded-[28px] bg-gradient-to-br from-amber-200/30 via-amber-100/15 to-amber-200/30 p-[2px] ring-1 ring-amber-300/40 shadow-[0_20px_60px_-25px_rgba(80,60,20,0.25)] sm:shadow-[0_30px_80px_-30px_rgba(80,60,20,0.3)]">
      <div className="relative rounded-[20px] sm:rounded-[26px] bg-[#fbf6ec] overflow-hidden">
        {/* Tab bar */}
        <div className="relative border-b border-amber-200/60 bg-white/60 backdrop-blur">
          <div className="flex items-center gap-1 overflow-x-auto px-2 sm:px-5 [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {TABS.map((t) => {
              const active = t.id === activeTab;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`relative shrink-0 px-2.5 sm:px-4 py-3 sm:py-3.5 text-[10.5px] sm:text-[11px] uppercase tracking-[0.18em] sm:tracking-[0.24em] font-semibold transition-colors ${
                    active
                      ? "text-amber-800"
                      : "text-slate-500 hover:text-amber-700"
                  }`}
                >
                  {t.label}
                  {active && (
                    <motion.span
                      layoutId="pdpTabIndicator"
                      className="absolute inset-x-2 bottom-0 h-[2px] bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 rounded-full"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                </button>
              );
            })}
          </div>
          {/* Mobile right-edge fade for scrollable cue */}
          <div className="pointer-events-none sm:hidden absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-white/80 to-transparent" />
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
              {activeTab === "description" && (
                <TabDescription product={product} huid={huid} />
              )}
              {activeTab === "specs" && (
                <TabSpecs product={product} huid={huid} />
              )}
              {activeTab === "craftsmanship" && <TabCraftsmanship product={product} />}
              {activeTab === "care" && <TabCare />}
              {activeTab === "shipping" && <TabShipping />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function TabDescription({ product, huid }) {
  return (
    <div className="grid lg:grid-cols-12 gap-6 lg:gap-8">
      <div className="lg:col-span-7">
        <h3 className="marcellus text-[22px] sm:text-2xl lg:text-3xl text-slate-900 leading-tight">
          A signature{" "}
          <span className="italic gold-shimmer">
            {product.subcategory.toLowerCase()}
          </span>{" "}
          for the modern retailer.
        </h3>
        <p className="mt-4 text-[14px] sm:text-[15px] text-slate-600 leading-relaxed">
          Hand-crafted in our Jaipur atelier, the {product.name.toLowerCase()} pairs{" "}
          {product.purity} certified gold with the finishing techniques our karigars have
          refined over three generations. Each piece carries a BIS hallmark and a
          unique HUID ({huid}), allowing complete traceability from showroom to ledger.
        </p>
        <p className="mt-3 text-[14px] sm:text-[15px] text-slate-600 leading-relaxed">
          Built on a {formatWeight(product.weight)} structure across an eight-step
          finish — wax model, casting, filing, polishing, plating, hand-set assembly,
          BIS hallmarking and velvet boxing. Quotations are shared privately and
          confirmed the moment your enquiry is raised.
        </p>

        <ul className="mt-6 space-y-2.5 text-[13.5px] text-slate-700">
          {[
            "Hand-finished in our Jaipur karkhana by master karigars",
            "BIS hallmarked · HUID etched · authenticity card included",
            "Private trade quotations shared through your dedicated desk",
            "Same-day reply · pan-India insured dispatch",
            "Trade buyback policy (terms apply)",
          ].map((point) => (
            <li key={point} className="flex items-start gap-2.5">
              <span className="mt-1 h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>

      <aside className="lg:col-span-5">
        <div className="rounded-2xl bg-white ring-1 ring-amber-200/70 p-5 shadow-sm">
          <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-amber-700 font-semibold">
            <Crown className="h-3 w-3" />
            Atelier Notes
          </div>
          <p className="mt-3 text-[13px] text-slate-600 leading-relaxed italic">
            “This piece is a quiet study in proportion — the karigars spent close to
            six days refining the weight balance so it sits flush on the wrist without
            slipping. A modern heirloom.”
          </p>
          <div className="mt-3 flex items-center gap-2 text-[10.5px] uppercase tracking-[0.22em] text-slate-500 font-semibold">
            <span className="h-px w-6 bg-amber-400" />
            Mahendra · Lead karigar · 28 yrs
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <StoryStat value="28+" label="Days of craft" />
          <StoryStat value="8" label="Finish steps" />
          <StoryStat value="4.9★" label="Retailer rating" />
          <StoryStat value="22K" label="916 hallmark" />
        </div>
      </aside>
    </div>
  );
}

function StoryStat({ value, label }) {
  return (
    <div className="rounded-xl bg-amber-50/60 ring-1 ring-amber-200/60 p-3 text-center">
      <div className="marcellus italic text-2xl text-slate-900 leading-none">
        {value}
      </div>
      <div className="mt-1.5 text-[9.5px] uppercase tracking-[0.22em] text-slate-500 font-semibold">
        {label}
      </div>
    </div>
  );
}

function TabSpecs({ product, huid }) {
  const rows = [
    ["SKU", product.sku],
    ["HUID", huid],
    ["Category", categoryLabel(product.category)],
    ["Sub-category", product.subcategory],
    ["Purity", `${product.purity} · 916 hallmark`],
    ["Gross weight", formatWeight(product.weight)],
    ["Net metal weight", formatWeight(netWeight(product))],
    ["Stone weight", stoneWeight(product) ? formatWeight(stoneWeight(product)) : "—"],
    ["Stone type", product.badge === "Diamond" ? "VS1 · SI · brilliant" : "—"],
    ["Finish", "High polish · matte detailing"],
    ["Hallmarking centre", "Mumbai (BIS-licensed)"],
    ["Country of origin", "India"],
    ["Lead time", "Same day for in-stock SKUs"],
    ["Packaging", "Velvet pouch + heritage box + authenticity card"],
    ["Pricing", "On enquiry · trade desk"],
  ];

  return (
    <div>
      <h3 className="marcellus text-[22px] sm:text-2xl lg:text-3xl text-slate-900 leading-tight">
        Detailed{" "}
        <span className="italic gold-shimmer">specifications.</span>
      </h3>
      <p className="mt-2 text-[12.5px] sm:text-[13px] text-slate-500">
        Every line below is auditable — pulled from our ERP at the moment of dispatch.
      </p>

      <div className="mt-5 rounded-xl ring-1 ring-amber-200/70 overflow-hidden bg-white">
        <dl className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-amber-100">
          {rows.map((r, idx) => (
            <div
              key={r[0]}
              className={`flex items-center justify-between gap-3 px-3.5 sm:px-4 py-2.5 text-[12px] sm:text-[12.5px] ${
                idx % 2 === 0 ? "bg-amber-50/30" : "bg-white"
              }`}
            >
              <dt className="text-slate-500 uppercase tracking-[0.14em] sm:tracking-[0.16em] font-semibold text-[10px] sm:text-[10.5px] shrink-0">
                {r[0]}
              </dt>
              <dd className="text-slate-800 font-medium text-right marcellus min-w-0 truncate">
                {r[1]}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

function TabCraftsmanship({ product }) {
  const steps = [
    { n: "I", t: "Wax modelling", d: "Hand-carved master mould" },
    { n: "II", t: "Casting", d: "22K bullion · 30 min crucible" },
    { n: "III", t: "Filing", d: "Edges softened by hand" },
    { n: "IV", t: "Polishing", d: "Three-stage buff finish" },
    { n: "V", t: "Stone setting", d: product.badge === "Diamond" ? "VS1 brilliants" : "Plain · texture detailing" },
    { n: "VI", t: "BIS hallmark", d: "HUID etched at Mumbai centre" },
  ];
  return (
    <div>
      <h3 className="marcellus text-[22px] sm:text-2xl lg:text-3xl text-slate-900 leading-tight">
        Built across{" "}
        <span className="italic gold-shimmer">six stations.</span>
      </h3>
      <p className="mt-2 text-[13px] text-slate-500 max-w-2xl">
        Each piece moves through six hand stations before it is hallmarked and shipped.
        Our karigars sign off internally — every signature carries a reputation.
      </p>

      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {steps.map((s) => (
          <div
            key={s.n}
            className="relative rounded-xl bg-white ring-1 ring-amber-200/70 p-4 overflow-hidden"
          >
            <div className="absolute -top-3 -right-2 marcellus italic text-amber-300/30 text-6xl leading-none select-none">
              {s.n}
            </div>
            <div className="relative">
              <div className="text-[10px] uppercase tracking-[0.24em] text-amber-700 font-semibold">
                Station {s.n}
              </div>
              <div className="mt-1 marcellus text-[18px] text-slate-900 leading-tight">
                {s.t}
              </div>
              <div className="mt-1 text-[12px] text-slate-500">{s.d}</div>
            </div>
          </div>
        ))}
      </div>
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
      <h3 className="marcellus text-[22px] sm:text-2xl lg:text-3xl text-slate-900 leading-tight">
        Care{" "}
        <span className="italic gold-shimmer">like an heirloom.</span>
      </h3>
      <p className="mt-2 text-[13px] text-slate-500 max-w-2xl">
        Gold ages in lustre, not in value. A few simple habits keep every piece
        looking the way it left our karkhana.
      </p>
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {tips.map((t) => (
          <div
            key={t.title}
            className="flex items-start gap-3 rounded-xl bg-white ring-1 ring-amber-200/60 p-4"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-amber-300 to-amber-500 text-white shadow-sm shadow-amber-500/30">
              <t.icon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="marcellus text-[16px] text-slate-900 leading-tight">
                {t.title}
              </div>
              <div className="mt-1 text-[12.5px] text-slate-600 leading-relaxed">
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
      title: "Same-day dispatch",
      body: "Orders confirmed before 2 PM IST ship the same evening — pan-India insured.",
    },
    {
      icon: ShieldCheck,
      title: "Fully insured",
      body: "Each consignment is insured at the live trade value till proof of delivery.",
    },
    {
      icon: RefreshCcw,
      title: "Trade buyback",
      body: "We accept returns at live 22K rate within 14 days, no questions asked.",
    },
    {
      icon: BadgeCheck,
      title: "Replacement policy",
      body: "Any hallmark mismatch is replaced and credited at our cost.",
    },
  ];
  return (
    <div>
      <h3 className="marcellus text-[22px] sm:text-2xl lg:text-3xl text-slate-900 leading-tight">
        Trade-only{" "}
        <span className="italic gold-shimmer">logistics.</span>
      </h3>
      <p className="mt-2 text-[13px] text-slate-500 max-w-2xl">
        Built for the B2B floor — no consumer-grade hand-offs, no off-grid couriers.
        Every consignment routes through our trusted bullion-grade lanes.
      </p>
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {cells.map((c) => (
          <div
            key={c.title}
            className="flex items-start gap-3 rounded-xl bg-white ring-1 ring-amber-200/60 p-4"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-amber-300">
              <c.icon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="marcellus text-[16px] text-slate-900 leading-tight">
                {c.title}
              </div>
              <div className="mt-1 text-[12.5px] text-slate-600 leading-relaxed">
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

function CraftsmanshipBlock({ product, gallery }) {
  const img1 = gallery[1] || product.image;
  const img2 = gallery[2] || product.image;

  return (
    <article className="relative rounded-[22px] sm:rounded-[28px] bg-[#fbf6ec] ring-1 ring-amber-200/70 overflow-hidden shadow-[0_20px_60px_-25px_rgba(80,60,20,0.25)] sm:shadow-[0_30px_80px_-30px_rgba(80,60,20,0.35)]">
      <div className="pointer-events-none absolute -top-24 -right-20 h-72 w-72 rounded-full bg-amber-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-sky-200/30 blur-3xl" />

      <div className="grid grid-cols-1 lg:grid-cols-12 lg:min-h-[420px]">
        {/* Photo cluster — explicit aspect on mobile so grid doesn't collapse */}
        <div className="relative order-2 lg:order-1 lg:col-span-7 grid grid-cols-3 grid-rows-3 gap-1.5 p-3 sm:p-4 aspect-[5/4] sm:aspect-[7/5] lg:aspect-auto">
          <div className="col-span-2 row-span-3 relative rounded-xl sm:rounded-2xl overflow-hidden ring-1 ring-amber-200/60">
            <img
              src={img1}
              alt="Atelier feature"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-black/30 to-transparent" />
            <div className="absolute top-2 left-2 sm:top-3 sm:left-3 scale-90 sm:scale-100 origin-top-left">
              <Medallion />
            </div>
            <div className="absolute bottom-2 sm:bottom-3 left-3 sm:left-4 right-3 sm:right-4 text-[8.5px] sm:text-[9.5px] uppercase tracking-[0.24em] sm:tracking-[0.3em] text-white/85 truncate">
              Photographed in Jaipur · 2026
            </div>
          </div>
          <div className="col-span-1 row-span-2 relative rounded-xl sm:rounded-2xl overflow-hidden ring-1 ring-amber-200/60">
            <img
              src={img2}
              alt="Detail study"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
          <div className="col-span-1 row-span-1 relative rounded-xl sm:rounded-2xl overflow-hidden ring-1 ring-amber-300/60 bg-gradient-to-br from-amber-100 via-yellow-50 to-amber-100 flex items-center justify-center">
            <div className="text-center px-1.5 sm:px-2">
              <div className="marcellus italic text-xl sm:text-2xl text-amber-700 leading-none">
                VI
              </div>
              <div className="mt-0.5 sm:mt-1 text-[7.5px] sm:text-[8.5px] uppercase tracking-[0.18em] sm:tracking-[0.24em] text-amber-700 font-semibold">
                Hand
                <br />
                stations
              </div>
            </div>
          </div>
        </div>

        {/* Copy */}
        <div className="relative order-1 lg:order-2 lg:col-span-5 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
          <div className="inline-flex items-center gap-2 sm:gap-2.5 text-[9.5px] sm:text-[10px] uppercase tracking-[0.24em] sm:tracking-[0.32em] text-amber-700 font-semibold">
            <span className="marcellus italic text-base text-amber-700">§</span>
            The Karkhana · Behind this piece
          </div>

          <h2 className="mt-3 sm:mt-4 marcellus text-[26px] sm:text-3xl lg:text-[40px] text-slate-900 leading-tight">
            Six hands.{" "}
            <span className="italic gold-shimmer">One signature.</span>
          </h2>

          <p className="mt-3 sm:mt-4 text-[13px] sm:text-[14px] text-slate-600 leading-relaxed max-w-md">
            Every {product.subcategory.toLowerCase()} that leaves our atelier passes
            through six dedicated stations — wax, cast, file, polish, set and
            hallmark. The {product.name.toLowerCase()} was finished by our lead
            karigar Mahendra and signed off by our quality cell on{" "}
            {product.addedAt}.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3 sm:gap-4">
            <Link
              to="/about"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-300 hover:via-amber-400 hover:to-amber-500 px-4 sm:px-5 py-2.5 sm:py-3 text-[11px] sm:text-[12px] font-semibold uppercase tracking-[0.18em] sm:tracking-[0.2em] text-slate-900 shadow-[0_14px_30px_-10px_rgba(212,160,23,0.55)] transition-all"
            >
              Atelier Story
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              to="/collections"
              className="text-[11px] sm:text-[11.5px] uppercase tracking-[0.22em] sm:tracking-[0.26em] font-semibold text-slate-700 hover:text-amber-700 transition-colors border-b border-amber-400/60 hover:border-amber-700 pb-1"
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
// Related products carousel
// ═══════════════════════════════════════════════════════════════════════════

function RelatedCarousel({ items }) {
  const scrollerRef = useRef(null);

  const scroll = (dir) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * (el.clientWidth * 0.85), behavior: "smooth" });
  };

  if (!items?.length) {
    return (
      <div className="rounded-xl bg-amber-50/40 ring-1 ring-amber-200/60 px-6 py-10 text-center text-[13px] text-slate-500">
        Companion pieces will appear here as the house expands.
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Scroll buttons */}
      <button
        type="button"
        onClick={() => scroll(-1)}
        aria-label="Scroll left"
        className="hidden sm:inline-flex absolute -left-3 top-1/2 -translate-y-1/2 z-10 h-10 w-10 items-center justify-center rounded-full bg-white ring-1 ring-amber-200 text-slate-700 shadow hover:bg-amber-50 active:scale-95 transition"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => scroll(1)}
        aria-label="Scroll right"
        className="hidden sm:inline-flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 h-10 w-10 items-center justify-center rounded-full bg-white ring-1 ring-amber-200 text-slate-700 shadow hover:bg-amber-50 active:scale-95 transition"
      >
        <ChevronRight className="h-4 w-4" />
      </button>

      <div
        ref={scrollerRef}
        className="flex gap-3 sm:gap-4 overflow-x-auto pb-3 -mx-4 px-4 sm:mx-0 sm:px-0 snap-x snap-mandatory [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((p, i) => (
          <div
            key={p.id}
            className="snap-start shrink-0 w-[46%] sm:w-[30%] lg:w-[22%] xl:w-[18%]"
          >
            <MiniProductCard product={p} index={i} />
          </div>
        ))}
      </div>
    </div>
  );
}

function MiniProductCard({ product, index }) {
  const { waLink } = useSiteSettings();
  const message = `Hello RP Gold, I'd like to enquire about ${product.name} (${product.sku}).`;
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{
        duration: 0.45,
        delay: (index || 0) * 0.04,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200 transition-all duration-300 hover:-translate-y-1 hover:ring-amber-300 hover:shadow-[0_22px_44px_-22px_rgba(15,23,42,0.28)]"
    >
      <Link
        to={`/catalogue/${product.sku}`}
        aria-label={`View ${product.name}`}
        className="block"
      >
        <div className="relative aspect-square overflow-hidden bg-slate-100">
          {product.image && (
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          )}
          {product.badge && (
            <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.12em] text-amber-700 shadow-sm backdrop-blur">
              {product.badge}
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col px-3 pb-3 pt-2.5">
        <Link to={`/catalogue/${product.sku}`} className="block">
          <h4 className="marcellus line-clamp-1 text-[15px] leading-snug text-slate-900 transition-colors group-hover:text-amber-800">
            {product.name}
          </h4>
        </Link>
        <div className="mt-0.5 truncate text-[11.5px] text-slate-400">
          {product.sku}
          <span className="mx-1 text-slate-300">·</span>
          {product.purity}
        </div>

        <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-slate-600">
          <span className="font-semibold text-slate-700">
            {formatWeight(product.weight)}
          </span>
          <a
            href={waLink(message)}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-amber-700 hover:text-amber-800"
          >
            <MessageCircle className="h-3 w-3" />
            Enquire
          </a>
        </div>
      </div>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Velvet CTA
// ═══════════════════════════════════════════════════════════════════════════

function VelvetTradeCTA() {
  const { waLink } = useSiteSettings();
  return (
    <div className="relative rounded-[22px] sm:rounded-[28px] overflow-hidden ring-1 ring-amber-500/25 shadow-[0_24px_80px_-30px_rgba(0,0,0,0.45)] sm:shadow-[0_40px_120px_-40px_rgba(0,0,0,0.55)]">
      <div className="absolute inset-0 bg-gradient-to-br from-[#0a1224] via-[#101a36] to-[#0a1424]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(212,160,23,0.25),transparent_60%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(56,100,168,0.25),transparent_60%)]" />

      <div className="relative p-6 sm:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 sm:gap-2.5 text-[9.5px] sm:text-[10px] uppercase tracking-[0.24em] sm:tracking-[0.32em] text-amber-300/95 font-semibold">
            <Crown className="h-3 w-3" />
            Trade Access · By Invitation
          </div>
          <h3 className="mt-3 marcellus text-[26px] sm:text-4xl lg:text-[40px] text-white leading-tight max-w-xl">
            An archive that{" "}
            <span className="italic gold-shimmer">only opens</span> with a signature.
          </h3>
          <p className="mt-3 text-[13px] sm:text-[13.5px] text-slate-300 leading-relaxed max-w-lg">
            Approved retailers unlock the private 800+ SKU archive, a dedicated
            WhatsApp desk and same-day quotations. KYC completes under 24h.
          </p>
        </div>
        <div className="lg:col-span-5 flex flex-col gap-2.5">
          <Link
            to="/register"
            className="group inline-flex items-center justify-center gap-2 sm:gap-3 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-300 hover:via-amber-400 hover:to-amber-500 px-5 sm:px-6 py-3 sm:py-3.5 text-[12px] sm:text-[12.5px] font-semibold uppercase tracking-[0.18em] sm:tracking-[0.22em] text-slate-900 shadow-[0_18px_50px_-12px_rgba(212,160,23,0.6)] transition-all"
          >
            <span className="truncate">Request Trade Access</span>
            <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" />
          </Link>
          <a
            href={waLink()}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 sm:gap-3 rounded-xl bg-white/5 ring-1 ring-white/15 hover:bg-white/10 px-5 sm:px-6 py-3 sm:py-3.5 text-[12px] sm:text-[12.5px] font-medium uppercase tracking-[0.18em] sm:tracking-[0.22em] text-slate-100 transition-colors"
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
    <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 px-3 pb-3 pointer-events-none">
      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-auto rounded-2xl bg-white/95 backdrop-blur-xl ring-1 ring-amber-200 shadow-[0_-12px_40px_-12px_rgba(80,60,20,0.25)] p-2 sm:p-2.5 flex items-center gap-2"
      >
        <div className="min-w-0 flex-1 px-1.5">
          <div className="text-[8.5px] sm:text-[9.5px] uppercase tracking-[0.18em] sm:tracking-[0.2em] text-amber-700 font-semibold truncate">
            {product.purity} · {product.subcategory}
          </div>
          <div className="marcellus text-[15px] sm:text-[16px] text-slate-900 leading-tight truncate">
            {product.name}
          </div>
        </div>
        <a
          href={waLink(message)}
          target="_blank"
          rel="noreferrer"
          aria-label="Enquire on WhatsApp"
          className="shrink-0 inline-flex items-center gap-1 sm:gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 active:scale-95 px-3 sm:px-3.5 py-2 sm:py-2.5 text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] sm:tracking-[0.18em] text-white shadow-md transition-all"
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
      className="fixed inset-0 z-[60] bg-slate-950/92 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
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
        src={images[idx]}
        alt={productName}
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[88vh] max-w-[92vw] object-contain rounded-xl ring-1 ring-amber-300/30 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)]"
      />

      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 inline-flex items-center gap-2 rounded-full bg-white/10 ring-1 ring-white/20 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.22em] text-amber-200 font-semibold">
        {String(idx + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
        <span className="text-amber-400/70">◆</span>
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
          <div className="inline-flex items-center gap-2 sm:gap-2.5 text-[9.5px] sm:text-[10px] uppercase tracking-[0.24em] sm:tracking-[0.32em] text-amber-700 font-semibold">
            <span className="marcellus italic text-base text-amber-600 leading-none">
              §
            </span>
            <span className="truncate">
              {volume} · {kicker}
            </span>
          </div>
          <h2 className="mt-2.5 sm:mt-3 marcellus text-[22px] sm:text-3xl lg:text-[40px] text-slate-900 leading-[1.05]">
            {title} <span className="italic gold-shimmer">{italic}</span>
            {suffix ? `${suffix}` : ""}
          </h2>
          <div className="mt-2.5 sm:mt-3 h-px w-12 sm:w-16 bg-gradient-to-r from-amber-500 to-transparent" />
        </div>
        {cta && (
          <Link
            to={cta.to}
            className="group inline-flex items-center gap-2 text-[10.5px] sm:text-[11px] uppercase tracking-[0.22em] sm:tracking-[0.26em] font-semibold text-slate-700 hover:text-amber-700 transition-colors"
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
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(212,160,23,0.08),transparent_55%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(56,100,168,0.10),transparent_55%)]" />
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
        <div className="inline-flex items-center gap-2.5 text-[10px] uppercase tracking-[0.32em] text-amber-700 font-semibold">
          <span className="marcellus italic text-amber-600">§</span>
          Lost in the archive
        </div>
        <h1 className="mt-4 marcellus text-4xl sm:text-5xl text-slate-900 leading-tight">
          This piece has{" "}
          <span className="italic gold-shimmer">slipped</span> the vault.
        </h1>
        <p className="mt-3 text-[14px] text-slate-600">
          The SKU you followed has been retired or never existed. Browse the open
          catalogue to find a companion.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 px-5 py-3 text-[12px] font-semibold uppercase tracking-[0.22em] text-slate-900 shadow-md"
          >
            Back to Catalogue
            <ArrowRight className="h-4 w-4" />
          </button>
          <Link
            to="/collections"
            className="text-[11px] uppercase tracking-[0.26em] font-semibold text-slate-700 hover:text-amber-700 transition-colors border-b border-amber-400/60 pb-1"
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

function RetailerBasketRow({ product }) {
  const { retailer } = useRetailerAuth();
  const { count } = useBasket();

  if (!retailer) return null;

  const isApproved = retailer.status === "APPROVED";
  const trade = product.visibility === "RETAILERS_ONLY";

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/60 px-3 py-2.5">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-amber-300 to-amber-500 text-[10px] font-bold text-white">
        RP
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[12px] font-semibold text-slate-800">
          {isApproved
            ? "Add to your bulk enquiry basket"
            : "KYC approval required to raise enquiries"}
          {trade && (
            <span className="ml-2 rounded-md bg-slate-900 px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.1em] text-amber-200">
              Trade only
            </span>
          )}
        </div>
        <div className="mt-0.5 text-[11px] text-slate-500">
          {count > 0
            ? `${count} item${count === 1 ? "" : "s"} already in your basket`
            : "Build a multi-item enquiry, submit in one go."}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {count > 0 && (
          <Link
            to="/portal/basket"
            className="text-[11.5px] font-semibold text-amber-700 hover:underline"
          >
            View basket →
          </Link>
        )}
        <AddToEnquiryButton
          slug={product.slug || product.sku}
          product={product._apiProduct}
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
      <section className="border-b border-slate-200 bg-[#faf8f2]">
        <div className="mx-auto w-full max-w-[1500px] px-4 py-4 sm:px-8 lg:px-12">
          <div className="h-3 w-56 animate-pulse rounded bg-slate-200/80" />
        </div>
      </section>

      <section className="bg-white pb-16 pt-6 sm:pt-10">
        <div className="mx-auto w-full max-w-[1500px] px-4 sm:px-8 lg:px-12">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Gallery */}
            <div className="lg:col-span-6">
              <div className="aspect-square animate-pulse rounded-2xl bg-slate-100" />
              <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-6">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className="aspect-square animate-pulse rounded-lg bg-slate-100"
                  />
                ))}
              </div>
            </div>

            {/* Info side */}
            <div className="lg:col-span-6">
              <div className="h-3 w-24 animate-pulse rounded bg-amber-100" />
              <div className="mt-3 h-9 w-3/4 animate-pulse rounded bg-slate-200/80" />
              <div className="mt-2 h-9 w-1/2 animate-pulse rounded bg-slate-200/80" />

              <div className="mt-5 flex flex-wrap gap-3">
                <div className="h-5 w-28 animate-pulse rounded bg-slate-100" />
                <div className="h-5 w-32 animate-pulse rounded bg-slate-100" />
                <div className="h-5 w-24 animate-pulse rounded bg-slate-100" />
              </div>

              <div className="mt-6 space-y-2">
                <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
                <div className="h-3 w-5/6 animate-pulse rounded bg-slate-100" />
                <div className="h-3 w-4/6 animate-pulse rounded bg-slate-100" />
              </div>

              {/* Variants block */}
              <div className="mt-7">
                <div className="mb-3 h-3 w-24 animate-pulse rounded bg-slate-200/80" />
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-16 animate-pulse rounded-xl bg-slate-100"
                    />
                  ))}
                </div>
              </div>

              {/* CTAs */}
              <div className="mt-7 space-y-2">
                <div className="h-12 w-full animate-pulse rounded-xl bg-amber-100" />
                <div className="h-12 w-full animate-pulse rounded-xl bg-slate-100" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
