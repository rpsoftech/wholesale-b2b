import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, MessageCircle, Lock, Tag, Eye } from "lucide-react";
import SectionReveal from "./effects/SectionReveal";

const TABS = [
  { id: "all", label: "All Featured" },
  { id: "rings", label: "Rings" },
  { id: "necklaces", label: "Necklaces" },
  { id: "bangles", label: "Bangles" },
  { id: "chains", label: "Chains" },
];

const FEATURED = [
  {
    id: "pf-001",
    name: "Aaditya Antique Kada",
    sku: "AK-22K-001",
    category: "bangles",
    purity: "22K · Antique",
    weight: "32.450 g",
    badge: "New Arrival",
    tone: "from-amber-200 via-amber-100 to-yellow-50",
    image: "https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=900&q=80&auto=format&fit=crop",
    alt: "Antique gold kada bangle",
  },
  {
    id: "pf-002",
    name: "Nilaya Temple Haar",
    sku: "TH-22K-014",
    category: "necklaces",
    purity: "22K · Temple",
    weight: "78.120 g",
    badge: "Bestseller",
    tone: "from-yellow-200 via-amber-100 to-orange-50",
    image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=900&q=80&auto=format&fit=crop",
    alt: "Traditional gold temple necklace",
  },
  {
    id: "pf-003",
    name: "Krit Solitaire Ring",
    sku: "DR-18K-007",
    category: "rings",
    purity: "18K · Diamond",
    weight: "4.880 g",
    badge: "Diamond",
    tone: "from-amber-100 via-yellow-50 to-amber-50",
    image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=900&q=80&auto=format&fit=crop",
    alt: "Diamond solitaire engagement ring",
  },
  {
    id: "pf-004",
    name: "Raashi Box Chain",
    sku: "BC-22K-021",
    category: "chains",
    purity: "22K · Cable",
    weight: "12.640 g",
    badge: "Light Weight",
    tone: "from-yellow-100 via-amber-50 to-yellow-50",
    image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=900&q=80&auto=format&fit=crop",
    alt: "Gold box chain close-up",
  },
  {
    id: "pf-005",
    name: "Maitri Filigree Bangle",
    sku: "FB-22K-033",
    category: "bangles",
    purity: "22K · Filigree",
    weight: "18.220 g",
    tone: "from-orange-100 via-amber-50 to-yellow-50",
    image: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=900&q=80&auto=format&fit=crop",
    alt: "Filigree gold bangle stack",
  },
  {
    id: "pf-006",
    name: "Vrinda Layered Necklace",
    sku: "LN-22K-008",
    category: "necklaces",
    purity: "22K · Polki",
    weight: "94.500 g",
    badge: "Exclusive",
    locked: true,
    tone: "from-amber-200 via-yellow-100 to-amber-50",
    image: "https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=900&q=80&auto=format&fit=crop",
    alt: "Layered polki gold necklace",
  },
  {
    id: "pf-007",
    name: "Avani Engagement Band",
    sku: "EB-18K-019",
    category: "rings",
    purity: "18K · Pavé",
    weight: "3.220 g",
    tone: "from-yellow-100 via-amber-50 to-orange-50",
    image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=900&q=80&auto=format&fit=crop",
    alt: "Pavé diamond engagement band",
  },
  {
    id: "pf-008",
    name: "Tejas Rope Chain",
    sku: "RC-22K-040",
    category: "chains",
    purity: "22K · Rope",
    weight: "22.180 g",
    tone: "from-amber-100 via-orange-50 to-yellow-50",
    image: "https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=900&q=80&auto=format&fit=crop",
    alt: "Twisted gold rope chain",
  },
];

