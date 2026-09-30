/**
 * About page content — the defaults the storefront renders when nothing has
 * been published from the CMS (/admin/about-cms). Published content is
 * deep-merged over these (see mergeContent in homeContent.js), so a partly
 * filled CMS never breaks a section. Arrays replace the default list.
 */

const u = (id, w = 1200) =>
  `https://images.unsplash.com/${id}?w=${w}&q=75&auto=format&fit=crop`;

/** Section ids, labels and default render order. */
export const ABOUT_SECTION_META = {
  hero: { label: "Hero banner" },
  story: { label: "Our manifesto" },
  pillars: { label: "Three pillars" },
  provenance: { label: "Chain of custody" },
  numbers: { label: "By the numbers" },
  promise: { label: "Retailer promises" },
  hallmarks: { label: "Hallmarks strip" },
  showroom: { label: "Visit the showroom" },
};

export const DEFAULT_ABOUT_CONTENT = {
  sections: Object.keys(ABOUT_SECTION_META).map((id) => ({ id, enabled: true })),

  hero: {
    image: u("photo-1609619742069-f5e18afeef17", 1920),
    eyebrow: "About RP Gold · Est. 1978",
    titleLine1: "We don't sell gold.",
    title: "We sell",
    accent: "certainty.",
    desc: "Four decades. Three generations. One vault in the heart of Karol Bagh. RP Gold supplies 1,200+ retail jewellers across India with bullion, hand-finished jewellery, and bridal collections — every gram weighed, hallmarked, and recorded twice.",
    primaryCta: { label: "Apply as retailer", link: "/register" },
    secondaryCta: { label: "See our chain of custody", link: "#provenance" },
    facts: [
      { icon: "calendar", value: "47 yrs", label: "In trade" },
      { icon: "store", value: "1,200+", label: "Retailers" },
      { icon: "gem", value: "800+", label: "Live SKUs" },
      { icon: "shield", value: "BIS + HUID", label: "Certified" },
    ],
  },

  story: {
    eyebrow: "Our manifesto",
    title: "Every gram leaves our vault with",
    accent: "three signatures.",
    rest: "The assayer who tested it. The artisan who shaped it. The partner who carries it to your counter.",
    image: u("photo-1778077128762-594e292467a2", 1000),
    insetImage: u("photo-1628058494685-6c2f796ac24a", 600),
    seal: { top: "Since", value: "1978", bottom: "3 generations" },
    items: [
      { icon: "scan", title: "Assayed twice", body: "Every bar weighed at intake and again at dispatch. No exceptions, no quiet variances." },
      { icon: "hammer", title: "Hand-finished", body: "Karigars on-site in our Karol Bagh workshop. We don't outsource the soul." },
      { icon: "badge-check", title: "Trade-trusted", body: "Retailers' enquiries answered on WhatsApp, lots dispatched against signed memos." },
    ],
  },

  pillars: {
    eyebrow: "What we do",
    title: "Three pillars.",
    accent: "One ledger.",
    desc: "Bullion, jewellery, and the trade desk that ties them together — every transaction logged in the same vault book since 1978.",
    items: [
      {
        icon: "coins",
        title: "Bullion",
        sub: "Bars · Coins · Investment",
        body: "999.9 and 995 fine bars from MMTC and Augmont. Sealed, sequence-numbered, and stored in our certified vault until you call dispatch.",
        features: ["MMTC · Augmont sourced", "Sequence-numbered seals", "Cash on weigh-out"],
        image: u("photo-1643656350988-a39ad266a178", 900),
      },
      {
        icon: "gem",
        title: "Jewellery",
        sub: "Bridal · Antique · Polki",
        body: "800+ in-house designs in 22K and 18K. From everyday daily-wear to heirloom-grade Polki sets — finished by karigars who've been with us since 2002.",
        features: ["In-house workshop", "Made-to-order on memo", "BIS + HUID hallmark"],
        image: u("photo-1769706039344-7ad8d7ec2442", 900),
      },
      {
        icon: "store",
        title: "Wholesale",
        sub: "Retailer-only trade",
        body: "KYC-verified retailers unlock trade pricing, exclusive SKUs, and a dedicated WhatsApp desk. Memos, exchanges, and lot sales handled by name.",
        features: ["KYC in 24 hrs", "Dedicated trade desk", "Memo + exchange terms"],
        image: u("photo-1758995116106-113264be5365", 900),
      },
    ],
  },

  provenance: {
    eyebrow: "Chain of custody",
    title: "Every gram has",
    accent: "a paper trail.",
    desc: "From the refinery dock to your customer's wrist — six checkpoints, two ledgers, zero blind spots.",
    steps: [
      { icon: "mountain", label: "Sourcing", title: "From accredited refineries only", body: "We buy from MMTC, Augmont, and select LBMA-recognised refiners. No grey-market lots, no untraceable melts. Every intake has a sealed bar code." },
      { icon: "scan", label: "Assay", title: "Triple weigh + XRF scan", body: "Every bar passes through an XRF spectrometer on receipt. Reading logged against the seal number; any variance flagged within minutes." },
      { icon: "lock", label: "Vault", title: "Sealed in our certified vault", body: "Insured, biometric-locked, alarmed. Inventory reconciled at sunset, every working day. The vault book balances or no one goes home." },
      { icon: "hammer", label: "Craft", title: "In-house karigars, on-site", body: "Bridal sets, polki, antique, casting work — all finished in our Karol Bagh atelier. We don't outsource. We don't sub-contract the soul." },
      { icon: "truck", label: "Trade", title: "Insured dispatch to retailer", body: "Memo cut at the counter, lot sealed, insured till delivered. Retailers acknowledge on signed PDA. No grey hand-offs." },
      { icon: "store", label: "Your counter", title: "Ready for your customer", body: "Hallmark intact, HUID readable, weight matched to the second decimal. Every piece you display is one we'd put on our own mother." },
    ],
  },

  numbers: {
    eyebrow: "By the numbers",
    title: "A vault you can",
    accent: "audit.",
    desc: "The ledger, in eight lines — the figures our retail partners hold us to.",
    // value: the number that counts up; prefix/suffix wrap it.
    stats: [
      { icon: "calendar", value: 47, prefix: "", suffix: " yrs", label: "In the bullion trade", sub: "Since 1978 · 3 gen" },
      { icon: "store", value: 1200, prefix: "", suffix: "+", label: "Active retailers", sub: "Pan-India · 18 states" },
      { icon: "gem", value: 800, prefix: "", suffix: "+", label: "Live SKUs", sub: "Restocked weekly" },
      { icon: "coins", value: 120, prefix: "₹", suffix: " Cr", label: "Annual turnover", sub: "FY 2024-25" },
      { icon: "truck", value: 99.9, prefix: "", suffix: "%", label: "On-time dispatch", sub: "Insured · trackable" },
      { icon: "shield", value: 24, prefix: "", suffix: " hrs", label: "KYC turnaround", sub: "Doc to approval" },
      { icon: "crown", value: 3, prefix: "", suffix: "", label: "Generations", sub: "One family, one vault" },
      { icon: "badge-check", value: 0, prefix: "", suffix: "", label: "Variance disputes", sub: "In 47 yrs of trade" },
    ],
  },

  promise: {
    eyebrow: "Made for retailers",
    title: "Six promises we put",
    accent: "on paper.",
    desc: "Signed at KYC, applied automatically from your first memo onward — no fine print, no quiet revisions.",
    image: u("photo-1709295208567-ce817387e977", 1000),
    card: { eyebrow: "Signed at KYC", text: "Applied from your first memo onward." },
    items: [
      { icon: "gem", title: "Exclusive SKUs", body: "800+ bridal, polki, antique designs not shown publicly." },
      { icon: "shield", title: "Trade pricing", body: "Live rate-linked pricing, locked at memo cut." },
      { icon: "hand", title: "WhatsApp desk", body: "Dedicated trade-line answered within business hours." },
      { icon: "truck", title: "Insured dispatch", body: "Pan-India delivery via insured trade couriers." },
      { icon: "badge-check", title: "Memo + exchange", body: "30-day memo terms and free metal-for-metal exchange." },
      { icon: "scan", title: "BIS + HUID", body: "Every piece hallmarked, every HUID logged in your dashboard." },
    ],
    primaryCta: { label: "Start retailer KYC", link: "/register" },
    secondaryCta: { label: "Browse catalogue", link: "/catalogue" },
  },

  hallmarks: {
    eyebrow: "Hallmarks & assurances",
    title: "What you trade against,",
    accent: "on every piece.",
    items: [
      { icon: "badge-check", label: "BIS Hallmark", sub: "Every gram" },
      { icon: "scan", label: "HUID Logged", sub: "6-digit traceable" },
      { icon: "award", label: "IBJA Member", sub: "Trade body" },
      { icon: "shield", label: "Vault Insured", sub: "ICICI Lombard" },
      { icon: "badge-check", label: "GST + Tax Compliant", sub: "Audited annually" },
      { icon: "map-pin", label: "Karol Bagh Atelier", sub: "On-site karigars" },
    ],
  },

  showroom: {
    eyebrow: "Karol Bagh · New Delhi",
    title: "Better in person.",
    accent: "Always was.",
    desc: "The vault is open Monday to Saturday, 11 AM to 7:30 PM. Tea is offered. Memos are cut at the counter. Bring an empty ledger.",
    image: u("photo-1598724168411-9ba1e003a7fe", 1000),
    addressLine1: "32, Gali No. 4, Karol Bagh,",
    addressLine2: "New Delhi · 110005",
    email: "trade@rpgold.in",
    teaNote: "we've served chai to every retailer since 1978. The ledger remembers. Walk in any working day.",
    primaryCta: { label: "Become a retailer", link: "/register" },
    whatsappLabel: "WhatsApp trade desk",
  },
};
