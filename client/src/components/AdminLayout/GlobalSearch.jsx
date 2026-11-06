import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cdnImg } from "../../utils/cdnImage";
import { useNavigate } from "react-router-dom";
import { Search, Command, Loader2, Store, Package, MessageSquareText, CornerDownLeft, ImageOff } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { adminRetailerApi } from "../../api/adminRetailer";
import { adminProductApi } from "../../api/adminProduct";
import { adminEnquiryApi } from "../../api/adminEnquiry";
import { ADMIN_NAV } from "./adminNav.js";

/**
 * Topbar search. Typing searches retailers (name / email / phone / GSTIN /
 * city), products (name / SKU) and enquiries (number / retailer) through the
 * existing list endpoints, plus jumps to admin pages. ⌘K / Ctrl+K focuses it;
 * ↑ ↓ Enter Esc drive the results.
 *
 * Opening a result deep-links into its page:
 *   retailer → /admin/retailers?review=<id>   (review dialog)
 *   product  → /admin/products  (state.adminSearch → filtered + edit dialog)
 *   enquiry  → /admin/enquiries?open=<id>     (detail dialog)
 */

const PER_GROUP = 5;
const DEBOUNCE_MS = 250;
const MIN_CHARS = 2;

const PAGES = ADMIN_NAV.flatMap((s) => s.items.map((i) => ({ ...i, section: s.section })));

const STATUS_TONE = {
  APPROVED: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  PENDING: "bg-amber-50 text-amber-700 ring-amber-200",
  RESUBMIT_REQUIRED: "bg-amber-50 text-amber-700 ring-amber-200",
  REJECTED: "bg-rose-50 text-rose-700 ring-rose-200",
  SUSPENDED: "bg-rose-50 text-rose-700 ring-rose-200",
};
const statusLabel = (s) => String(s || "").replace(/_/g, " ").toLowerCase();

