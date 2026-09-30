/**
 * Home page content — the defaults the storefront renders when nothing has
 * been published from the CMS (/admin/home-cms). Published content from the
 * API is deep-merged over these, so a partially filled CMS never breaks a
 * section. Arrays (slides, FAQs, reviews…) replace the default list wholesale.
 */

const u = (id, w = 1920) =>
  `https://images.unsplash.com/${id}?w=${w}&q=75&auto=format&fit=crop`;

/** Icons an editor can pick for trust / value / step items. */
export const ICON_OPTIONS = [
  "award",
  "scale",
  "truck",
  "shield",
  "tag",
  "user-plus",
  "layout-grid",
  "message",
  "gem",
  "crown",
  "clock",
  "badge-check",
  "calendar",
  "store",
  "scan",
  "hammer",
  "coins",
  "mountain",
  "lock",
  "map-pin",
  "hand",
  "sparkles",
  "train",
  "car",
  "coffee",
  "phone",
  "mail",
];

/** Section ids, labels and the order they render in by default. */
export const SECTION_META = {
  hero: { label: "Hero banner" },
  trustBar: { label: "Trust strip" },
  categories: { label: "Shop by category" },
  arrivals: { label: "Product rail" },
  editorial: { label: "Feature edit" },
  whyUs: { label: "Why RP Gold" },
  process: { label: "How it works" },
  testimonials: { label: "Testimonials" },
  faq: { label: "FAQ" },
  cta: { label: "Join CTA" },
};

