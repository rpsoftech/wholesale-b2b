/**
 * Public product-share endpoint.
 *
 *   GET /p/:slug
 *
 * Returns minimal HTML with full Open Graph / Twitter Card meta tags so that
 * link previews on WhatsApp, iMessage, Slack, Twitter, etc. show the product
 * image inline. A meta-refresh sends real browsers on to the SPA detail page;
 * the crawler only ever reads the <head>.
 *
 * Mounted at the root (not under /api/v1) so the URL stays short + clean and
 * works as a real share link.
 */
import { Router } from "express";
import prisma from "../../config/prismaClient.js";
import { getSettingsRaw } from "../siteSettings/siteSettingsService.js";

const router = Router();

function escapeHtml(s) {
  if (s == null) return "";
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Decide the base URL to use for the front-end. Prefer the explicit setting,
// then fall back to the request's own origin (handles dev + reverse proxies).
function publicBaseFrom(req, settings) {
  if (settings?.publicBaseUrl) return settings.publicBaseUrl.replace(/\/+$/, "");
  const proto = req.get("x-forwarded-proto") || req.protocol;
  const host = req.get("x-forwarded-host") || req.get("host");
  return `${proto}://${host}`;
}

router.get("/:slug", async (req, res) => {
  const { slug } = req.params;
  try {
    const product = await prisma.product.findFirst({
      where: {
        AND: [
          { OR: [{ slug }, { sku: slug }] },
          // Manual products have erpActive = null; `not: false` would drop them.
          { OR: [{ erpActive: null }, { erpActive: true }] },
        ],
        isActive: true,
        // Private products still get a preview — share links for retailers
        // include trade-only items. The SPA still gates access.
      },
      select: {
        sku: true,
        slug: true,
        name: true,
        description: true,
        shortDescription: true,
        productType: true,
        images: {
          orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }],
          take: 1,
          select: { imageUrl: true, altText: true },
        },
        category: { select: { name: true } },
      },
    });

    const settings = await getSettingsRaw().catch(() => null);
    const base = publicBaseFrom(req, settings);
    const brand = settings?.businessName || "RP Gold";

    if (!product) {
      res.set("Cache-Control", "public, max-age=60");
      return res.status(404).send(buildHtml({
        title: `${brand} — Product not found`,
        description: "This design isn't available right now.",
        image: "",
        url: `${base}/catalogue`,
        redirect: `${base}/catalogue`,
        body: "Product not found — redirecting to catalogue…",
        brand,
      }));
    }

    const imgRaw = product.images?.[0]?.imageUrl || "";
    // OG requires absolute URLs; if the stored URL is already absolute we use
    // it as-is, otherwise we prefix the request origin.
    const image = imgRaw.startsWith("http") ? imgRaw : imgRaw ? `${base}${imgRaw.startsWith("/") ? "" : "/"}${imgRaw}` : "";

    const title = `${product.name} · ${brand}`;
    const desc =
      product.shortDescription ||
      product.description?.slice(0, 180) ||
      `${product.name} (${product.sku}) — ${product.category?.name || "Jewellery"} by ${brand}.`;

    const spaUrl = `${base}/catalogue/${product.slug || product.sku}`;

    // CDN-friendly cache (5 min) so the WhatsApp crawler can hit aggressively.
    res.set("Cache-Control", "public, max-age=300");
    return res.status(200).send(
      buildHtml({
        title,
        description: desc,
        image,
        url: spaUrl,
        redirect: spaUrl,
        body: `Opening ${product.name}…`,
        brand,
      })
    );
  } catch (err) {
    console.error("[productOg] failed:", err?.message);
    res.status(500).send("Server error");
  }
});

function buildHtml({ title, description, image, url, redirect, body, brand }) {
  const t = escapeHtml(title);
  const d = escapeHtml(description);
  const u = escapeHtml(url);
  const r = escapeHtml(redirect);
  const b = escapeHtml(brand);
  const imgTag = image
    ? `
    <meta property="og:image" content="${escapeHtml(image)}" />
    <meta property="og:image:width" content="900" />
    <meta property="og:image:height" content="900" />
    <meta name="twitter:image" content="${escapeHtml(image)}" />`
    : "";

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${t}</title>
    <meta name="description" content="${d}" />

    <meta property="og:type" content="product" />
    <meta property="og:site_name" content="${b}" />
    <meta property="og:title" content="${t}" />
    <meta property="og:description" content="${d}" />
    <meta property="og:url" content="${u}" />${imgTag}

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${t}" />
    <meta name="twitter:description" content="${d}" />

    <link rel="canonical" href="${u}" />
    <meta http-equiv="refresh" content="0;url=${r}" />
    <style>
      body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;background:#faf8f2;color:#1e293b;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;text-align:center;padding:24px}
      a{color:#b45309;font-weight:600;text-decoration:none}
    </style>
  </head>
  <body>
    <div>
      <p>${escapeHtml(body)}</p>
      <p><a href="${r}">Open ${b}</a></p>
    </div>
    <script>setTimeout(function(){location.replace(${JSON.stringify(redirect)});},0);</script>
  </body>
</html>`;
}

export default router;
