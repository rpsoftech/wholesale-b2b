import { useEffect, useState } from "react";
import { publicCatalogueApi } from "../api/publicCatalogue";

/**
 * Live catalogue facets (categories / collections / purities) shared by the
 * whole storefront — router, navbar, filters, home rail. One request per
 * session; a stale copy is revalidated in the background after FRESH_MS.
 *
 * Categories are admin-managed, so nothing here is hard-coded: the facets
 * endpoint only returns entries that currently have products.
 */

const FRESH_MS = 5 * 60 * 1000;

let cache = null; // { categories, collections, purities, total }
let cachedAt = 0;
let inflight = null;
const listeners = new Set();

function normalize(d) {
  const categories = Array.isArray(d?.categories) ? d.categories : [];
  return {
    categories,
    collections: Array.isArray(d?.collections) ? d.collections : [],
    purities: Array.isArray(d?.purities) ? d.purities : [],
    total: categories.reduce((sum, c) => sum + (Number(c.productCount) || 0), 0),
  };
}

export function loadCatalogueFacets({ force = false } = {}) {
  const fresh = cache && Date.now() - cachedAt < FRESH_MS;
  if (cache && fresh && !force) return Promise.resolve(cache);
  if (!inflight) {
    inflight = publicCatalogueApi
      .facets()
      .then((d) => {
        cache = normalize(d);
        cachedAt = Date.now();
        listeners.forEach((fn) => fn(cache));
        return cache;
      })
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}

/** Synchronous peek — null until the first successful load. */
export function peekCatalogueFacets() {
  return cache;
}

/**
 * @returns {{ facets: null | { categories, collections, purities, total },
 *             loading: boolean, error: boolean }}
 */
export function useCatalogueFacets() {
  const [state, setState] = useState(() => ({
    facets: cache,
    loading: !cache,
    error: false,
  }));

  useEffect(() => {
    let active = true;
    const onUpdate = (f) => active && setState({ facets: f, loading: false, error: false });
    listeners.add(onUpdate);
    loadCatalogueFacets()
      .then(onUpdate)
      .catch(() => {
        if (active) setState((s) => ({ facets: s.facets, loading: false, error: !s.facets }));
      });
    return () => {
      active = false;
      listeners.delete(onUpdate);
    };
  }, []);

  return state;
}

/** Category name for a slug, falling back to a title-cased slug. */
export function categoryNameFor(facets, slug) {
  if (!slug) return "";
  const hit = facets?.categories?.find((c) => c.slug === slug);
  if (hit) return hit.name;
  return slug
    .split("-")
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w))
    .join(" ");
}

/** Gross-weight presets used by the catalogue filter + navbar links. */
export const WEIGHT_PRESETS = [
  { key: "lt5", label: "Under 5 g", min: null, max: 5 },
  { key: "5-10", label: "5 – 10 g", min: 5, max: 10 },
  { key: "10-20", label: "10 – 20 g", min: 10, max: 20 },
  { key: "20plus", label: "20 g & above", min: 20, max: null },
];

/** Sorts the public API supports (weight sorts are not available). */
export const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest first" },
  { value: "name-asc", label: "Name · A to Z" },
  { value: "name-desc", label: "Name · Z to A" },
  { value: "sku-asc", label: "SKU · A to Z" },
];
export const DEFAULT_SORT = "featured";