export const DEFAULT_HOME_CONTENT = {
  sections: Object.keys(SECTION_META).map((id) => ({ id, enabled: true })),

  hero: {
    autoplaySeconds: 6,
    primaryCta: { label: "Become a retail partner", link: "/register" },
    badge: { show: true, title: "BIS 916 Hallmarked", sub: "HUID on every piece" },
    slides: [
      {
        image: u("photo-1599643478518-a784e5dc4c8f"),
        tab: "Heritage",
        eyebrow: "The Heritage Collection",
        title: "Bridal gold,",
        accent: "crafted for the trade",
        sub: "Polki, Temple and Antique sets — BIS hallmarked and made to order for retail partners across India.",
        ctaLabel: "Explore the collection",
        ctaLink: "/catalogue/necklaces",
      },
      {
        image: u("photo-1611652022419-a9419f74343d"),
        tab: "Trade platform",
        eyebrow: "The Trade Platform",
        title: "Wholesale jewellery,",
        accent: "simplified",
        sub: "Browse the full catalogue, raise an enquiry, and get a quote locked to the day's rate — all in one place.",
        ctaLabel: "Browse catalogue",
        ctaLink: "/catalogue",
      },
      {
        image: u("photo-1605100804763-247f67b3557e"),
        tab: "Since 1998",
        eyebrow: "Since 1998",
        title: "A house built",
        accent: "on trust",
        sub: "Twenty-seven years of craftsmanship, certified purity and same-day dispatch for 150+ retailers.",
        ctaLabel: "Our story",
        ctaLink: "/about",
      },
    ],
  },

  trustBar: {
    items: [
      { icon: "award", title: "BIS Hallmarked", desc: "HUID tag on every piece" },
      { icon: "scale", title: "Trade-only pricing", desc: "Locked to the day's rate" },
      { icon: "truck", title: "Same-day dispatch", desc: "Orders before 2 PM IST" },
      { icon: "shield", title: "Fully insured", desc: "Pan-India, door to door" },
    ],
  },

  categories: {
    eyebrow: "Shop by category",
    title: "Every piece your",
    accent: "counter needs",
    desc: "From everyday chains to heavy bridal sets — all BIS hallmarked, all available for trade enquiry.",
    // slug → image URL; overrides the category's own image on the home page.
    images: {},
  },

  arrivals: {
    eyebrow: "Just in",
    title: "New",
    accent: "arrivals",
    desc: "Freshly crafted designs added to the trade catalogue.",
    source: "new", // new | featured | bestseller | all
    limit: 12,
  },

  editorial: {
    badge: "Season edit · 2026",
    eyebrow: "The Bridal Heritage Edit",
    title: "Heavy sets for the season's",
    accent: "grandest weddings",
    body: "Forty new bridal sets, made to order in our Ahmedabad atelier. Share the designs with your customers and lock the quote before the season rush.",
    image: u("photo-1599643478518-a784e5dc4c8f", 1200),
    insetImage: u("photo-1515562141207-7a88fb7ce338", 600),
    items: [
      { name: "Polki", note: "Uncut diamonds set in 22K" },
      { name: "Temple", note: "Hand-chased South Indian motifs" },
      { name: "Antique", note: "Old-world finish, modern wear" },
    ],
    primaryCta: { label: "Shop bridal necklaces", link: "/catalogue/necklaces" },
    secondaryCta: { label: "All collections", link: "/collections" },
  },

  whyUs: {
    eyebrow: "Why RP Gold",
    title: "A jeweller's house,",
    accent: "built on trust",
    desc: "Three generations of craft, a single transparent trade rate, and a desk that answers — so your counter stays stocked through every season.",
    facts: [
      { value: "1998", label: "Established" },
      { value: "12", label: "Master karigars" },
      { value: "30", label: "Cities served" },
      { value: "24h", label: "KYC approval" },
    ],
    values: [
      { icon: "award", title: "BIS Hallmarked", desc: "Every gram certified with a HUID tag — full traceability from our atelier to your ledger." },
      { icon: "tag", title: "Trade-only pricing", desc: "One transparent rate for every approved retailer, locked the moment you raise a quote." },
      { icon: "truck", title: "Same-day dispatch", desc: "Confirmed orders ship the same evening — pan-India, fully insured in transit." },
      { icon: "shield", title: "KYC in 24 hours", desc: "A quick, document-light verification unlocks the full private catalogue." },
    ],
  },

  process: {
    eyebrow: "How it works",
    title: "From sign-up to",
    accent: "first order",
    desc: "A simple four-step onboarding, built for busy retail counters.",
    steps: [
      { icon: "user-plus", title: "Register your business", desc: "Sign up with your shop details and GSTIN — under three minutes." },
      { icon: "shield", title: "Complete KYC", desc: "Upload four documents. We verify and approve within 24 hours." },
      { icon: "layout-grid", title: "Browse the catalogue", desc: "Unlock 2,000+ designs with weights, purity and trade access." },
      { icon: "message", title: "Enquire & order", desc: "Raise an enquiry — your desk confirms the quote and dispatch." },
    ],
    cta: { label: "Start your registration", link: "/register" },
    note: "Free to join · Approval within 24 hours",
  },

  testimonials: {
    eyebrow: "Retailer voices",
    title: "Trusted by jewellers",
    accent: "nationwide",
    rating: "4.9",
    ratingNote: "from 150+ retailers",
    reviews: [
      { quote: "The KYC was done in a day and the catalogue is completely transparent. Reordering bridal sets has never been this quick.", name: "Mehul Shah", business: "Shah & Sons Jewellers", city: "Ahmedabad" },
      { quote: "Same-day dispatch genuinely holds up. My counter stays stocked through the wedding season without me chasing anyone.", name: "Priya Rathod", business: "Rathod Jewel House", city: "Surat" },
      { quote: "Every piece arrives hallmarked with the HUID tag. My customers trust it, and that trust comes straight back to RP Gold.", name: "Anil Verma", business: "Verma Saraf", city: "Jaipur" },
      { quote: "Margins are clear before I commit. No haggling, no surprises — just a clean trade rate locked to the quote.", name: "Kanaiyalal N.", business: "Nanadanvar Jewellers", city: "Rajkot" },
      { quote: "The antique range is unmatched. My festive sales doubled the year I started sourcing from this catalogue.", name: "Maurvi Devda", business: "Devda Gold Palace", city: "Vadodara" },
      { quote: "A dedicated WhatsApp desk that actually replies. Enquiry to quotation in under an hour, every single time.", name: "Anil Thakor", business: "Thakor Jewels", city: "Bhavnagar" },
    ],
  },

  faq: {
    eyebrow: "Questions",
    title: "Things retailers",
    accent: "ask us",
    desc: "Everything you need to know before opening a trade account.",
    helpTitle: "Still have a question?",
    helpText: "Our trade desk replies on WhatsApp within the hour, Monday to Saturday.",
    whatsappMessage: "Hello RP Gold, I have a question about opening a trade account.",
    items: [
      { q: "Who can register on RP Gold?", a: "RP Gold is a trade-only platform. Registration is open to jewellery retailers, showrooms and wholesalers with a valid GSTIN. We do not sell to individual consumers." },
      { q: "How long does KYC approval take?", a: "Once you upload your four documents — GST certificate, PAN, business proof and a shop photograph — our team reviews and approves within 24 working hours." },
      { q: "Is there a minimum order quantity?", a: "The minimum order is a single piece. Bulk tiers and trade pricing are shared privately on enquiry, so you order exactly what your counter needs." },
      { q: "How is pricing shown?", a: "Public visitors see designs without prices. Approved retailers raise an enquiry and receive a private quotation locked to the day's trade rate." },
      { q: "Do you dispatch across India?", a: "Yes. Orders confirmed before 2 PM IST ship the same evening, fully insured in transit, through bullion-grade logistics partners to all thirty cities we serve." },
      { q: "What certification do products carry?", a: "Every piece is BIS hallmarked with a unique HUID tag and ships with an authenticity card — full traceability from our atelier to your ledger." },
    ],
  },

  cta: {
    eyebrow: "Trade membership",
    title: "Open your retail account",
    accent: "today",
    body: "Register, complete a 24-hour KYC, and unlock the full wholesale catalogue with a dedicated WhatsApp trade desk.",
    primaryCta: { label: "Register as retailer", link: "/register" },
    secondaryLabel: "Talk to the trade desk",
    whatsappMessage: "Hello RP Gold, I'd like to open a trade account.",
  },
};

