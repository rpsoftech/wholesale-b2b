/**
 * Footer legal pages — Privacy, Terms, Refund and Shipping.
 *
 * All four share one shape (a header + a rich-text body) so they reuse the same
 * CMS editor (/admin/<slug>-cms) and the same storefront page
 * (pages/legal/PolicyPage.jsx). The copy below is what the site renders until
 * an admin publishes something — published content is deep-merged over these
 * defaults.
 *
 * `body.html` is rich text authored in the CMS editor. The storefront sanitizes
 * it before rendering, so only simple document tags survive. Keep the language
 * plain and human — these are read by retailers, not lawyers.
 */

export const POLICY_SECTION_META = {
  intro: { label: "Page header" },
  body: { label: "Policy text" },
};

const UPDATED = "Last updated 6 November 2026";

const sections = () => [
  { id: "intro", enabled: true },
  { id: "body", enabled: true },
];

/* ─── Privacy Policy ─────────────────────────────────────────────── */
const PRIVACY = {
  sections: sections(),
  intro: {
    eyebrow: "Legal",
    title: "Privacy",
    accent: "Policy",
    desc: "RP Gold is a trade-only platform, so almost everything we hold about you comes from your retailer registration and KYC. Here is exactly what we collect, why we need it, and how we keep it safe.",
    showOnSite: true,
    updated: UPDATED,
  },
  body: {
    html: `
<h2>What we collect</h2>
<p>When you register as a retailer we collect your business name, GSTIN, contact person, phone number, email and the KYC documents you upload (such as PAN, GST certificate and address proof).</p>
<p>We also keep a record of the enquiries you raise, the baskets you build and the memos cut against your account, so our trade desk can serve you faster next time.</p>
<h2>Why we need it</h2>
<p>Your details are used to verify that you are a genuine trade buyer, to share trade pricing, to cut and dispatch your orders, and to stay in touch about your enquiries. We never show trade rates to anyone who has not completed KYC.</p>
<h2>Who can see it</h2>
<p>Only our own team and the partners who help us run the platform — for example our courier and payment partners — can see your details, and only the part they need to do their job.</p>
<p>We do not sell your information, and we do not share it for anyone else's marketing.</p>
<h2>How long we keep it</h2>
<p>We keep your KYC and transaction records for as long as your account is active and for the period the law requires us to hold trade records after that. You can ask us to close your account at any time.</p>
<h2>Keeping it safe</h2>
<p>Your documents are stored securely and access is limited to the people who need it. We take reasonable steps to protect your information, though no system online can ever be promised to be perfectly secure.</p>
<h2>Your choices</h2>
<p>You can ask us to see, correct or delete the details we hold about you. Just reach the trade desk using the contact details in the footer and we will help.</p>
`.trim(),
  },
};

/* ─── Terms of Service ───────────────────────────────────────────── */
const TERMS = {
  sections: sections(),
  intro: {
    eyebrow: "Legal",
    title: "Terms of",
    accent: "Service",
    desc: "These are the simple ground rules for buying through RP Gold. By registering as a retailer and placing orders, you agree to the points below.",
    showOnSite: true,
    updated: UPDATED,
  },
  body: {
    html: `
<h2>Who can buy</h2>
<p>RP Gold is strictly a trade-only platform for registered jewellery retailers. You must complete KYC and be approved before you can see trade pricing or place an order. The prices and catalogue are not meant for end consumers.</p>
<h2>Your account</h2>
<p>Please keep your login details private and make sure the information on your account stays correct and up to date. Anything done through your account is treated as done by you, so let us know straight away if you think someone else has access.</p>
<h2>Pricing and the gold rate</h2>
<p>Jewellery prices move with the live gold rate. The rate is read out and locked when your memo is cut, and it holds until dispatch. Until a memo is confirmed, any price you see is only an indication and can change with the market.</p>
<h2>Orders and confirmation</h2>
<p>An enquiry or basket is a request, not a confirmed order. An order is confirmed only once our trade desk cuts the memo and you acknowledge it. We may decline or cancel an order if an item is out of stock, mispriced or cannot be made.</p>
<h2>Our catalogue</h2>
<p>Weights, photographs and descriptions are kept as accurate as we can, but handmade jewellery varies slightly piece to piece. Small differences in weight or finish are normal and not a defect.</p>
<h2>Changes to these terms</h2>
<p>We may update these terms from time to time. The latest version always lives on this page, and the date at the top tells you when it last changed.</p>
`.trim(),
  },
};

