export const CATEGORIES = [
  {
    id: "rings",
    label: "Rings",
    subs: ["Solitaire", "Engagement", "Cocktail", "Stackable"],
  },
  {
    id: "necklaces",
    label: "Necklaces",
    subs: ["Choker", "Long Chain", "Temple", "Pendant Set"],
  },
  {
    id: "bangles",
    label: "Bangles",
    subs: ["Antique", "Filigree", "Plain", "Diamond"],
  },
  {
    id: "chains",
    label: "Chains",
    subs: ["Cable", "Box", "Rope", "Curb"],
  },
  {
    id: "earrings",
    label: "Earrings",
    subs: ["Studs", "Hoops", "Drops", "Jhumkas"],
  },
  {
    id: "pendants",
    label: "Pendants",
    subs: ["Religious", "Solitaire", "Designer"],
  },
];

export const PURITY_OPTIONS = [
  { value: "all", label: "All Purities" },
  { value: "24K", label: "24K · Pure" },
  { value: "22K", label: "22K · Jewellery" },
  { value: "18K", label: "18K · Casting" },
  { value: "Silver", label: "Silver 999" },
];

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "name-asc", label: "Name · A to Z" },
  { value: "name-desc", label: "Name · Z to A" },
  { value: "weight-asc", label: "Weight · Light to Heavy" },
  { value: "weight-desc", label: "Weight · Heavy to Light" },
];

// Square crop (w === h) so every product image is a perfect square.
const img = (id) =>
  `https://images.unsplash.com/${id}?w=900&h=900&q=80&auto=format&fit=crop&crop=entropy`;

const IMAGES = {
  ringSolitaire: img("photo-1605100804763-247f67b3557e"),
  ringEngagement: img("photo-1515562141207-7a88fb7ce338"),
  ringCluster: img("photo-1602173574767-37ac01994b2a"),
  necklaceGold: img("photo-1611591437281-460bfbe1220a"),
  necklaceLayered: img("photo-1599643478518-a784e5dc4c8f"),
  banglesStacked: img("photo-1573408301185-9146fe634ad0"),
  earringsDiamond: img("photo-1535632787350-4e68ef0ac584"),
  earringsGold: img("photo-1535632066274-3e94d3617c95"),
};