export default function FeaturedCollection() {
  const navigate = useNavigate();
  const [active, setActive] = useState("all");

  const visible = active === "all" ? FEATURED : FEATURED.filter((p) => p.category === active);

  return (
    <section className="relative py-20 lg:py-28 section-perf">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-20 -left-20 h-72 w-72 rounded-full bg-sky-200/40 blur-3xl" />
        <div className="absolute bottom-10 -right-20 h-80 w-80 rounded-full bg-blue-200/35 blur-3xl" />
      </div>

      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8 2xl:px-12">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">
          <SectionReveal direction="up">
            <div className="inline-flex items-center gap-2 rounded-full glass-soft px-3 py-1 text-[11px] font-medium text-amber-700 mb-4">
              <Tag className="h-3 w-3" />
              Public Catalogue · Open to all
            </div>
            <h2 className="marcellus text-3xl sm:text-4xl lg:text-5xl text-slate-800 leading-[1.15]">
              Featured{" "}
              <span className="gold-shimmer italic">collections</span>
            </h2>
            <p className="mt-3 max-w-lg text-sm sm:text-base text-slate-600">
              A curated glimpse of our public catalogue. Approved retailers
              unlock the full archive including exclusive Polki, Antique and
              bridal lines.
            </p>
          </SectionReveal>

          <SectionReveal direction="up" delay={0.15}>
            <button
              type="button"
              onClick={() => navigate("/catalogue")}
              className="group hidden sm:inline-flex items-center gap-2 self-start lg:self-end rounded-xl glass-soft hover:bg-white px-5 py-3 text-sm font-medium text-amber-700 transition-all hover:shadow-lg hover:shadow-amber-500/15"
            >
              View Full Catalogue
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          </SectionReveal>
        </div>

        <SectionReveal direction="up" delay={0.1}>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-8">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActive(tab.id)}
                className={`relative shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-all ${
                  active === tab.id
                    ? "text-white"
                    : "glass-soft text-slate-600 hover:text-amber-700 hover:bg-white"
                }`}
              >
                {active === tab.id && (
                  <motion.span
                    layoutId="tabPill"
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 shadow-lg shadow-amber-500/30"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <span className="relative">{tab.label}</span>
              </button>
            ))}
          </div>
        </SectionReveal>

        {visible.length === 0 ? (
          <div className="rounded-2xl glass-soft p-10 text-center text-slate-500">
            No products in this category yet.
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            <motion.div
              key={active}
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5"
            >
              {visible.map((product, i) => (
                <motion.div
                  key={product.id}
                  layout
                  initial={{ opacity: 0, y: 24, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{
                    duration: 0.5,
                    delay: i * 0.05,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        )}

        <div className="mt-10 sm:hidden">
          <button
            type="button"
            onClick={() => navigate("/catalogue")}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl glass-soft px-5 py-3 text-sm font-medium text-amber-700"
          >
            View Full Catalogue
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}

function ProductCard({ product }) {
  const message = encodeURIComponent(
    `Hello RP Gold, I'd like to enquire about ${product.name} (${product.sku}).`
  );

  return (
    <div className="group relative tilt-on-hover rounded-2xl gold-edge glass-soft overflow-hidden hover:shadow-2xl hover:shadow-amber-500/20">
      <div className={`relative aspect-[5/4] sm:aspect-square bg-gradient-to-br ${product.tone} overflow-hidden`}>
        {/* shine sweep */}
        <span className="pointer-events-none absolute -inset-x-1/2 -top-1/2 h-[200%] w-1/2 bg-gradient-to-r from-transparent via-white/60 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-[300%] transition-transform duration-[1100ms] ease-out z-20" />

        {/* Fallback glyph sits behind the image so the card never looks empty */}
        <div className="absolute inset-0 flex items-center justify-center">
          <ProductGlyph />
        </div>

        {product.image && (
          <img
            src={product.image}
            alt={product.alt || product.name}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        )}

        {/* Soft bottom gradient so badges + quick-view stay readable over photo */}
        <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/35 via-black/10 to-transparent" />

        {/* Inner radial glow on hover */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.45),transparent_65%)] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        {product.badge && (
          <span className="absolute top-2 left-2 sm:top-3 sm:left-3 inline-flex items-center rounded-md bg-white/95 backdrop-blur px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-semibold text-amber-700 ring-1 ring-amber-200 z-10">
            {product.badge}
          </span>
        )}

        {product.locked && (
          <span className="absolute top-2 right-2 sm:top-3 sm:right-3 inline-flex items-center gap-1 rounded-md bg-slate-900/90 backdrop-blur px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-semibold text-amber-200 z-10">
            <Lock className="h-2 w-2 sm:h-2.5 sm:w-2.5" />
            <span className="hidden sm:inline">Exclusive</span>
          </span>
        )}

        {/* Quick-view button slides up on hover — desktop only */}
        <div className="hidden md:block absolute inset-x-3 bottom-3 z-10 translate-y-12 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-500">
          <button
            type="button"
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-white/95 backdrop-blur px-3 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-white shadow-md"
          >
            <Eye className="h-3 w-3" />
            Quick View
          </button>
        </div>
      </div>

      <div className="p-2.5 sm:p-3.5 lg:p-4">
        <div className="text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.14em] sm:tracking-[0.16em] text-amber-600 truncate">
          {product.purity}
        </div>
        <h3 className="mt-1 marcellus text-[15px] sm:text-base lg:text-lg text-slate-800 line-clamp-1 group-hover:text-amber-800 transition-colors leading-snug">
          {product.name}
        </h3>
        <div className="mt-1 flex items-center justify-between gap-1 text-[10px] sm:text-[11px] text-slate-500">
          <span className="truncate">SKU · {product.sku}</span>
          <span className="shrink-0 font-medium text-slate-600 hidden sm:inline">
            {product.weight}
          </span>
        </div>

        <a
          href={`https://wa.me/919999999999?text=${message}`}
          target="_blank"
          rel="noreferrer"
          aria-label={`Enquire about ${product.name} on WhatsApp`}
          className="mt-2.5 sm:mt-3 group/wa relative flex items-center justify-center gap-1 sm:gap-1.5 w-full rounded-lg bg-emerald-500 hover:bg-emerald-600 px-2 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs font-medium text-white shadow-md shadow-emerald-500/25 transition-all overflow-hidden"
        >
          <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover/wa:translate-x-full transition-transform duration-700" />
          <MessageCircle className="relative h-3.5 w-3.5 shrink-0" />
          <span className="relative truncate">
            <span className="sm:hidden">Enquire</span>
            <span className="hidden sm:inline">Enquire on WhatsApp</span>
          </span>
        </a>
      </div>
    </div>
  );
}

function ProductGlyph() {
  return (
    <svg width="72" height="72" viewBox="0 0 64 64" fill="none" className="opacity-60 drop-shadow">
      <defs>
        <linearGradient id="glyphGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="60%" stopColor="#d4a017" />
          <stop offset="100%" stopColor="#854d0e" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="22" stroke="url(#glyphGold)" strokeWidth="2" fill="none" />
      <circle cx="32" cy="32" r="14" stroke="url(#glyphGold)" strokeWidth="1.5" fill="none" />
      <circle cx="32" cy="32" r="6" fill="url(#glyphGold)" />
      <circle cx="32" cy="10" r="1.5" fill="url(#glyphGold)" />
      <circle cx="32" cy="54" r="1.5" fill="url(#glyphGold)" />
      <circle cx="10" cy="32" r="1.5" fill="url(#glyphGold)" />
      <circle cx="54" cy="32" r="1.5" fill="url(#glyphGold)" />
    </svg>
  );
}
