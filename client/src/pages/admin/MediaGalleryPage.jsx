import { useEffect, useRef, useState } from "react";
import { cdnImg } from "../../utils/cdnImage";
import {
  Upload,
  X,
  CheckCircle2,
  AlertCircle,
  RotateCw,
  Trash2,
  Copy,
  Tag,
  ImagePlus,
  Link2,
  Check,
  ChevronsUpDown,
  Loader2,
  Scale,
  Layers,
  Database,
  Package,
  Search,
} from "lucide-react";
import { toast } from "sonner";
import { useSearchParams } from "react-router-dom";
import PageHeader from "../../components/AdminLayout/PageHeader.jsx";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../../components/ui/command";
import api from "../../api/axios.js";
import socket from "../../api/socket.js";
import { uploadBatchToCdn } from "../../utils/cdn.js";

// webp excluded — the CDN does not serve webp files back. JPG/PNG only.
const ACCEPT = "image/jpeg,image/png";
const ALLOWED_MIME = ["image/jpeg", "image/png"];
const MAX_MB = 10;

let __id = 1;
const nextId = () => __id++;

const extOf = (name) => {
  const m = /\.([a-z0-9]+)$/i.exec(name || "");
  return m ? m[1].toLowerCase() : "jpg";
};

// "2.592" → "2.59 g"
const fmtG = (n) => (n == null ? null : `${Number(n).toFixed(2).replace(/\.?0+$/, "")} g`);

