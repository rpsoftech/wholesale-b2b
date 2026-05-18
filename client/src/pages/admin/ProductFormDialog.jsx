import { useState } from "react";
import {
  Upload,
  Image as ImageIcon,
  Plus,
  Trash2,
  Star,
  Replace,
  GripVertical,
  Check,
  Package,
  X,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "../../components/ui/dialog";
import { FILTER_DATA } from "./ProductsFilters.jsx";

const SAMPLE_TONES = [
  "from-amber-200 to-rose-200",
  "from-rose-200 to-pink-200",
  "from-sky-200 to-blue-200",
  "from-amber-200 to-yellow-200",
  "from-slate-200 to-slate-100",
  "from-purple-200 to-pink-200",
];

const MAX_GALLERY = 6;

export default function ProductFormDialog({ open, onClose, onSave }) {
  // Form state
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("Gold");
  const [category, setCategory] = useState("");
  const [collections, setCollections] = useState([]);
  const [purities, setPurities] = useState([]);
  const [colors, setColors] = useState([]);
  const [stones, setStones] = useState([]);
  const [grossWt, setGrossWt] = useState("");
  const [netWt, setNetWt] = useState("");
  const [stockMode, setStockMode] = useState("ready"); // ready | mto
  const [stockQty, setStockQty] = useState("");
  const [mtoDays, setMtoDays] = useState("");
  const [status, setStatus] = useState("Draft");
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");

  // Images
  const [thumb, setThumb] = useState(null); // { tone }
  const [gallery, setGallery] = useState([]); // [{ id, tone }]

  const toggle = (arr, setter, item) =>
    setter(arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item]);

  const fakeUpload = (toneIndex = 0) => ({
    id: crypto.randomUUID(),
    tone: SAMPLE_TONES[toneIndex % SAMPLE_TONES.length],
  });

  const addToGallery = () => {
    if (gallery.length >= MAX_GALLERY) return;
    setGallery([...gallery, fakeUpload(gallery.length)]);
  };

  const removeFromGallery = (id) =>
    setGallery(gallery.filter((g) => g.id !== id));

  const promoteToThumb = (img) => {
    const old = thumb;
    setThumb(img);
    setGallery(gallery.filter((g) => g.id !== img.id).concat(old ? [old] : []));
  };

  const addTag = () => {
    const t = tagInput.trim();
    if (!t || tags.includes(t)) return;
    setTags([...tags, t]);
    setTagInput("");
  };

  const handleSubmit = (e, asDraft) => {
    e.preventDefault();
    onSave?.({
      name,
      sku,
      description,
      type,
      category,
      collections,
      purities,
      colors,
      stones,
      grossWt,
      netWt,
      stockMode,
      stockQty,
      mtoDays,
      status: asDraft ? "Draft" : "Live",
      tags,
      thumb,
      gallery,
    });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="admin-card !bg-transparent !rounded-2xl border-0 !p-0 !max-w-5xl sm:!max-w-5xl !w-[calc(100vw-2rem)] max-h-[92vh] overflow-hidden poppins">
        <form className="flex h-full max-h-[92vh] flex-col">
          {/* Header */}
          <div className="flex items-center justify-between px-5 sm:px-6 py-5 border-b border-white/60">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                <Package className="h-5 w-5" />
              </div>
              <div>
                <DialogTitle className="!text-base !font-semibold !text-slate-800 !leading-tight">
                  New Product
                </DialogTitle>
                <DialogDescription className="!text-xs !text-slate-500 !font-normal mt-0.5">
                  Add product details, thumbnail, and additional gallery images.
                </DialogDescription>
              </div>
            </div>
            <span
              className={`hidden sm:inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-medium ${
                status === "Live"
                  ? "border-emerald-400 text-emerald-600 bg-white"
                  : "border-amber-400 text-amber-600 bg-white"
              }`}
            >
              {status}
            </span>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto no-scrollbar">
            <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr]">
              {/* Left: Images */}
              <div className="p-5 sm:p-6 border-b lg:border-b-0 lg:border-r border-white/60 space-y-5">
                <ThumbnailUploader
                  thumb={thumb}
                  onUpload={() => setThumb(fakeUpload(0))}
                  onRemove={() => setThumb(null)}
                  onReplace={() => setThumb(fakeUpload(Math.random() * 6 | 0))}
                />

                <GalleryUploader
                  items={gallery}
                  onAdd={addToGallery}
                  onRemove={removeFromGallery}
                  onPromote={promoteToThumb}
                  hasThumb={!!thumb}
                />

                {/* Tip */}
                <div className="rounded-xl bg-blue-50/60 ring-1 ring-blue-100 px-3 py-2.5 text-[11px] text-slate-600 flex items-start gap-2">
                  <ImageIcon className="h-3.5 w-3.5 shrink-0 mt-0.5 text-blue-500" />
                  <span>
                    Use square crops for thumbnails (1200×1200). Gallery accepts
                    up to {MAX_GALLERY} images.
                  </span>
                </div>
              </div>

              {/* Right: Form */}
              <div className="p-5 sm:p-6 space-y-6">
                {/* Identity */}
                <Section title="Identity">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Product name" required>
                      <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Solitaire Halo Ring"
                        className="admin-glass w-full rounded-xl px-3.5 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-100"
                      />
                    </Field>
                    <Field label="SKU" required>
                      <input
                        value={sku}
                        onChange={(e) => setSku(e.target.value.toUpperCase())}
                        placeholder="KS-RNG-001"
                        className="admin-glass w-full rounded-xl px-3.5 py-2.5 text-sm font-mono text-slate-700 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-100"
                      />
                    </Field>
                  </div>

                  <Field label="Description">
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={2}
                      placeholder="Short marketing description shown on retailer PLP…"
                      className="admin-glass w-full rounded-xl px-3.5 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-100 resize-none"
                    />
                  </Field>
                </Section>

                {/* Taxonomy */}
                <Section title="Taxonomy">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Metal type" required>
                      <div className="flex gap-1.5">
                        {FILTER_DATA.types.map((t) => (
                          <button
                            type="button"
                            key={t.key}
                            onClick={() =>
                              setType(t.label.split(" ")[0])
                            }
                            className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition ${
                              type === t.label.split(" ")[0]
                                ? "admin-active text-slate-800"
                                : "admin-glass text-slate-600 hover:bg-white/80"
                            }`}
                          >
                            <span
                              className={`h-2.5 w-2.5 rounded-full ${t.swatch} ring-1 ring-white`}
                            />
                            {t.label}
                          </button>
                        ))}
                      </div>
                    </Field>

                    <Field label="Category" required>
                      <SelectGlass
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        placeholder="Select category"
                        options={FILTER_DATA.categories}
                      />
                    </Field>
                  </div>

                  <Field label="Collections">
                    <div className="flex flex-wrap gap-1.5">
                      {FILTER_DATA.collections.map((c) => (
                        <ChipToggle
                          key={c.key}
                          label={c.label}
                          active={collections.includes(c.key)}
                          onClick={() => toggle(collections, setCollections, c.key)}
                        />
                      ))}
                    </div>
                  </Field>
                </Section>

                {/* Variants */}
                <Section title="Variants">
                  <Field label="Purity options">
                    <div className="flex flex-wrap gap-1.5">
                      {FILTER_DATA.purities.map((p) => (
                        <ChipToggle
                          key={p.key}
                          label={p.label}
                          active={purities.includes(p.key)}
                          onClick={() => toggle(purities, setPurities, p.key)}
                        />
                      ))}
                    </div>
                  </Field>

                  <Field label="Metal colors">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {FILTER_DATA.colors.map((c) => (
                        <button
                          type="button"
                          key={c.key}
                          onClick={() => toggle(colors, setColors, c.key)}
                          className={`flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs transition ${
                            colors.includes(c.key)
                              ? "admin-active text-slate-800 font-medium"
                              : "admin-glass text-slate-600 hover:bg-white/80"
                          }`}
                        >
                          <span
                            className={`h-4 w-4 shrink-0 rounded-md ring-1 ring-white ${c.swatch}`}
                          />
                          <span className="truncate">{c.label}</span>
                          {colors.includes(c.key) && (
                            <Check className="h-3 w-3 ml-auto text-blue-600" strokeWidth={3} />
                          )}
                        </button>
                      ))}
                    </div>
                  </Field>

                  <Field label="Stone types (optional)">
                    <div className="flex flex-wrap gap-1.5">
                      {FILTER_DATA.stones.map((s) => (
                        <ChipToggle
                          key={s.key}
                          label={s.label}
                          active={stones.includes(s.key)}
                          onClick={() => toggle(stones, setStones, s.key)}
                        />
                      ))}
                    </div>
                  </Field>
                </Section>

                {/* Weights */}
                <Section title="Specifications">
                  <div className="grid grid-cols-2 gap-4">
                    <Field label="Gross weight (g)" required>
                      <NumberInput
                        value={grossWt}
                        onChange={setGrossWt}
                        placeholder="4.82"
                        suffix="g"
                      />
                    </Field>
                    <Field label="Net weight (g)" required>
                      <NumberInput
                        value={netWt}
                        onChange={setNetWt}
                        placeholder="4.10"
                        suffix="g"
                      />
                    </Field>
                  </div>
                </Section>

                {/* Stock */}
                <Section title="Stock">
                  <div className="admin-glass rounded-xl p-1 flex w-fit">
                    <button
                      type="button"
                      onClick={() => setStockMode("ready")}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                        stockMode === "ready"
                          ? "admin-active text-slate-800"
                          : "text-slate-600"
                      }`}
                    >
                      Ready stock
                    </button>
                    <button
                      type="button"
                      onClick={() => setStockMode("mto")}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                        stockMode === "mto"
                          ? "admin-active text-slate-800"
                          : "text-slate-600"
                      }`}
                    >
                      Make to Order
                    </button>
                  </div>

                  {stockMode === "ready" ? (
                    <Field label="Quantity available">
                      <NumberInput
                        value={stockQty}
                        onChange={setStockQty}
                        placeholder="12"
                        suffix="pcs"
                      />
                    </Field>
                  ) : (
                    <Field label="Production lead time">
                      <NumberInput
                        value={mtoDays}
                        onChange={setMtoDays}
                        placeholder="14"
                        suffix="days"
                      />
                    </Field>
                  )}
                </Section>

                {/* Tags */}
                <Section title="Tags">
                  <div className="flex flex-wrap gap-1.5">
                    {tags.map((t) => (
                      <span
                        key={t}
                        className="inline-flex items-center gap-1.5 rounded-md bg-white/60 px-2 py-0.5 text-[11px] text-slate-700 ring-1 ring-white"
                      >
                        {t}
                        <button
                          type="button"
                          onClick={() =>
                            setTags(tags.filter((x) => x !== t))
                          }
                          className="text-slate-400 hover:text-red-500"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                    <div className="flex items-center gap-1">
                      <input
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addTag();
                          }
                        }}
                        placeholder="Add tag…"
                        className="admin-glass rounded-md px-2 py-1 text-[11px] text-slate-700 placeholder:text-slate-400 outline-none w-28 focus:ring-2 focus:ring-blue-100"
                      />
                      <button
                        type="button"
                        onClick={addTag}
                        className="flex h-6 w-6 items-center justify-center rounded-md text-slate-500 hover:bg-white/60"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </Section>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-5 sm:px-6 py-4 border-t border-white/60">
            <span className="text-[11px] text-slate-500">
              {thumb || gallery.length > 0
                ? `${(thumb ? 1 : 0) + gallery.length} image${gallery.length === 0 && !thumb ? "" : "s"} attached`
                : "No images yet"}
            </span>
            <div className="flex items-center gap-2 sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                className="admin-glass rounded-xl px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-white/80"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={(e) => handleSubmit(e, true)}
                className="admin-glass rounded-xl px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-white/80"
              >
                Save Draft
              </button>
              <button
                type="submit"
                onClick={(e) => handleSubmit(e, false)}
                className="rounded-xl bg-blue-500 hover:bg-blue-600 px-4 py-2.5 text-sm font-medium text-white"
              >
                Publish
              </button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ThumbnailUploader({ thumb, onUpload, onRemove, onReplace }) {
  const [over, setOver] = useState(false);
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
          Primary thumbnail
        </label>
        <span className="text-[10px] text-slate-400 flex items-center gap-1">
          <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
          Shown first on PLP
        </span>
      </div>

      {thumb ? (
        <div className="relative aspect-square rounded-2xl overflow-hidden group ring-1 ring-white/60">
          <div className={`h-full w-full bg-gradient-to-br ${thumb.tone} flex items-center justify-center`}>
            <ImageIcon className="h-12 w-12 text-white/70" />
          </div>
          <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={onReplace}
              className="flex items-center gap-1.5 rounded-xl bg-white/90 backdrop-blur px-3 py-2 text-xs font-medium text-slate-700 hover:bg-white"
            >
              <Replace className="h-3.5 w-3.5" /> Replace
            </button>
            <button
              type="button"
              onClick={onRemove}
              className="flex items-center gap-1.5 rounded-xl bg-red-500 hover:bg-red-600 px-3 py-2 text-xs font-medium text-white"
            >
              <Trash2 className="h-3.5 w-3.5" /> Remove
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={onUpload}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            onUpload();
          }}
          className={`aspect-square w-full rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-2 transition cursor-pointer ${
            over
              ? "border-blue-500 bg-blue-50/60"
              : "border-white/80 bg-white/30 hover:bg-white/50"
          }`}
        >
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl transition ${
              over ? "bg-blue-500 text-white" : "bg-blue-100 text-blue-600"
            }`}
          >
            <Upload className="h-5 w-5" />
          </div>
          <div className="text-sm font-semibold text-slate-800">
            Drop thumbnail
          </div>
          <div className="text-[11px] text-slate-500 text-center px-4">
            JPG / PNG / WEBP · 1200×1200 recommended
          </div>
        </button>
      )}
    </div>
  );
}

