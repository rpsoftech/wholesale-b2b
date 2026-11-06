import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Loader2, ArrowRight, CornerDownLeft } from "lucide-react";
import { publicCatalogueApi } from "../../api/publicCatalogue";
import { cdnImg } from "../../utils/cdnImage";
import ProductPlaceholder from "../catalogue/ProductPlaceholder";

/**
 * Header search with live product suggestions.
 *  - Type ≥ 2 characters → debounced lookup against the public catalogue.
 *  - Suggestions show the piece, its SKU, purity and weight.
 *  - Click a suggestion → that product's page; press Enter / Search → the full
 *    results page (/catalogue?q=…). Arrow keys move through the list.
 * Used for both the desktop bar and the expandable mobile row.
 */
export default function NavSearch({ onNavigate, autoFocus = false }) {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1); // -1 = the "view all results" row
  const boxRef = useRef(null);
  const reqIdRef = useRef(0);

  const trimmed = q.trim();
  const canSuggest = trimmed.length >= 2;

  // Debounced suggestion lookup; ignore out-of-order responses.
  useEffect(() => {
    if (!canSuggest) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const id = ++reqIdRef.current;
    const t = setTimeout(() => {
      publicCatalogueApi
        .list({ q: trimmed, limit: 6, page: 1 })
        .then((d) => d?.data || [])
        .catch(() => [])
        .then((rows) => {
          if (reqIdRef.current !== id) return;
          setResults(rows);
          setLoading(false);
        });
    }, 250);
    return () => clearTimeout(t);
  }, [trimmed, canSuggest]);

  // Reset the highlight whenever the result set changes.
  useEffect(() => {
    setActive(-1);
  }, [results]);

  // Close the dropdown on an outside click.
  useEffect(() => {
    const onDoc = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const go = (path) => {
    setOpen(false);
    setQ("");
    setResults([]);
    onNavigate?.();
    navigate(path);
  };

  const submitAll = () => {
    go(trimmed ? `/catalogue?q=${encodeURIComponent(trimmed)}` : "/catalogue");
  };

  const choose = (p) => go(`/catalogue/${p.slug || p.sku}`);

  const onSubmit = (e) => {
    e.preventDefault();
    if (active >= 0 && results[active]) choose(results[active]);
    else submitAll();
  };

  const onKeyDown = (e) => {
    if (!open || !canSuggest) return;
    const max = results.length - 1;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i >= max ? -1 : i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i <= -1 ? max : i - 1));
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const showDropdown = open && canSuggest;

  return (
    <div ref={boxRef} className="relative w-full">
      <form onSubmit={onSubmit}>
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-ink/70" />
        <input
          autoFocus={autoFocus}
          type="text"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Search designs, category or SKU…"
          aria-label="Search the catalogue"
          autoComplete="off"
          className="w-full rounded-full bg-ivory py-2.5 pl-10 pr-20 text-sm text-ink/80 placeholder:text-muted-ink/70 ring-1 ring-line outline-none transition focus:bg-white focus:ring-2 focus:ring-gold/40"
        />
        <button
          type="submit"
          className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-ink px-4 py-1.5 text-[12px] font-medium text-white transition-colors hover:bg-gold"
        >
          Search
        </button>
      </form>

      {showDropdown && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl bg-white ring-1 ring-line shadow-[0_28px_60px_-24px_rgba(27,22,17,0.45)]">
          {/* Suggestions */}
          {results.length > 0 && (
            <ul className="max-h-[60vh] overflow-y-auto py-1.5">
              {results.map((p, i) => {
                const fv = p.firstVariant;
                const weight = Number(fv?.grossWeight);
                const meta = [
                  p.sku,
                  fv?.purityName,
                  Number.isFinite(weight) && weight > 0 ? `${weight.toFixed(2)} g` : null,
                ]
                  .filter(Boolean)
                  .join(" · ");
                return (
                  <li key={p.id || p.slug || p.sku}>
                    <button
                      type="button"
                      onMouseEnter={() => setActive(i)}
                      onClick={() => choose(p)}
                      className={`flex w-full items-center gap-3 px-3 py-2 text-left transition ${
                        active === i ? "bg-champagne/70" : "hover:bg-ivory"
                      }`}
                    >
                      <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-champagne ring-1 ring-line">
                        {p.image ? (
                          <img
                            src={cdnImg(p.image, 120)}
                            alt=""
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <ProductPlaceholder size="thumb" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium text-ink">
                          {p.name}
                        </span>
                        {meta && (
                          <span className="mt-0.5 block truncate text-[11.5px] text-muted-ink">
                            {meta}
                          </span>
                        )}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-ink/50" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {/* Empty state — no matches but a search is still possible */}
          {!loading && results.length === 0 && (
            <div className="px-4 py-5 text-center text-[12.5px] text-muted-ink">
              Nothing matched “{trimmed}”. Try a different word, or search anyway.
            </div>
          )}

          {/* Loading shimmer line */}
          {loading && (
            <div className="flex items-center gap-2 px-4 py-3 text-[12px] text-muted-ink">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Searching…
            </div>
          )}

          {/* View-all footer (the Enter default) */}
          <button
            type="button"
            onMouseEnter={() => setActive(-1)}
            onClick={submitAll}
            className={`flex w-full items-center justify-between gap-2 border-t border-line px-4 py-2.5 text-[12px] font-semibold text-ink transition ${
              active === -1 ? "bg-champagne/70" : "hover:bg-ivory"
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <Search className="h-3.5 w-3.5 text-gold" />
              View all results for “{trimmed}”
            </span>
            <CornerDownLeft className="h-3.5 w-3.5 text-muted-ink/60" />
          </button>
        </div>
      )}
    </div>
  );
}
