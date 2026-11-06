import { useRef, useState } from "react";
import { cdnImg } from "../../../utils/cdnImage";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { uploadBatchToCdn } from "../../../utils/cdn";
import { IMAGE_ACCEPT, checkImageFile } from "../../../utils/imageFile";
import { ICON_OPTIONS } from "../../../content/homeContent";
import { CmsIcon } from "../../../components/home/cmsIcons";

const inputCls =
  "admin-glass w-full rounded-xl px-3.5 py-2.5 text-[13px] text-ink/80 placeholder:text-muted-ink/60 outline-none focus:ring-2 focus:ring-gold/20";

export function FieldLabel({ children, hint }) {
  return (
    <div className="mb-1.5 flex items-baseline justify-between gap-2">
      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-ink/80">
        {children}
      </span>
      {hint && <span className="truncate text-[11px] text-muted-ink/60">{hint}</span>}
    </div>
  );
}

export function TextField({ label, value, onChange, placeholder, multiline, rows = 3, hint, disabled }) {
  return (
    <label className="block">
      {label && <FieldLabel hint={hint}>{label}</FieldLabel>}
      {multiline ? (
        <textarea
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={rows}
          disabled={disabled}
          className={`${inputCls} resize-y leading-relaxed`}
        />
      ) : (
        <input
          type="text"
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className={inputCls}
        />
      )}
    </label>
  );
}

export function NumberField({ label, value, onChange, min, max, hint, disabled }) {
  return (
    <label className="block">
      {label && <FieldLabel hint={hint}>{label}</FieldLabel>}
      <input
        type="number"
        value={value ?? ""}
        min={min}
        max={max}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))}
        className={inputCls}
      />
    </label>
  );
}

