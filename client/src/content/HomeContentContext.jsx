import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { pageContentApi } from "../api/pageContent";
import { DEFAULT_HOME_CONTENT, mergeContent, normalizeSections } from "./homeContent";

const HomeContentContext = createContext(DEFAULT_HOME_CONTENT);
// Preview-only UI state driven by the editor (e.g. which hero slide to hold).
const CmsPreviewContext = createContext({ heroSlide: null });

// postMessage protocol shared with the admin CMS editor (/admin/home-cms).
export const CMS_MSG = {
  READY: "rp-cms:ready", // preview → editor: iframe mounted, send me content
  CONTENT: "rp-cms:content", // editor → preview: { content }
  SCROLL: "rp-cms:scroll", // editor → preview: { section }
};

/** True when the home page is rendered inside the CMS editor's preview iframe. */
export function isCmsPreview() {
  if (typeof window === "undefined" || window.parent === window) return false;
  return new URLSearchParams(window.location.search).has("cmsPreview");
}

// Last published content, so a repeat visit renders it immediately instead of
// flashing the defaults while the API call is in flight.
const CACHE_KEY = "rp-home-content";
const readCache = () => {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
  } catch {
    return null;
  }
};
const writeCache = (v) => {
  try {
    if (v) localStorage.setItem(CACHE_KEY, JSON.stringify(v));
    else localStorage.removeItem(CACHE_KEY);
  } catch {
    // storage unavailable — the page still works, it just re-fetches
  }
};

function build(raw) {
  const merged = mergeContent(DEFAULT_HOME_CONTENT, raw);
  return { ...merged, sections: normalizeSections(merged.sections) };
}

export function HomeContentProvider({ children }) {
  const preview = isCmsPreview();
  const [raw, setRaw] = useState(() => (preview ? null : readCache()));
  const [previewState, setPreviewState] = useState({ heroSlide: null });

  // Live site: load the published content once.
  useEffect(() => {
    if (preview) return;
    let active = true;
    pageContentApi
      .getPublished("home")
      .then((d) => {
        const content = d?.content || null;
        writeCache(content);
        if (active) setRaw(content);
      })
      .catch(() => {}); // defaults keep the page whole if the API is down
    return () => {
      active = false;
    };
  }, [preview]);

  // CMS preview: take draft content straight from the editor window.
  useEffect(() => {
    if (!preview) return;
    const onMessage = (e) => {
      if (e.origin !== window.location.origin || e.source !== window.parent) return;
      const msg = e.data || {};
      if (msg.type === CMS_MSG.CONTENT) setRaw(msg.content || null);
      if (msg.type === CMS_MSG.SCROLL && msg.section) {
        setPreviewState({ heroSlide: msg.section === "hero" && Number.isInteger(msg.slide) ? msg.slide : null });
        document
          .querySelector(`[data-cms-section="${msg.section}"]`)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };
    // Keep the preview on the home page — links would navigate the iframe away.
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

  const value = useMemo(() => build(raw), [raw]);
  return (
    <HomeContentContext.Provider value={value}>
      <CmsPreviewContext.Provider value={previewState}>{children}</CmsPreviewContext.Provider>
    </HomeContentContext.Provider>
  );
}

export const useCmsPreviewState = () => useContext(CmsPreviewContext);

export const useHomeContent = () => useContext(HomeContentContext);