/** Detail line (weight shows separately as a chip) so look-alike names ("S P Set") can be told apart. */
function productMeta(p) {
  return [
    p.category,
    [p.purity, p.metalColor].filter(Boolean).join(" "),
    p.size && `Size ${p.size}`,
    p.variantCount > 1 && `${p.variantCount} variants`,
  ].filter(Boolean);
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function MediaGalleryPage() {
  // Deep link from Products / ERP Sync: /admin/media?sku=MS0105&name=Mangal+Sutra
  // pre-selects that SKU (even if it already has images).
  const [searchParams] = useSearchParams();
  const initialSku = (searchParams.get("sku") || "").trim().toUpperCase();
  const [sku, setSku] = useState(initialSku);
  const [product, setProduct] = useState(() =>
    initialSku
      ? {
          id: searchParams.get("id") || null,
          sku: initialSku,
          name: searchParams.get("name") || "",
        }
      : null
  ); // { id, sku, name }
  const [pickerKey, setPickerKey] = useState(0); // bump to refetch the list
  const [items, setItems] = useState([]); // { id, file, preview, status, progress, url, error }
  const [over, setOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0); // network send % (browser→backend)
  const [cdn, setCdn] = useState({ done: 0, total: 0 }); // backend→CDN phase
  const inputRef = useRef(null);

  // Two-phase progress: while bytes are still being sent show the network %;
  // once sent, show how many files the backend has pushed to the CDN.
  const sendingPhase = uploading && progress < 100;
  const overallPct = sendingPhase
    ? progress
    : cdn.total
    ? Math.round((cdn.done / cdn.total) * 100)
    : progress;

  const skuClean = sku.trim().toUpperCase();

  // A file dropped anywhere OUTSIDE the dropzone makes the browser navigate to
  // open it — looks like a full-page refresh. Swallow stray drops globally.
  useEffect(() => {
    const prevent = (e) => e.preventDefault();
    window.addEventListener("dragover", prevent);
    window.addEventListener("drop", prevent);
    return () => {
      window.removeEventListener("dragover", prevent);
      window.removeEventListener("drop", prevent);
    };
  }, []);

  const addFiles = (fileList) => {
    const incoming = Array.from(fileList || []);
    const accepted = [];
    for (const file of incoming) {
      if (!ALLOWED_MIME.includes(file.type)) {
        toast.error(`${file.name}: only JPG or PNG allowed`);
        continue;
      }
      if (file.size > MAX_MB * 1024 * 1024) {
        toast.error(`${file.name}: larger than ${MAX_MB} MB`);
        continue;
      }
      accepted.push({
        id: nextId(),
        file,
        preview: URL.createObjectURL(file),
        status: "queued", // queued | uploading | done | error
        progress: 0,
        url: "",
        error: "",
      });
    }
    if (accepted.length) setItems((prev) => [...prev, ...accepted]);
  };

  const onPick = (e) => {
    addFiles(e.target.files);
    e.target.value = ""; // allow re-picking the same file
  };

  const removeItem = (id) =>
    setItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target?.preview) URL.revokeObjectURL(target.preview);
      return prev.filter((i) => i.id !== id);
    });

  const clearAll = () => {
    items.forEach((i) => i.preview && URL.revokeObjectURL(i.preview));
    setItems([]);
  };

  // Upload a set of items in ONE backend request (which fans out to the CDN).
  // The overall byte progress is tracked via `progress`; results come back
  // per-file and are mapped back onto each item.
  const runUpload = async (targets) => {
    if (!skuClean) {
      toast.error("Select a product first");
      return;
    }
    if (!targets.length) return;

    // Stable filename per item, numbered by its position in the full list.
    const entries = targets.map((item) => ({
      id: item.id,
      file: item.file,
      filename: `${skuClean}-${
        items.findIndex((i) => i.id === item.id) + 1
      }.${extOf(item.file.name)}`,
    }));
    const ids = new Set(entries.map((e) => e.id));
    const idByIndex = entries.map((e) => e.id); // CDN event index → item id

    setItems((prev) =>
      prev.map((i) =>
        ids.has(i.id) ? { ...i, status: "uploading", error: "" } : i
      )
    );
    setUploading(true);
    setProgress(0);
    setCdn({ done: 0, total: entries.length });

    // Live per-file updates pushed from the backend as it forwards to the CDN.
    const onLive = (evt) => {
      const id = idByIndex[evt.index];
      if (!id) return;
      if (evt.status === "done") {
        setItems((prev) =>
          prev.map((i) =>
            i.id === id
              ? { ...i, status: "done", progress: 100, url: evt.url, error: "" }
              : i
          )
        );
        setCdn((c) => ({ ...c, done: c.done + 1 }));
      } else if (evt.status === "error") {
        setItems((prev) =>
          prev.map((i) =>
            i.id === id
              ? { ...i, status: "error", error: evt.error || "Upload failed" }
              : i
          )
        );
        setCdn((c) => ({ ...c, done: c.done + 1 }));
      }
    };
    socket.on("media:progress", onLive);

    try {
      const data = await uploadBatchToCdn(
        entries.map((e) => ({ file: e.file, filename: e.filename })),
        { sku: skuClean, socketId: socket.id, onProgress: setProgress }
      );
      const results = data.results || [];

      setItems((prev) =>
        prev.map((i) => {
          const pos = entries.findIndex((e) => e.id === i.id);
          if (pos < 0) return i;
          const r = results[pos];
          return r?.ok
            ? { ...i, status: "done", progress: 100, url: r.url, error: "" }
            : { ...i, status: "error", error: r?.error || "Upload failed" };
        })
      );

      const ok = results.filter((r) => r?.ok).length;
      const failed = results.length - ok;
      if (ok) {
        const saved = data.saved;
        if (saved?.linkedTo) {
          toast.success(
            `${ok} image${ok === 1 ? "" : "s"} uploaded & linked to ${saved.linkedTo} ${skuClean}`
          );
          // This product now has images — refresh the picker so it drops off.
          setPickerKey((k) => k + 1);
        } else {
          toast.success(`${ok} image${ok === 1 ? "" : "s"} uploaded`);
          toast.warning(`No product/variant found for SKU ${skuClean} — images not linked`);
        }
      }
      if (failed) toast.error(`${failed} image${failed === 1 ? "" : "s"} failed`);
    } catch (err) {
      setItems((prev) =>
        prev.map((i) =>
          ids.has(i.id)
            ? { ...i, status: "error", error: err?.message || "Upload failed" }
            : i
        )
      );
      toast.error(err?.message || "Upload failed");
    } finally {
      socket.off("media:progress", onLive);
      setUploading(false);
      setProgress(0);
      setCdn({ done: 0, total: 0 });
    }
  };

  const uploadAll = () =>
    runUpload(
      items.filter((i) => i.status === "queued" || i.status === "error")
    );

  const retryOne = (id) => {
    const item = items.find((i) => i.id === id);
    if (item) runUpload([item]);
  };

  const copy = (text) => {
    navigator.clipboard?.writeText(text);
    toast.success("Copied to clipboard");
  };

  const doneItems = items.filter((i) => i.status === "done");
  const copyAll = () => {
    if (!doneItems.length) return;
    copy(doneItems.map((i) => i.url).join("\n"));
  };

  const queuedCount = items.filter(
    (i) => i.status === "queued" || i.status === "error"
  ).length;

  return (
    <div className="pb-16">
      <PageHeader
        title="Media Upload"
        subtitle="Upload multiple product images for a SKU. Files are pushed to the CDN and you get back ready-to-use URLs."
        actions={
          doneItems.length > 0 ? (
            <button
              onClick={copyAll}
              className="admin-glass flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-ink/80 hover:bg-white"
            >
              <Copy className="h-4 w-4" /> Copy all URLs
            </button>
          ) : null
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-5">
        {/* Left — SKU + dropzone + queue */}
        <div className="space-y-5">
          {/* Step 1 — product */}
          <div className="admin-card rounded-xl p-5">
            <StepLabel n={1} icon={Tag}>Choose product</StepLabel>
            <p className="mb-3 -mt-1 text-xs text-muted-ink">
              Showing every product that doesn&rsquo;t have any image yet.
            </p>
            <ProductPicker
              refreshKey={pickerKey}
              product={product}
              onSelect={(p) => {
                setSku(p.sku);
                setProduct(p);
              }}
            />
            {product && <SelectedProduct product={product} />}
          </div>

          {/* Step 2 — images */}
          <div className="admin-card rounded-xl p-5">
            <StepLabel n={2} icon={ImagePlus}>Add images</StepLabel>
            <p className="mb-3 -mt-1 text-xs text-muted-ink">
              Files are renamed{" "}
              <span className="font-mono text-ink/80">{skuClean || "SKU"}-1.jpg</span>,{" "}
              <span className="font-mono text-ink/80">{skuClean || "SKU"}-2.jpg</span>… in the order
              below — the first image becomes the product&rsquo;s main photo.
            </p>
          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setOver(false);
              addFiles(e.dataTransfer.files);
            }}
            className={`rounded-xl border-2 border-dashed transition cursor-pointer ${
              over
                ? "border-gold bg-ivory/50"
                : "border-line bg-ivory hover:bg-ivory"
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPT}
              multiple
              onChange={onPick}
              className="hidden"
            />
            <div className="flex flex-col items-center justify-center gap-2 py-10 px-5 text-center">
              <div
                className={`flex h-14 w-14 items-center justify-center rounded-xl transition ${
                  over ? "bg-ink text-white" : "bg-champagne text-gold"
                }`}
              >
                <ImagePlus className="h-6 w-6" />
              </div>
              <div className="text-sm font-semibold text-ink">
                {over ? "Drop images to add" : "Drag images here or click to browse"}
              </div>
              <div className="text-[11px] text-muted-ink">
                JPG or PNG up to {MAX_MB} MB each · multiple files supported
              </div>
            </div>
          </div>
          </div>

          {/* Queue */}
          {items.length > 0 && (
            <div className="admin-card rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-ink/70">
                  Images · {items.length}
                </span>
                <button
                  onClick={clearAll}
                  disabled={uploading}
                  className="flex items-center gap-1 text-[11px] font-medium text-muted-ink hover:text-red-600 disabled:opacity-40"
                >
                  <Trash2 className="h-3 w-3" /> Clear all
                </button>
              </div>

              <div className="space-y-2">
                {items.map((item, i) => (
                  <FileRow
                    key={item.id}
                    item={item}
                    index={i}
                    sku={skuClean}
                    onRemove={() => removeItem(item.id)}
                    onRetry={() => retryOne(item.id)}
                    onCopy={() => copy(item.url)}
                    disabled={uploading}
                    batchProgress={overallPct}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right — summary / action */}
        <aside className="lg:sticky lg:top-2 h-fit space-y-4">
          <div className="admin-card rounded-xl p-5 space-y-4">
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-ink/70">
              Summary
            </div>
            <SummaryRow label="SKU" value={skuClean || "—"} mono />
            <SummaryRow label="Images queued" value={String(items.length)} />
            <SummaryRow
              label="Uploaded"
              value={`${doneItems.length} / ${items.length || 0}`}
            />

            <button
              onClick={uploadAll}
              disabled={uploading || !skuClean || queuedCount === 0}
              className="admin-cta flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Upload className="h-4 w-4" />
              {uploading
                ? sendingPhase
                  ? `Uploading… ${progress}%`
                  : `Saving to CDN ${cdn.done}/${cdn.total}`
                : queuedCount > 0
                ? `Upload ${queuedCount} image${queuedCount === 1 ? "" : "s"}`
                : items.length > 0
                ? "All uploaded"
                : "Upload images"}
            </button>

            {uploading && (
              <div className="h-1.5 w-full rounded-full bg-ivory overflow-hidden">
                <div
                  className="h-full bg-ink transition-all"
                  style={{ width: `${overallPct}%` }}
                />
              </div>
            )}

            {(!skuClean || items.length === 0) && !uploading && (
              <p className="text-center text-[11px] text-muted-ink">
                {!skuClean ? "Choose a product to start." : "Add images to upload."}
              </p>
            )}
          </div>

          {doneItems.length > 0 && (
            <div className="admin-card rounded-xl p-5">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-ink/70 mb-3">
                <Link2 className="h-3.5 w-3.5" /> CDN URLs
              </div>
              <div className="space-y-2">
                {doneItems.map((item) => (
                  <div
                    key={item.id}
                    className="admin-glass rounded-lg px-2.5 py-2 flex items-center gap-2"
                  >
                    <span className="flex-1 truncate text-[11px] font-mono text-muted-ink">
                      {item.url}
                    </span>
                    <button
                      onClick={() => copy(item.url)}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-muted-ink hover:bg-ivory"
                      title="Copy"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function ProductPicker({ product, onSelect, refreshKey }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch products without images; re-runs on search (debounced) and refreshKey.
  useEffect(() => {
    let active = true;
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.get("/admin/media/products-without-images", {
          params: { q: search || undefined, limit: 50 },
        });
        if (active) setProducts(res.data?.data || []);
      } catch (err) {
        if (active) {
          setProducts([]);
          toast.error(err?.message || "Could not load products");
        }
      } finally {
        if (active) setLoading(false);
      }
    }, search ? 250 : 0);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [search, refreshKey]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="admin-glass flex w-full items-center justify-between gap-2 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-gold/20"
        >
          {product ? (
            <span className="flex min-w-0 items-center gap-2">
              <span className="font-mono font-semibold text-ink">{product.sku}</span>
              <span className="truncate text-muted-ink">{product.name}</span>
            </span>
          ) : (
            <span className="flex items-center gap-2 text-muted-ink/70">
              <Search className="h-4 w-4" /> Search by SKU or product name…
            </span>
          )}
          <ChevronsUpDown className="h-4 w-4 shrink-0 text-muted-ink/70" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={6}
        className="w-[var(--radix-popover-trigger-width)] overflow-hidden rounded-xl border border-line bg-white p-0 shadow-[0_24px_48px_-24px_rgba(27,22,17,0.35)]"
      >
        <Command shouldFilter={false} className="bg-white">
          <CommandInput
            placeholder="Search SKU or name…"
            value={search}
            onValueChange={setSearch}
          />
          <div className="flex items-center justify-between border-b border-line bg-ivory px-3 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.14em] text-muted-ink/80">
            <span>{loading ? "Searching…" : `${products.length}${products.length === 50 ? "+" : ""} without images`}</span>
            <span className="hidden sm:inline">SKU · details</span>
          </div>
          <CommandList className="max-h-[360px]">
            {loading ? (
              <div className="flex items-center justify-center gap-2 py-6 text-xs text-muted-ink">
                <Loader2 className="h-4 w-4 animate-spin" /> Loading…
              </div>
            ) : (
              <>
                <CommandEmpty>No products need images.</CommandEmpty>
                <CommandGroup>
                  {products.map((p) => (
                    <CommandItem
                      key={p.id}
                      value={p.sku}
                      onSelect={() => {
                        onSelect(p);
                        setOpen(false);
                      }}
                      className="items-start gap-3 rounded-lg px-2.5 py-2.5 data-[selected=true]:bg-ivory"
                    >
                      <span
                        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          product?.id === p.id ? "bg-ink text-white" : "bg-champagne text-gold"
                        }`}
                      >
                        {product?.id === p.id ? <Check className="h-4 w-4" /> : <Package className="h-4 w-4" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="font-mono text-[13px] font-semibold text-ink">{p.sku}</span>
                          <span className="truncate text-[13px] text-ink/80">{p.name}</span>
                          {p.isErp && (
                            <span className="rounded border border-gold-pale px-1 text-[9px] font-semibold uppercase tracking-wide text-gold">
                              ERP
                            </span>
                          )}
                        </span>
                        <span className="mt-0.5 block truncate text-[11.5px] text-muted-ink">
                          {productMeta(p).join(" · ") || "No details yet"}
                        </span>
                      </span>
                      {p.grossWeight != null && (
                        <span className="shrink-0 rounded-md bg-ivory px-1.5 py-0.5 text-[11px] font-semibold text-ink/80">
                          {fmtG(p.grossWeight)}
                        </span>
                      )}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

function StepLabel({ n, icon: Icon, children }) {
  return (
    <div className="mb-2 flex items-center gap-2">
      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[10.5px] font-semibold text-white">
        {n}
      </span>
      <span className="text-[13px] font-semibold text-ink">{children}</span>
      {Icon && <Icon className="h-3.5 w-3.5 text-gold" />}
    </div>
  );
}

/** Detail card for the chosen product so the admin can confirm it's the right one. */
function SelectedProduct({ product }) {
  const facts = [
    product.category && { icon: Layers, label: "Category", value: product.category },
    product.grossWeight != null && { icon: Scale, label: "Weight", value: fmtG(product.grossWeight) },
    (product.purity || product.metalColor) && {
      icon: Tag,
      label: "Purity",
      value: [product.purity, product.metalColor].filter(Boolean).join(" · "),
    },
    product.variantCount != null && { icon: Package, label: "Variants", value: String(product.variantCount) },
  ].filter(Boolean);
  return (
    <div className="mt-3 rounded-xl border border-gold-pale bg-ivory p-3.5">
      <div className="flex items-center gap-2">
        <span className="font-mono text-sm font-semibold text-ink">{product.sku}</span>
        <span className="truncate text-sm text-ink/80">{product.name}</span>
        {product.isErp && (
          <span className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-md border border-gold-pale bg-white px-1.5 py-0.5 text-[10px] font-semibold text-gold">
            <Database className="h-3 w-3" /> ERP
          </span>
        )}
      </div>
      {facts.length > 0 && (
        <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {facts.map((f) => (
            <div key={f.label} className="rounded-lg bg-white px-2.5 py-2 ring-1 ring-line">
              <div className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-[0.12em] text-muted-ink/80">
                <f.icon className="h-3 w-3" /> {f.label}
              </div>
              <div className="mt-0.5 truncate text-[13px] font-semibold text-ink">{f.value}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SummaryRow({ label, value, mono }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-muted-ink">{label}</span>
      <span
        className={`text-sm font-semibold text-ink ${mono ? "font-mono" : ""}`}
      >
        {value}
      </span>
    </div>
  );
}

function FileRow({ item, index, sku, onRemove, onRetry, onCopy, disabled, batchProgress }) {
  const ext = extOf(item.file.name);
  const targetName = sku ? `${sku}-${index + 1}.${ext}` : item.file.name;
  const pct = item.status === "done" ? 100 : batchProgress || 0;
  return (
    <div className="admin-glass rounded-xl p-2.5 flex items-center gap-3">
      <div className="h-12 w-12 shrink-0 rounded-lg overflow-hidden bg-champagne/70 ring-1 ring-white">
        <img
          src={cdnImg(item.preview, 160)}
          alt=""
          className="h-full w-full object-cover"
        />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-mono font-semibold text-ink truncate">
            {targetName}
          </span>
          <StatusBadge status={item.status} />
        </div>

        {item.status === "uploading" ? (
          <div className="mt-1.5 flex items-center gap-2">
            <div className="flex-1 h-1 rounded-full bg-ivory overflow-hidden">
              <div
                className="h-full bg-ink transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="text-[10px] text-muted-ink font-mono shrink-0 w-9 text-right">
              {pct}%
            </span>
          </div>
        ) : item.status === "done" ? (
          <div className="mt-0.5 flex items-center gap-1.5">
            <span className="text-[11px] text-muted-ink/70 truncate flex-1">
              {item.url}
            </span>
            <button
              onClick={onCopy}
              className="text-[10px] font-medium text-gold hover:underline shrink-0"
            >
              Copy
            </button>
          </div>
        ) : (
          <div className="mt-0.5 text-[11px] text-muted-ink flex items-center gap-1.5">
            <span>{formatSize(item.file.size)}</span>
            {item.status === "error" && (
              <>
                <span className="text-muted-ink/45">·</span>
                <span className="text-red-600 truncate">
                  {item.error || "Failed"}
                </span>
              </>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-1 shrink-0">
        {item.status === "error" && (
          <button
            onClick={onRetry}
            disabled={disabled}
            title="Retry"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-gold hover:bg-ivory disabled:opacity-40"
          >
            <RotateCw className="h-3.5 w-3.5" />
          </button>
        )}
        {item.status !== "uploading" && (
          <button
            onClick={onRemove}
            disabled={disabled}
            title="Remove"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-ink hover:text-red-600 hover:bg-red-50 disabled:opacity-40"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  if (status === "done")
    return (
      <span className="flex items-center gap-1 text-[10px] font-medium text-emerald-600 shrink-0">
        <CheckCircle2 className="h-3 w-3" /> Done
      </span>
    );
  if (status === "error")
    return (
      <span className="flex items-center gap-1 text-[10px] font-medium text-red-600 shrink-0">
        <AlertCircle className="h-3 w-3" /> Error
      </span>
    );
  if (status === "uploading")
    return (
      <span className="text-[10px] font-medium text-gold shrink-0">
        Uploading
      </span>
    );
  return (
    <span className="text-[10px] font-medium text-muted-ink/70 shrink-0">
      Queued
    </span>
  );
}
