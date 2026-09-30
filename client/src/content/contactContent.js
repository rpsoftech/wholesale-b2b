/**
 * Contact page content — the defaults the storefront renders when nothing
 * has been published from the CMS (/admin/contact-cms). Published content is
 * deep-merged over these; arrays replace the default list.
 *
 * Phone, WhatsApp and support email always come from Site Settings, and the
 * opening hours from utils/deskHours.js — so they are never edited here.
 */

const u = (id, w = 1200) =>
  `https://images.unsplash.com/${id}?w=${w}&q=75&auto=format&fit=crop`;

export const CONTACT_SECTION_META = {
  hero: { label: "Hero banner" },
  channels: { label: "Contact channels" },
  enquiry: { label: "Enquiry form" },
  visit: { label: "Visit the showroom" },
  faq: { label: "FAQ" },
  cta: { label: "Join CTA" },
};

/** What a channel card links to. The value (number / email) is filled in live. */
export const CHANNEL_TYPES = [
  { value: "whatsapp", label: "WhatsApp (site number)" },
  { value: "phone", label: "Phone call (site number)" },
  { value: "email", label: "Email (support email)" },
  { value: "maps", label: "Google Maps (showroom)" },
  { value: "link", label: "Custom link" },
];

export const DEFAULT_CONTACT_CONTENT = {
  sections: Object.keys(CONTACT_SECTION_META).map((id) => ({ id, enabled: true })),

  hero: {
    image: u("photo-1758995116106-113264be5365", 1920),
    eyebrow: "Trade Desk · Karol Bagh",
    titleLine1: "Talk to the people",
    title: "behind the",
    accent: "counter.",
    desc: "No call queues, no ticket numbers. Whichever channel you pick, you reach the same trade desk officer who cuts your memo and calls the karigar — every time.",
    whatsappLabel: "WhatsApp the desk",
    whatsappMessage: "Hi RP Gold, I'd like to enquire about trade pricing.",
    secondaryCta: { label: "Start retailer KYC", link: "/register" },
    cardEyebrow: "The desk, today",
    cardTitle: "Reach us directly",
  },

  channels: {
    eyebrow: "Pick a channel",
    title: "Four ways to reach",
    accent: "one desk",
    desc: "Every channel lands with the same trade desk — choose whatever suits your day.",
    items: [
      { type: "whatsapp", icon: "message", title: "WhatsApp", desc: "Median reply in 4 minutes during desk hours.", badge: "Fastest", actionLabel: "", link: "" },
      { type: "phone", icon: "phone", title: "Phone", desc: "Speak to the karta or duty officer directly.", badge: "", actionLabel: "", link: "" },
      { type: "email", icon: "mail", title: "Email", desc: "Best for memos, documents and KYC paperwork.", badge: "", actionLabel: "", link: "" },
      { type: "maps", icon: "train", title: "Visit us", desc: "Karol Bagh Metro · 4-min walk · free retailer parking.", badge: "", actionLabel: "Open in Maps", link: "" },
    ],
  },

  enquiry: {
    eyebrow: "Send an enquiry",
    title: "Write to the desk,",
    accent: "we write back",
    desc: "Share a few details — the same trade desk officer calls you back within one business day.",
    submitLabel: "Send enquiry",
    note: "Opens WhatsApp with your details filled in. Used only for trade onboarding.",
    greeting: "Hello RP Gold trade desk, I'd like to open a trade enquiry.",
    image: u("photo-1628058494685-6c2f796ac24a", 900),
    stepsEyebrow: "What happens next",
    stepsTitle: "Three steps,",
    stepsAccent: "on the record",
    steps: [
      { title: "Form reaches the duty officer", sub: "Acknowledged within minutes" },
      { title: "Trade desk calls you back", sub: "By the next business day" },
      { title: "KYC pack shared", sub: "Approval in under 24 hours" },
    ],
  },

  visit: {
    eyebrow: "Visit the showroom",
    title: "Better in",
    accent: "person.",
    desc: "Memos are cut at the counter, tea is on us. Walk in on any working day — or book a guided tour of the casting floor through the desk.",
    placeName: "RP Gold Showroom",
    addressLine1: "32, Gali No. 4, Karol Bagh",
    addressLine2: "New Delhi · 110005",
    // What Google Maps searches for (directions link + embedded map).
    mapQuery: "32 Gali No 4 Karol Bagh New Delhi 110005",
    showMap: true,
    perks: [
      { icon: "train", label: "Karol Bagh Metro · 4 min" },
      { icon: "car", label: "Free retailer parking" },
      { icon: "coffee", label: "Chai for every retailer" },
    ],
  },

  faq: {
    eyebrow: "Questions",
    title: "Asked &",
    accent: "answered",
    desc: "Common questions from new retailers — anything else, just message the desk.",
    helpTitle: "Still have a question?",
    helpText: "Our trade desk replies on WhatsApp within minutes during desk hours.",
    helpButton: "Chat with us",
    items: [
      { q: "Do I need to register before getting trade prices?", a: "Yes. Trade rates are shared only with KYC-verified retailers. KYC turnaround is typically under 24 hours from document upload." },
      { q: "Can I buy a single piece or only lots?", a: "Both. Approved retailers can purchase single SKUs from the live catalogue, raise made-to-order memos, or buy lots — pricing tiers link to your account, not order size." },
      { q: "How is the gold rate locked?", a: "At memo cut. The desk officer reads out the live IBJA rate at confirmation, you acknowledge, and the rate is locked till dispatch — usually within 48 hours." },
      { q: "Where do you ship?", a: "Pan-India, fully insured via bullion-grade trade couriers. ETA is T+1 for metros and T+3 elsewhere." },
      { q: "Can I visit the workshop?", a: "Absolutely. Walk in on any working day, or schedule a guided tour of the casting floor via the trade desk." },
    ],
  },

  cta: {
    eyebrow: "Trade membership",
    title: "Apply today,",
    accent: "trade tomorrow",
    desc: "KYC verified in under 24 hours, first memo cut the same day. No application fee, no onboarding charges.",
    primaryCta: { label: "Start retailer KYC", link: "/register" },
    secondaryCta: { label: "Browse catalogue", link: "/catalogue" },
  },
};