/* ─── Refund Policy ──────────────────────────────────────────────── */
const REFUND = {
  sections: sections(),
  intro: {
    eyebrow: "Legal",
    title: "Refund",
    accent: "Policy",
    desc: "We want every retailer to be happy with what arrives. Here is how returns, exchanges and refunds work on trade orders.",
    showOnSite: true,
    updated: UPDATED,
  },
  body: {
    html: `
<h2>Check your parcel on arrival</h2>
<p>Please open and check your parcel as soon as it reaches you, ideally while the delivery is being recorded. If anything is missing, damaged or not what you ordered, tell the trade desk within 48 hours of delivery so we can set it right quickly.</p>
<h2>What can be returned</h2>
<p>If a piece arrives damaged, faulty or different from what was confirmed on your memo, we will replace it or refund it. Items must come back unworn and unaltered, with their tags and certificates intact.</p>
<h2>What cannot be returned</h2>
<p>Because gold is priced on the live rate, we cannot accept returns simply because the rate has moved. Custom or made-to-order pieces also cannot be returned unless they arrive damaged or faulty.</p>
<h2>How a refund is worked out</h2>
<p>Approved refunds are calculated on the gold rate that was locked on your original memo, not the rate on the day of return. Any making charges on a faulty piece are refunded in full.</p>
<h2>How long it takes</h2>
<p>Once we receive and check the returned piece, your refund is processed to the original payment method, usually within 7 to 10 working days.</p>
`.trim(),
  },
};

/* ─── Shipping Policy ────────────────────────────────────────────── */
const SHIPPING = {
  sections: sections(),
  intro: {
    eyebrow: "Legal",
    title: "Shipping",
    accent: "Policy",
    desc: "Every order leaves our counter fully insured and tracked, right across India. Here is what to expect once your memo is cut.",
    showOnSite: true,
    updated: UPDATED,
  },
  body: {
    html: `
<h2>Where we ship</h2>
<p>We dispatch pan-India to approved retailers only. Delivery is made to the verified business address on your KYC, so please keep it up to date.</p>
<h2>Fully insured dispatch</h2>
<p>Every parcel is sent through bullion-grade trade couriers and is insured in full from the moment it leaves our counter until it reaches your door. Your order never travels uncovered.</p>
<h2>How long it takes</h2>
<p>Ready-stock pieces usually dispatch within one working day of your memo being confirmed. From there, delivery is typically the next day for metros and about three working days elsewhere. Made-to-order pieces take longer, and the desk will tell you the timeline when the memo is cut.</p>
<h2>Tracking your parcel</h2>
<p>As soon as your order is handed to the courier, the trade desk shares the tracking details so you can follow it to your door.</p>
<h2>Receiving your order</h2>
<p>Please make sure someone is available to receive and sign for the parcel, and open it while the delivery is being recorded. If the packaging looks tampered with, do not accept it — call the trade desk straight away.</p>
`.trim(),
  },
};

/**
 * One config per footer legal page. `pageContent` keys the CMS; the storefront
 * route and the admin editor both read this map, so adding a page is one entry.
 */
export const POLICY_PAGES = {
  privacy: { slug: "privacy", navLabel: "Privacy Policy", pageLabel: "Privacy Policy", livePath: "/privacy", defaults: PRIVACY },
  terms: { slug: "terms", navLabel: "Terms of Service", pageLabel: "Terms of Service", livePath: "/terms", defaults: TERMS },
  refund: { slug: "refund", navLabel: "Refund Policy", pageLabel: "Refund Policy", livePath: "/refund", defaults: REFUND },
  shipping: { slug: "shipping", navLabel: "Shipping Policy", pageLabel: "Shipping Policy", livePath: "/shipping", defaults: SHIPPING },
};
