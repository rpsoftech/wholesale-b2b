/**
 * Build a wa.me deep link for a freshly raised enquiry.
 *
 * The link opens WhatsApp (web / mobile) with a pre-filled message addressed
 * to the admin number stored in SiteSetting. Returns null if the admin number
 * isn't configured — callers should surface a user-facing message in that case.
 */

const MAX_LINES = 30; // wa.me URL length is capped — keep the body bounded

function fmtWt(w) {
  if (w === null || w === undefined) return "";
  const n = Number(w);
  if (!Number.isFinite(n) || n === 0) return "";
  return ` · ${n.toFixed(2)}g`;
}

function itemLine(idx, item) {
  const spec = [item.metalColorName, item.purityName, item.stoneTypeName, item.size && `Size ${item.size}`]
    .filter(Boolean)
    .join(" / ");
  return [
    `${idx}. ${item.productName}${item.variantSku ? ` [${item.variantSku}]` : ""}`,
    spec ? `   ${spec}` : null,
    `   Qty: ${item.quantity}${fmtWt(item.grossWeight)}`,
    item.remark ? `   Note: ${item.remark}` : null,
  ]
    .filter(Boolean)
    .join("\n");
}

/**
 * Plain-text body shared by the wa.me click-link and the WhatsApp API sender.
 * Kept identical so the admin sees the same message regardless of channel.
 *
 * @param {object}   params
 * @param {object}   params.settings  — { businessName, adminBaseUrl }
 * @param {object}   params.enquiry   — { id, enquiryNumber, retailerNote }
 * @param {object}   params.retailer  — { name, businessName, phone, email }
 * @param {object[]} params.items     — EnquiryItem snapshots
 */
export function buildEnquiryWhatsappMessage({ settings, enquiry, retailer, items }) {
  const brand = settings?.businessName || "RP Gold";
  const totalQty = items.reduce((s, i) => s + (i.quantity || 0), 0);
  const visible = items.slice(0, MAX_LINES);
  const overflow = items.length - visible.length;

  const linkBase = settings?.adminBaseUrl?.replace(/\/+$/, "") || "";
  const adminLink = linkBase ? `${linkBase}/admin/enquiries?id=${enquiry.id}` : null;

  const lines = [
    `*New Bulk Enquiry — ${brand}*`,
    `Ref: ${enquiry.enquiryNumber}`,
    "",
    `*Retailer:* ${retailer.businessName || retailer.name}`,
    `Contact: ${retailer.name}`,
    `Phone: ${retailer.phone || "—"}`,
    retailer.email ? `Email: ${retailer.email}` : null,
    "",
    `*Items (${items.length} · total qty ${totalQty}):*`,
    ...visible.map((it, i) => itemLine(i + 1, it)),
    overflow > 0 ? `…and ${overflow} more` : null,
    enquiry.retailerNote ? `\n*Note:* ${enquiry.retailerNote}` : null,
    adminLink ? `\nView in admin: ${adminLink}` : null,
  ].filter(Boolean);

  return lines.join("\n");
}

/**
 * @param {object}   params
 * @param {object}   params.settings          — { whatsappAdminNumber, adminBaseUrl, businessName }
 * @param {object}   params.enquiry           — { id, enquiryNumber, retailerNote }
 * @param {object}   params.retailer          — { name, businessName, phone, email }
 * @param {object[]} params.items             — EnquiryItem snapshots
 * @returns {string|null} wa.me URL or null when no admin number is configured
 */
export function buildEnquiryWhatsappLink({ settings, enquiry, retailer, items }) {
  const number = settings?.whatsappAdminNumber;
  if (!number) return null;

  const body = buildEnquiryWhatsappMessage({ settings, enquiry, retailer, items });
  return `https://wa.me/${number}?text=${encodeURIComponent(body)}`;
}

/* -------------------------------------------------------------------------- */
/*  Admin → Retailer direction                                                */
/*  The admin contacts the retailer ABOUT their enquiry. The message goes to  */
/*  the retailer's own phone — the admin sends it from the business WhatsApp   */
/*  (manual deep link) or via the business gateway (sendWhatsappMessage).      */
/* -------------------------------------------------------------------------- */

const DEFAULT_COUNTRY_CODE = "91";

/**
 * Normalise a stored phone into a wa.me / gateway recipient: digits only, with
 * a country code. Retailer phones are stored as bare 10-digit Indian numbers,
 * so a 10-digit value gets the default 91 prefix. Returns null if unusable.
 */
export function toWaRecipient(phone, countryCode = DEFAULT_COUNTRY_CODE) {
  const digits = String(phone ?? "").replace(/\D/g, "");
  if (!digits) return null;
  if (digits.length === 10) return `${countryCode}${digits}`;
  if (digits.length >= 11 && digits.length <= 15) return digits;
  return null;
}

/**
 * Retailer-facing message body — addressed TO the retailer, referencing their
 * enquiry. Kept short; the admin can continue the conversation in WhatsApp.
 */
export function buildRetailerContactMessage({ settings, enquiry, retailer, items }) {
  const brand = settings?.businessName || "RP Gold";
  const greetName = retailer?.name || retailer?.businessName || "there";
  const totalQty = (items || []).reduce((s, i) => s + (i.quantity || 0), 0);

  const lines = [
    `Hello ${greetName},`,
    "",
    `This is *${brand}* regarding your enquiry *${enquiry.enquiryNumber}*` +
      ((items?.length)
        ? ` (${items.length} item${items.length === 1 ? "" : "s"}, total qty ${totalQty}).`
        : "."),
    "",
    enquiry.retailerNote ? `Your note: ${enquiry.retailerNote}` : null,
    "We'd like to take this forward — please let us know a good time to share pricing and details.",
  ].filter(Boolean);

  return lines.join("\n");
}

/**
 * wa.me deep link that opens a chat with the RETAILER, pre-filled with the
 * retailer-facing message. Returns null if the retailer has no usable phone.
 */
export function buildRetailerContactWhatsappLink({ settings, enquiry, retailer, items }) {
  const to = toWaRecipient(retailer?.phone);
  if (!to) return null;

  const body = buildRetailerContactMessage({ settings, enquiry, retailer, items });
  return `https://wa.me/${to}?text=${encodeURIComponent(body)}`;
}
