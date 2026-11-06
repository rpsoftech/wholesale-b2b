import DOMPurify from "dompurify";

/**
 * Allow-list for the rich-text CMS (policy pages etc.). Admin-authored HTML is
 * trusted-ish (it sits behind auth + a permission), but we still strip scripts,
 * event handlers, styles and anything outside this simple document vocabulary
 * so a bad paste can never inject anything into the storefront.
 */
const CONFIG = {
  ALLOWED_TAGS: [
    "p", "br", "strong", "b", "em", "i", "u", "s",
    "h2", "h3", "h4",
    "ul", "ol", "li",
    "a", "blockquote", "hr", "span",
  ],
  ALLOWED_ATTR: ["href", "target", "rel"],
  ALLOW_DATA_ATTR: false,
};

// Force every link to open safely in a new tab.
DOMPurify.addHook("afterSanitizeAttributes", (node) => {
  if (node.tagName === "A" && node.getAttribute("href")) {
    node.setAttribute("target", "_blank");
    node.setAttribute("rel", "noopener noreferrer");
  }
});

/** Clean an HTML string for safe rendering / storage. Returns "" for falsy. */
export function sanitizeHtml(html) {
  if (!html || typeof html !== "string") return "";
  return DOMPurify.sanitize(html, CONFIG);
}

/** True when the HTML has no visible text or elements (empty editor). */
export function isHtmlEmpty(html) {
  const clean = sanitizeHtml(html);
  if (!clean) return true;
  const el = document.createElement("div");
  el.innerHTML = clean;
  return !el.textContent.trim() && !el.querySelector("img, hr, li");
}
