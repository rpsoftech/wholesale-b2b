// Image delivery helper for the RP Gold CDN (cdn.rpgold.in).
//
// Every image that comes from the CDN API (products, variants, categories,
// collections, CMS/home content, KYC & retailer documents, media gallery,
// avatars…) should be requested at the size it is actually displayed at — not
// the full-resolution original. This appends an ImageKit-style transform query
// sized to the element's rendered dimension:
//
//     https://cdn.rpgold.in/…/ring.jpg?tr=w-640,q-80,f-auto
//
//   w-<px>  → resize to the display width (pass the CSS width, 2× for retina)
//   q-80    → quality 80 (visually lossless for jewellery, big byte savings)
//   f-auto  → serve WebP/AVIF when the browser supports it
//
// The transform is only added to CDN-hosted URLs. Anything else (bundled
// assets, data:/blob: previews, Google avatars, other hosts) is returned
// untouched, and a URL that already carries a `tr=` transform is left as-is.

const CDN_HOST = "cdn.rpgold.in";

/**
 * Size a CDN image URL to the dimension it is shown at.
 *
 * @param {string|null|undefined} url    the raw CDN image URL
 * @param {number} [width]               display width in px (CSS px × DPR); omit for just format/quality
 * @param {object} [opts]
 * @param {number} [opts.quality=80]     1–100 quality
 * @param {number} [opts.height]         display height in px (only when a hard crop height is needed)
 * @returns {string|null|undefined}      transformed URL, or the input unchanged when it isn't a CDN image
 */
export function cdnImg(url, width, { quality = 80, height } = {}) {
  if (!url || typeof url !== "string") return url;

  // Skip inline previews and relative/bundled assets — nothing to transform.
  if (/^(data:|blob:)/i.test(url)) return url;

  // Only touch CDN-hosted images; leave every other host alone.
  let isCdn = false;
  try {
    const base = typeof window !== "undefined" ? window.location.origin : "https://cdn.rpgold.in";
    isCdn = new URL(url, base).hostname === CDN_HOST;
  } catch {
    isCdn = url.includes(CDN_HOST);
  }
  if (!isCdn) return url;

  // Respect a transform that's already there.
  if (/[?&]tr=/.test(url)) return url;

  const parts = [];
  if (Number.isFinite(width) && width > 0) parts.push(`w-${Math.round(width)}`);
  if (Number.isFinite(height) && height > 0) parts.push(`h-${Math.round(height)}`);
  parts.push(`q-${Math.round(quality)}`);
  parts.push("f-auto");

  return url + (url.includes("?") ? "&" : "?") + `tr=${parts.join(",")}`;
}

export default cdnImg;