function StatusPill({ status }) {
  if (!status) return null;
  return (
    <span
      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ring-1 ${
        STATUS_TONE[status] || "bg-ivory text-muted-ink ring-line"
      }`}
    >
      {statusLabel(status)}
    </span>
  );
}

function Row({ i, on, onHover, onChoose, children }) {
  return (
    <li role="option" aria-selected={on} id={`gs-${i}`} data-idx={i}>
      <button
        type="button"
        onMouseEnter={() => onHover(i)}
        onMouseDown={(e) => e.preventDefault()}
        onClick={onChoose}
        className={`flex w-full min-w-0 items-center gap-3 rounded-lg px-2.5 py-2 text-left transition ${
          on ? "bg-gold-pale/60" : "hover:bg-ivory"
        }`}
      >
        {children}
        <CornerDownLeft className={`h-3.5 w-3.5 shrink-0 text-gold ${on ? "opacity-100" : "opacity-0"}`} />
      </button>
    </li>
  );
}

function Group({ title, children }) {
  return (
    <div className="px-2 pb-1 pt-2">
      <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-ink/70">{title}</div>
      <ul className="space-y-0.5">{children}</ul>
    </div>
  );
}

export default function GlobalSearch() {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const inputRef = useRef(null);
  const boxRef = useRef(null);
  const listRef = useRef(null);
  const reqId = useRef(0);

  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [results, setResults] = useState({ retailers: [], products: [], enquiries: [] });
  const [active, setActive] = useState(0);

  const term = q.trim();
  const canRetailers = hasPermission("RETAILER_VIEW");
  const canProducts = hasPermission("CATALOGUE_VIEW");
  const canEnquiries = hasPermission("ENQUIRY_VIEW");

  // ⌘K / Ctrl+K focuses the box from anywhere in the console.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Close on outside click.
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (!boxRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  // Debounced fetch; stale responses are dropped by request id.
  useEffect(() => {
    if (term.length < MIN_CHARS) {
      reqId.current += 1;
      setResults({ retailers: [], products: [], enquiries: [] });
      setLoading(false);
      setFailed(false);
      return;
    }
    const id = ++reqId.current;
    setLoading(true);
    const t = setTimeout(async () => {
      const none = Promise.resolve(null);
      const [r, p, e] = await Promise.allSettled([
        canRetailers ? adminRetailerApi.list({ search: term, limit: PER_GROUP }) : none,
        canProducts ? adminProductApi.list({ q: term, limit: PER_GROUP }) : none,
        canEnquiries ? adminEnquiryApi.list({ q: term, limit: PER_GROUP }) : none,
      ]);
      if (id !== reqId.current) return;
      const rows = (s, pick) => (s.status === "fulfilled" && s.value ? pick(s.value) || [] : []);
      setResults({
        retailers: rows(r, (v) => v.data?.data),
        products: rows(p, (v) => v.data),
        enquiries: rows(e, (v) => v.data),
      });
      setFailed([r, p, e].every((s) => s.status === "rejected"));
      setLoading(false);
      setActive(0);
    }, DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [term, canRetailers, canProducts, canEnquiries]);

  // Flat, ordered list of selectable items — drives keyboard navigation.
  const items = useMemo(() => {
    const lc = term.toLowerCase();
    const pages = term
      ? PAGES.filter((pg) => pg.label.toLowerCase().includes(lc) || pg.section.toLowerCase().includes(lc)).slice(0, 4)
      : PAGES.slice(0, 6);
    return [
      ...pages.map((pg) => ({ kind: "page", key: `page:${pg.to}`, data: pg })),
      ...results.retailers.map((d) => ({ kind: "retailer", key: `r:${d.id}`, data: d })),
      ...results.products.map((d) => ({ kind: "product", key: `p:${d.id}`, data: d })),
      ...results.enquiries.map((d) => ({ kind: "enquiry", key: `e:${d.id}`, data: d })),
    ];
  }, [term, results]);

  useEffect(() => {
    if (active >= items.length) setActive(Math.max(0, items.length - 1));
  }, [items.length, active]);

  // Keep the highlighted row in view.
  useEffect(() => {
    listRef.current?.querySelector(`[data-idx="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const choose = useCallback(
    (item) => {
      if (!item) return;
      const d = item.data;
      if (item.kind === "page") navigate(d.to);
      else if (item.kind === "retailer") navigate(`/admin/retailers?review=${d.id}`);
      else if (item.kind === "enquiry") navigate(`/admin/enquiries?open=${d.id}`);
      else if (item.kind === "product")
        navigate("/admin/products", { state: { adminSearch: { q: d.sku || d.name, product: d } } });
      setOpen(false);
      setQ("");
      inputRef.current?.blur();
    },
    [navigate]
  );

  const onKeyDown = (e) => {
    if (e.key === "Escape") {
      if (q) setQ("");
      else {
        setOpen(false);
        inputRef.current?.blur();
      }
      return;
    }
    if (!items.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((a) => (a + 1) % items.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a - 1 + items.length) % items.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(items[active]);
    }
  };

  const searching = term.length >= MIN_CHARS;
  const recordCount = results.retailers.length + results.products.length + results.enquiries.length;

  const byKind = (k) => items.filter((it) => it.kind === k);
  const rowProps = (it) => {
    const i = items.indexOf(it);
    return { i, on: i === active, onHover: setActive, onChoose: () => choose(it) };
  };

  return (
    <div ref={boxRef} className="relative flex-1 min-w-0">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-ink/70" />
      <input
        ref={inputRef}
        type="text"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder="Search retailers, SKUs, enquiries…"
        role="combobox"
        aria-expanded={open}
        aria-controls="admin-global-search"
        aria-activedescendant={open && items.length ? `gs-${active}` : undefined}
        aria-autocomplete="list"
        autoComplete="off"
        spellCheck={false}
        className="admin-glass w-full rounded-xl h-10 pl-10 pr-12 text-sm text-ink/80 placeholder:text-muted-ink/70 outline-none focus:ring-2 focus:ring-gold/20 transition"
      />
      <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 hidden md:inline-flex items-center gap-0.5 rounded-md bg-ivory px-1.5 py-0.5 text-[10px] font-semibold text-muted-ink ring-1 ring-line">
        {loading ? <Loader2 className="h-2.5 w-2.5 animate-spin" /> : <Command className="h-2.5 w-2.5" />}
        {!loading && "K"}
      </span>

      {open && (
        <div
          id="admin-global-search"
          role="listbox"
          className="admin-card absolute left-0 right-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-xl border border-line shadow-xl sm:min-w-[380px]"
        >
          <div ref={listRef} className="max-h-[min(70vh,480px)] overflow-y-auto overscroll-contain pb-2">
            {byKind("page").length > 0 && (
              <Group title={term ? "Pages" : "Jump to"}>
                {byKind("page").map((it) => {
                  const Icon = it.data.icon;
                  return (
                    <Row key={it.key} {...rowProps(it)}>
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-ivory ring-1 ring-line">
                        <Icon className="h-3.5 w-3.5 text-gold" />
                      </span>
                      <span className="min-w-0 flex-1 truncate text-[13px] text-ink/85">{it.data.label}</span>
                      <span className="shrink-0 text-[10.5px] text-muted-ink">{it.data.section}</span>
                    </Row>
                  );
                })}
              </Group>
            )}

            {byKind("retailer").length > 0 && (
              <Group title="Retailers">
                {byKind("retailer").map((it) => {
                  const d = it.data;
                  return (
                    <Row key={it.key} {...rowProps(it)}>
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-ivory ring-1 ring-line">
                        <Store className="h-3.5 w-3.5 text-gold" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium text-ink/90">{d.businessName || d.name}</span>
                        <span className="block truncate text-[11px] text-muted-ink">
                          {[d.name !== d.businessName && d.name, d.phone, d.city].filter(Boolean).join(" · ")}
                        </span>
                      </span>
                      <StatusPill status={d.status} />
                    </Row>
                  );
                })}
              </Group>
            )}

            {byKind("product").length > 0 && (
              <Group title="Products">
                {byKind("product").map((it) => {
                  const d = it.data;
                  return (
                    <Row key={it.key} {...rowProps(it)}>
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-ivory ring-1 ring-line">
                        {d.image ? (
                          <img src={cdnImg(d.image, 120)} alt="" className="h-full w-full object-cover" loading="lazy" />
                        ) : (
                          <ImageOff className="h-3.5 w-3.5 text-muted-ink/60" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium text-ink/90">{d.name}</span>
                        <span className="block truncate text-[11px] text-muted-ink">
                          {[d.sku, d.category?.name].filter(Boolean).join(" · ")}
                        </span>
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ${
                          d.isActive ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-ivory text-muted-ink ring-line"
                        }`}
                      >
                        {d.isActive ? "Published" : "Unpublished"}
                      </span>
                    </Row>
                  );
                })}
              </Group>
            )}

            {byKind("enquiry").length > 0 && (
              <Group title="Enquiries">
                {byKind("enquiry").map((it) => {
                  const d = it.data;
                  return (
                    <Row key={it.key} {...rowProps(it)}>
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-ivory ring-1 ring-line">
                        <MessageSquareText className="h-3.5 w-3.5 text-gold" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium text-ink/90">{d.enquiryNumber}</span>
                        <span className="block truncate text-[11px] text-muted-ink">
                          {[d.retailer?.businessName || d.retailer?.name, `${d.itemCount} item${d.itemCount === 1 ? "" : "s"}`]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      </span>
                      <StatusPill status={d.status} />
                    </Row>
                  );
                })}
              </Group>
            )}

            {searching && !loading && failed && (
              <p className="px-4 py-6 text-center text-[12.5px] text-rose-600">Search failed — check your connection and try again.</p>
            )}
            {searching && !loading && !failed && recordCount === 0 && (
              <p className="px-4 py-6 text-center text-[12.5px] text-muted-ink">
                No retailers, products or enquiries match “{term}”.
              </p>
            )}
            {searching && loading && recordCount === 0 && (
              <p className="flex items-center justify-center gap-2 px-4 py-6 text-[12.5px] text-muted-ink">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-gold" /> Searching…
              </p>
            )}
            {!searching && (
              <p className="px-4 pt-1 text-[11.5px] text-muted-ink">
                Type {MIN_CHARS}+ characters to search retailers, product SKUs and enquiry numbers.
              </p>
            )}
          </div>
          <div className="hidden items-center gap-3 border-t border-line bg-ivory/60 px-4 py-2 text-[10.5px] text-muted-ink sm:flex">
            <span>↑ ↓ to move</span>
            <span>Enter to open</span>
            <span>Esc to close</span>
          </div>
        </div>
      )}
    </div>
  );
}
