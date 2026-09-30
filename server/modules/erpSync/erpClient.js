import axios from "axios";

/**
 * Thin client for the RP Gold ERP catalogue API (jwelly.rpgold.in).
 *
 * Endpoints (no auth):
 *   GET /api/products/all?limit&offset  — products, each with embedded variants
 *   GET /api/products/sku/:sku          — single product
 *   GET /api/categories                 — ERP categories (= "collections")
 *   GET /api/purities                   — { id, name } e.g. { id: "7", name: "92M" }
 *   GET /api/stone-types | /api/metal-colors | /api/occasions — string lists
 *
 * Note: the list response's `total` is only the size of the returned page,
 * not the catalogue size — so paging stops on the first short page.
 */

export const ERP_BASE_URL = (process.env.ERP_BASE_URL || "https://jwelly.rpgold.in/v1").replace(/\/+$/, "");

const PAGE_SIZE = 500;
const MAX_PAGES = 200; // hard stop (100k products) in case the ERP ever ignores offset

const http = axios.create({
  baseURL: ERP_BASE_URL,
  timeout: 60_000,
  headers: { Accept: "application/json" },
});

async function get(path, params) {
  let lastErr;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const { data } = await http.get(path, { params });
      if (data?.success === false) {
        throw new Error(data?.message || `ERP returned success=false for ${path}`);
      }
      return data;
    } catch (err) {
      lastErr = err;
      // Retry network errors and 5xx only.
      const status = err.response?.status;
      if (status && status < 500) break;
      if (attempt < 3) await new Promise((r) => setTimeout(r, attempt * 1500));
    }
  }
  const status = lastErr?.response?.status;
  const msg = lastErr?.response?.data?.message || lastErr?.message || "ERP request failed";
  throw new Error(`ERP ${path} failed${status ? ` (${status})` : ""}: ${msg}`);
}

/** Every product in the ERP, following offset pagination to the end. */
export async function fetchAllProducts() {
  const all = [];
  const seen = new Set();
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const data = await get("/api/products/all", { limit: PAGE_SIZE, offset: page * PAGE_SIZE });
    const rows = Array.isArray(data?.data) ? data.data : [];
    for (const row of rows) {
      const key = String(row.product_id);
      if (seen.has(key)) continue; // guard against overlapping pages
      seen.add(key);
      all.push(row);
    }
    if (rows.length < PAGE_SIZE) return all;
  }
  throw new Error(`ERP pagination did not end after ${MAX_PAGES} pages`);
}

export async function fetchProductBySku(sku) {
  const data = await get(`/api/products/sku/${encodeURIComponent(sku)}`);
  return data?.data || null;
}

export async function fetchCategories() {
  const data = await get("/api/categories");
  return Array.isArray(data?.data) ? data.data : [];
}

export async function fetchPurities() {
  const data = await get("/api/purities");
  return Array.isArray(data?.data) ? data.data : [];
}

async function fetchStringList(path) {
  const data = await get(path);
  return (Array.isArray(data?.data) ? data.data : [])
    .map((s) => (typeof s === "string" ? s.trim() : ""))
    .filter(Boolean);
}

export const fetchStoneTypes = () => fetchStringList("/api/stone-types");
export const fetchMetalColors = () => fetchStringList("/api/metal-colors");
export const fetchOccasions = () => fetchStringList("/api/occasions");