function GalleryUploader({ items, onAdd, onRemove, onPromote, hasThumb }) {
  const empty = MAX_GALLERY - items.length;
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
          Gallery
        </label>
        <span className="text-[10px] text-slate-400">
          {items.length} / {MAX_GALLERY}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {items.map((g) => (
          <div
            key={g.id}
            className="relative aspect-square rounded-xl overflow-hidden group ring-1 ring-white/60"
          >
            <div
              className={`h-full w-full bg-gradient-to-br ${g.tone} flex items-center justify-center`}
            >
              <ImageIcon className="h-6 w-6 text-white/70" />
            </div>

            {/* Drag handle */}
            <div className="absolute left-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-md bg-white/80 backdrop-blur text-slate-500 opacity-0 group-hover:opacity-100 transition cursor-grab">
              <GripVertical className="h-3 w-3" />
            </div>

            {/* Hover actions */}
            <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-1">
              {hasThumb && (
                <button
                  type="button"
                  onClick={() => onPromote(g)}
                  title="Set as primary"
                  className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/90 backdrop-blur text-amber-500 hover:bg-white"
                >
                  <Star className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => onRemove(g.id)}
                title="Remove"
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/90 backdrop-blur text-red-600 hover:bg-white"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}

        {/* Add slot */}
        {empty > 0 && (
          <button
            type="button"
            onClick={onAdd}
            className="aspect-square rounded-xl border-2 border-dashed border-white/80 bg-white/30 hover:bg-white/50 hover:border-blue-400 flex flex-col items-center justify-center gap-1 transition text-slate-500 hover:text-blue-600"
          >
            <Plus className="h-5 w-5" />
            <span className="text-[10px] font-medium">Add</span>
          </button>
        )}

        {/* Remaining placeholder slots */}
        {Array.from({ length: Math.max(0, empty - 1) }).map((_, i) => (
          <div
            key={`ph-${i}`}
            className="aspect-square rounded-xl bg-white/20 ring-1 ring-white/40"
          />
        ))}
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div>
      <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400 mb-3">
        {title}
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-600 mb-1.5">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}

function ChipToggle({ label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
        active
          ? "admin-active text-slate-800"
          : "admin-glass text-slate-600 hover:bg-white/80"
      }`}
    >
      {label}
    </button>
  );
}

function NumberInput({ value, onChange, placeholder, suffix }) {
  return (
    <div className="relative">
      <input
        type="number"
        step="0.01"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="admin-glass w-full rounded-xl px-3.5 py-2.5 pr-12 text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-100 no-spinners"
      />
      <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
        {suffix}
      </span>
    </div>
  );
}

function SelectGlass({ value, onChange, options, placeholder }) {
  return (
    <select
      value={value}
      onChange={onChange}
      className="admin-glass w-full rounded-xl px-3.5 py-2.5 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-blue-100 appearance-none cursor-pointer"
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>\")",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "right 12px center",
        paddingRight: "32px",
      }}
    >
      <option value="" disabled>
        {placeholder}
      </option>
      {options.map((o) => (
        <option key={o.key} value={o.key}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