export const PRODUCTS = [
  {
    id: "p-001",
    name: "Aaditya Antique Kada",
    sku: "AK-22K-001",
    category: "bangles",
    subcategory: "Antique",
    purity: "22K",
    weight: 32.45,
    badge: "New Arrival",
    image: IMAGES.banglesStacked,
    tone: "from-amber-200 via-amber-100 to-yellow-50",
    addedAt: "2026-05-15",
  },
  {
    id: "p-002",
    name: "Nilaya Temple Haar",
    sku: "TH-22K-014",
    category: "necklaces",
    subcategory: "Temple",
    purity: "22K",
    weight: 78.12,
    badge: "Bestseller",
    image: IMAGES.necklaceGold,
    tone: "from-yellow-200 via-amber-100 to-orange-50",
    addedAt: "2026-05-10",
  },
  {
    id: "p-003",
    name: "Krit Solitaire Ring",
    sku: "DR-18K-007",
    category: "rings",
    subcategory: "Solitaire",
    purity: "18K",
    weight: 4.88,
    badge: "Diamond",
    image: IMAGES.ringSolitaire,
    tone: "from-amber-100 via-yellow-50 to-amber-50",
    addedAt: "2026-05-12",
  },
  {
    id: "p-004",
    name: "Raashi Box Chain",
    sku: "BC-22K-021",
    category: "chains",
    subcategory: "Box",
    purity: "22K",
    weight: 12.64,
    badge: "Light Weight",
    image: IMAGES.necklaceLayered,
    tone: "from-yellow-100 via-amber-50 to-yellow-50",
    addedAt: "2026-05-08",
  },
  {
    id: "p-005",
    name: "Maitri Filigree Bangle",
    sku: "FB-22K-033",
    category: "bangles",
    subcategory: "Filigree",
    purity: "22K",
    weight: 18.22,
    image: IMAGES.banglesStacked,
    tone: "from-orange-100 via-amber-50 to-yellow-50",
    addedAt: "2026-05-04",
  },
  {
    id: "p-007",
    name: "Avani Pavé Band",
    sku: "EB-18K-019",
    category: "rings",
    subcategory: "Engagement",
    purity: "18K",
    weight: 3.22,
    image: IMAGES.ringEngagement,
    tone: "from-yellow-100 via-amber-50 to-orange-50",
    addedAt: "2026-05-02",
  },
  {
    id: "p-008",
    name: "Tejas Rope Chain",
    sku: "RC-22K-040",
    category: "chains",
    subcategory: "Rope",
    purity: "22K",
    weight: 22.18,
    image: IMAGES.necklaceGold,
    tone: "from-amber-100 via-orange-50 to-yellow-50",
    addedAt: "2026-04-30",
  },
  {
    id: "p-009",
    name: "Sara Diamond Studs",
    sku: "DS-18K-005",
    category: "earrings",
    subcategory: "Studs",
    purity: "18K",
    weight: 2.4,
    badge: "Diamond",
    image: IMAGES.earringsDiamond,
    tone: "from-amber-100 via-yellow-50 to-amber-50",
    addedAt: "2026-04-28",
  },
  {
    id: "p-010",
    name: "Aanya Pearl Drop",
    sku: "ED-22K-012",
    category: "earrings",
    subcategory: "Drops",
    purity: "22K",
    weight: 5.62,
    image: IMAGES.earringsGold,
    tone: "from-yellow-100 via-amber-50 to-yellow-50",
    addedAt: "2026-04-26",
  },
  {
    id: "p-011",
    name: "Devansh Cable Chain",
    sku: "CC-22K-018",
    category: "chains",
    subcategory: "Cable",
    purity: "22K",
    weight: 9.85,
    image: IMAGES.necklaceLayered,
    tone: "from-yellow-100 via-amber-50 to-orange-50",
    addedAt: "2026-04-24",
  },
  {
    id: "p-012",
    name: "Riya Choker Necklace",
    sku: "CN-22K-027",
    category: "necklaces",
    subcategory: "Choker",
    purity: "22K",
    weight: 42.18,
    badge: "Trending",
    image: IMAGES.necklaceGold,
    tone: "from-orange-100 via-amber-100 to-yellow-100",
    addedAt: "2026-04-22",
  },
  {
    id: "p-013",
    name: "Om Religious Pendant",
    sku: "PD-22K-002",
    category: "pendants",
    subcategory: "Religious",
    purity: "22K",
    weight: 6.4,
    image: IMAGES.necklaceGold,
    tone: "from-amber-200 via-amber-100 to-yellow-50",
    addedAt: "2026-04-20",
  },
  {
    id: "p-014",
    name: "Plain Gold Bangle",
    sku: "PB-22K-009",
    category: "bangles",
    subcategory: "Plain",
    purity: "22K",
    weight: 15.4,
    image: IMAGES.banglesStacked,
    tone: "from-yellow-100 via-amber-50 to-yellow-50",
    addedAt: "2026-04-18",
  },
  {
    id: "p-015",
    name: "Hridaya Jhumka Earring",
    sku: "EJ-22K-006",
    category: "earrings",
    subcategory: "Jhumkas",
    purity: "22K",
    weight: 14.6,
    badge: "Traditional",
    image: IMAGES.earringsGold,
    tone: "from-amber-200 via-yellow-100 to-amber-100",
    addedAt: "2026-04-16",
  },
  {
    id: "p-016",
    name: "Vihaan Stackable Ring",
    sku: "SR-22K-011",
    category: "rings",
    subcategory: "Stackable",
    purity: "22K",
    weight: 3.85,
    image: IMAGES.ringCluster,
    tone: "from-yellow-100 via-amber-50 to-orange-50",
    addedAt: "2026-04-14",
  },
  {
    id: "p-017",
    name: "Anika Long Chain",
    sku: "LC-22K-024",
    category: "necklaces",
    subcategory: "Long Chain",
    purity: "22K",
    weight: 28.4,
    image: IMAGES.necklaceLayered,
    tone: "from-amber-100 via-yellow-100 to-orange-100",
    addedAt: "2026-04-12",
  },
  {
    id: "p-018",
    name: "Diya Cocktail Ring",
    sku: "CR-18K-013",
    category: "rings",
    subcategory: "Cocktail",
    purity: "18K",
    weight: 6.2,
    badge: "Statement",
    image: IMAGES.ringCluster,
    tone: "from-amber-100 via-orange-50 to-yellow-50",
    addedAt: "2026-04-10",
  },
];

export function formatWeight(g) {
  return `${g.toFixed(2)} g`;
}

export function categoryLabel(id) {
  return CATEGORIES.find((c) => c.id === id)?.label || id;
}

export function countByCategory(id) {
  if (id === "all") return PRODUCTS.length;
  return PRODUCTS.filter((p) => p.category === id).length;
}

export function previewImageFor(id) {
  if (id === "all") return PRODUCTS[0]?.image;
  return PRODUCTS.find((p) => p.category === id)?.image;
}
