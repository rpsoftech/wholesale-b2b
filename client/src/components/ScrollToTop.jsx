import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Resets the window scroll to the top on every route (pathname) change so a
 * new page always opens from the top — never inheriting the previous page's
 * scroll position. If the URL carries a hash, the matching element is
 * scrolled into view instead.
 *
 * Note: only the pathname/hash are watched — query-string changes (catalogue
 * search & filters) intentionally keep the current scroll position.
 */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: "auto", block: "start" });
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname, hash]);

  return null;
}
