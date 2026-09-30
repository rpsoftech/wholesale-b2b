import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { pageContentApi } from "../api/pageContent";
import { mergeContent, normalizeSections } from "./homeContent";
import { CMS_MSG, isCmsPreview } from "./HomeContentContext";

/**
 * Generic CMS content for a storefront page (the home page keeps its own
 * provider in HomeContentContext). Live site: published content from
 * /public/pages/<slug>, deep-merged over `defaults`. Inside the CMS editor's
 * preview iframe (?cmsPreview=1): the editor's unsaved draft via postMessage.
 *
 *   <PageContentProvider slug="about" defaults={DEFAULT_ABOUT_CONTENT} meta={ABOUT_SECTION_META}>
 *     …usePageContent()…
 *   </PageContentProvider>
 */
const PageContentContext = createContext(null);

const cacheKey = (slug) => `rp-page-content:${slug}`;
const readCache = (slug) => {
  try {
    return JSON.parse(localStorage.getItem(cacheKey(slug)) || "null");
  } catch {
    return null;
  }
};
const writeCache = (slug, v) => {
  try {
    if (v) localStorage.setItem(cacheKey(slug), JSON.stringify(v));
    else localStorage.removeItem(cacheKey(slug));
  } catch {
    // storage unavailable — the page still works, it just re-fetches
  }
};

function buildPageContent(defaults, meta, raw) {
  const merged = mergeContent(JSON.parse(JSON.stringify(defaults)), raw);
  return { ...merged, sections: normalizeSections(merged.sections, meta) };
}

export function PageContentProvider({ slug, defaults, meta, children }) {
  const preview = isCmsPreview();
  const [raw, setRaw] = useState(() => (preview ? null : readCache(slug)));

  // Live site: load the published content once.
  useEffect(() => {
    if (preview) return;
    let active = true;
    pageContentApi
      .getPublished(slug)
      .then((d) => {
        const content = d?.content || null;
        writeCache(slug, content);
        if (active) setRaw(content);
      })
      .catch(() => {}); // defaults keep the page whole if the API is down
    return () => {
      active = false;
    };
  }, [preview, slug]);

  // CMS preview: draft straight from the editor window.
  useEffect(() => {
    if (!preview) return;
    const onMessage = (e) => {
      if (e.origin !== window.location.origin || e.source !== window.parent) return;
      const msg = e.data || {};
      if (msg.type === CMS_MSG.CONTENT) setRaw(msg.content || null);
      if (msg.type === CMS_MSG.SCROLL && msg.section) {
        document
          .querySelector(`[data-cms-section="${msg.section}"]`)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };
    // Keep the preview on this page — links would navigate the iframe away.
    const blockLinks = (e) => {
      if (e.target.closest?.("a[href]")) e.preventDefault();
    };
    window.addEventListener("message", onMessage);
    document.addEventListener("click", blockLinks, true);
    window.parent.postMessage({ type: CMS_MSG.READY }, window.location.origin);
    return () => {
      window.removeEventListener("message", onMessage);
      document.removeEventListener("click", blockLinks, true);
    };
  }, [preview]);

  const value = useMemo(() => buildPageContent(defaults, meta, raw), [defaults, meta, raw]);
  return <PageContentContext.Provider value={value}>{children}</PageContentContext.Provider>;
}

export function usePageContent() {
  const ctx = useContext(PageContentContext);
  if (!ctx) throw new Error("usePageContent must be used inside <PageContentProvider>");
  return ctx;
}