export function SelectField({ label, value, onChange, options, disabled }) {
  return (
    <label className="block">
      {label && <FieldLabel>{label}</FieldLabel>}
      <select
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className={`${inputCls} cursor-pointer`}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Toggle({ checked, onChange, label, disabled }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={!!checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors disabled:opacity-50 ${
        checked ? "bg-gold" : "bg-line"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
          checked ? "translate-x-[18px]" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

/** Label + link pair for a button. */
export function CtaField({ label, value, onChange, disabled }) {
  const v = value || {};
  return (
    <div>
      <FieldLabel>{label}</FieldLabel>
      <div className="grid grid-cols-2 gap-2">
        <input
          value={v.label ?? ""}
          onChange={(e) => onChange({ ...v, label: e.target.value })}
          placeholder="Button text"
          disabled={disabled}
          className={inputCls}
        />
        <input
          value={v.link ?? ""}
          onChange={(e) => onChange({ ...v, link: e.target.value })}
          placeholder="/catalogue or https://…"
          disabled={disabled}
          className={inputCls}
        />
      </div>
    </div>
  );
}

/** Image URL with thumbnail, upload-to-CDN and clear. */
export function ImageField({ label, value, onChange, hint, disabled }) {
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [broken, setBroken] = useState(false);

  const upload = async (file) => {
    if (!file) return;
    const problem = checkImageFile(file);
    if (problem) return toast.error(problem);
    setUploading(true);
    try {
      const res = await uploadBatchToCdn([{ file }]);
      const url = res?.results?.find((r) => r.ok && r.url)?.url;
      if (!url) throw new Error(res?.results?.[0]?.error || "Upload failed");
      setBroken(false);
      onChange(url);
      toast.success("Image uploaded");
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div>
      {label && <FieldLabel hint={hint}>{label}</FieldLabel>}
      <div className="flex gap-3">
        <div className="relative h-[68px] w-[68px] shrink-0 overflow-hidden rounded-lg border border-line bg-ivory">
          {value && !broken ? (
            <img
              src={cdnImg(value, 160)}
              alt=""
              onError={() => setBroken(true)}
              onLoad={() => setBroken(false)}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-muted-ink/50">
              <ImagePlus className="h-5 w-5" />
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <input
            value={value ?? ""}
            onChange={(e) => {
              setBroken(false);
              onChange(e.target.value);
            }}
            placeholder="https://…"
            disabled={disabled}
            className={inputCls}
          />
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={disabled || uploading}
              onClick={() => fileRef.current?.click()}
              className="admin-glass inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] font-medium text-ink/80 hover:bg-ivory disabled:opacity-50"
            >
              {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
              {uploading ? "Uploading…" : "Upload"}
            </button>
            {value && (
              <button
                type="button"
                disabled={disabled}
                onClick={() => onChange("")}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[12px] text-muted-ink hover:text-red-600"
              >
                <X className="h-3.5 w-3.5" /> Clear
              </button>
            )}
            {broken && value && <span className="text-[11px] text-red-600">Image not loading</span>}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept={IMAGE_ACCEPT}
            className="hidden"
            onChange={(e) => upload(e.target.files?.[0])}
          />
        </div>
      </div>
    </div>
  );
}

export function IconSelect({ value, onChange, disabled }) {
  return (
    <div>
      <FieldLabel>Icon</FieldLabel>
      <div className="flex flex-wrap gap-1.5">
        {ICON_OPTIONS.map((name) => (
          <button
            key={name}
            type="button"
            disabled={disabled}
            onClick={() => onChange(name)}
            title={name}
            className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
              value === name
                ? "border-gold bg-champagne text-gold"
                : "border-line bg-white text-muted-ink hover:border-gold-pale hover:text-gold"
            }`}
          >
            <CmsIcon name={name} className="h-4 w-4" strokeWidth={1.7} />
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Editable list — add / remove / reorder, each item collapsible.
 * `renderItem(item, update)` returns the item's fields.
 */
export function ListEditor({
  items,
  onChange,
  renderItem,
  newItem,
  itemTitle,
  addLabel = "Add item",
  max = 20,
  min = 0,
  disabled,
  onOpenItem,
}) {
  const list = Array.isArray(items) ? items : [];
  const [openIdx, setOpenIdxRaw] = useState(null);
  const setOpenIdx = (i) => {
    setOpenIdxRaw(i);
    if (i !== null) onOpenItem?.(i);
  };

  const update = (i, patch) => onChange(list.map((it, j) => (j === i ? { ...it, ...patch } : it)));
  const remove = (i) => {
    onChange(list.filter((_, j) => j !== i));
    setOpenIdx(null);
  };
  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
    setOpenIdx(openIdx === i ? j : openIdx);
  };
  const add = () => {
    onChange([...list, typeof newItem === "function" ? newItem() : { ...newItem }]);
    setOpenIdx(list.length);
  };

  return (
    <div className="space-y-2">
      {list.map((item, i) => {
        const open = openIdx === i;
        return (
          <div key={i} className="overflow-hidden rounded-lg border border-line bg-white">
            <div className="flex items-center gap-1 pl-3 pr-1.5">
              <button
                type="button"
                onClick={() => setOpenIdx(open ? null : i)}
                className="flex min-w-0 flex-1 items-center gap-2 py-2.5 text-left"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-champagne text-[10px] font-semibold text-gold">
                  {i + 1}
                </span>
                <span className="truncate text-[13px] font-medium text-ink">
                  {itemTitle(item, i) || <span className="text-muted-ink/60">Untitled</span>}
                </span>
                <ChevronDown
                  className={`ml-auto h-4 w-4 shrink-0 text-muted-ink/60 transition-transform ${open ? "rotate-180" : ""}`}
                />
              </button>
              <div className="flex shrink-0 items-center">
                <IconBtn label="Move up" onClick={() => move(i, -1)} disabled={disabled || i === 0}>
                  <ArrowUp className="h-3.5 w-3.5" />
                </IconBtn>
                <IconBtn label="Move down" onClick={() => move(i, 1)} disabled={disabled || i === list.length - 1}>
                  <ArrowDown className="h-3.5 w-3.5" />
                </IconBtn>
                <IconBtn label="Remove" danger onClick={() => remove(i)} disabled={disabled || list.length <= min}>
                  <Trash2 className="h-3.5 w-3.5" />
                </IconBtn>
              </div>
            </div>
            {open && (
              <div className="space-y-3 border-t border-line bg-ivory/60 p-3">
                {renderItem(item, (patch) => update(i, patch))}
              </div>
            )}
          </div>
        );
      })}
      {list.length < max && (
        <button
          type="button"
          onClick={add}
          disabled={disabled}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-gold-pale py-2.5 text-[12.5px] font-medium text-gold transition-colors hover:bg-champagne/60 disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" />
          {addLabel}
        </button>
      )}
    </div>
  );
}

export function IconBtn({ children, label, onClick, disabled, danger }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={`flex h-7 w-7 items-center justify-center rounded-md text-muted-ink transition-colors disabled:opacity-30 ${
        danger ? "hover:bg-red-50 hover:text-red-600" : "hover:bg-champagne hover:text-gold"
      }`}
    >
      {children}
    </button>
  );
}