const isPlainObject = (v) => v && typeof v === "object" && !Array.isArray(v);

/**
 * Deep-merge `override` onto `base`. Objects merge; arrays and scalars replace.
 * Defensive against bad saved data: a value whose type doesn't match the
 * default is ignored, and list items that should be objects but aren't are
 * dropped — so a corrupted CMS row can never crash the storefront.
 */
export function mergeContent(base, override) {
  if (!isPlainObject(override)) return base;
  const out = { ...base };
  for (const [k, v] of Object.entries(override)) {
    if (v === undefined || v === null) continue;
    const def = base?.[k];
    if (isPlainObject(def)) {
      if (isPlainObject(v)) out[k] = mergeContent(def, v);
      continue; // wrong type for an object slot — keep the default
    }
    if (Array.isArray(def)) {
      if (!Array.isArray(v)) continue;
      out[k] = def.length && isPlainObject(def[0]) ? v.filter(isPlainObject) : v;
      continue;
    }
    if (def !== undefined && typeof def !== typeof v) continue;
    out[k] = v;
  }
  return out;
}

/**
 * Section list with any newly added section ids appended (so old saves stay
 * valid). `meta` defaults to the home page's sections; other CMS pages pass
 * their own.
 */
export function normalizeSections(sections, meta = SECTION_META) {
  const known = Object.keys(meta);
  const seen = new Set();
  const list = (Array.isArray(sections) ? sections : []).filter((s) => {
    if (!known.includes(s?.id) || seen.has(s.id)) return false; // unknown or duplicate
    seen.add(s.id);
    return true;
  });
  return [...list, ...known.filter((id) => !seen.has(id)).map((id) => ({ id, enabled: true }))];
}
