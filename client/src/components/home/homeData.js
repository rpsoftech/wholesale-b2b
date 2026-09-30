import { useEffect, useState } from "react";
import { publicCatalogueApi } from "../../api/publicCatalogue";
import { useCatalogueFacets } from "../../lib/useCatalogueFacets";

const unsplash = (id, w = 900) =>
  `https://images.unsplash.com/${id}?w=${w}&q=75&auto=format&fit=crop`;

// Hand-checked photos that actually show each category. Used only until an
// admin uploads a category image (category.imageUrl wins when present).
export const CATEGORY_FALLBACK_IMAGE = {
  rings: unsplash("photo-1605100804763-247f67b3557e"),
  necklaces: unsplash("photo-1601121141461-9d6647bca1ed"),
  bangles: unsplash("photo-1611107683227-e9060eccd846"),
  chains: unsplash("photo-1602173574767-37ac01994b2a"),
  earrings: unsplash("photo-1535632066927-ab7c9ab60908"),
  pendants: unsplash("photo-1599643478518-a784e5dc4c8f"),
  "pendant-sets": unsplash("photo-1601121141461-9d6647bca1ed"), // necklace + earrings set
  mangalsutra: unsplash("photo-1611652022419-a9419f74343d"), // fine chain worn at the neckline
  bracelets: unsplash("photo-1611591437281-460bfbe1220a"), // gold link bracelet
  others: unsplash("photo-1611107683227-e9060eccd846"), // assorted gold pieces
};

export const HOME_IMAGES = {
  heroMain: unsplash("photo-1611652022419-a9419f74343d", 1200),
};

export const categoryImage = (cat) =>
  cat.imageUrl || CATEGORY_FALLBACK_IMAGE[cat.slug] || HOME_IMAGES.heroMain;

/** Live categories from the shared (cached) catalogue facets. Admin-managed,
 *  so nothing is hard-coded; the section simply hides if the API is down. */
export function useHomeCategories() {
  const { facets, loading } = useCatalogueFacets();
  return { loading: loading && !facets, categories: facets?.categories || [] };
}

/** Products for a home rail. `params` must be a stable object (module const). */
export function useHomeProducts(params) {
  const [state, setState] = useState({ loading: true, products: [], error: false });

  useEffect(() => {
    let active = true;
    publicCatalogueApi
      .list(params)
      .then((d) => active && setState({ loading: false, products: d?.data || [], error: false }))
      .catch(() => active && setState({ loading: false, products: [], error: true }));
    return () => {
      active = false;
    };
  }, [params]);

  return state;
}
