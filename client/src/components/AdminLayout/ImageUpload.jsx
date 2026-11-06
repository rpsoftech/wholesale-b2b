import { useRef, useState } from "react";
import { cdnImg } from "../../utils/cdnImage";
import { ImagePlus, Loader2, RefreshCw, Trash2, Link2 } from "lucide-react";
import { toast } from "sonner";
import { uploadBatchToCdn } from "../../utils/cdn";
import { IMAGE_ACCEPT, checkImageFile } from "../../utils/imageFile";

const tidy = (s) =>
  String(s || "image")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "image";

/**
 * Single-image field backed by the RP Gold CDN.
 *
 *   <ImageUpload label="Category image" value={url} onChange={setUrl}
 *                namePrefix={`category-${slug}`} aspect="aspect-square" />
 *
 * `onChange("")` clears the image. A pasted https link is still accepted for
 * images already hosted elsewhere.
 */
export default function ImageUpload({
  label,
  hint,
  value,
  onChange,
  namePrefix = "image",
  aspect = "aspect-[4/3]",
  disabled = false,
}) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [broken, setBroken] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [showLink, setShowLink] = useState(false);

  const upload = async (file) => {
    const problem = checkImageFile(file);
    if (problem) return toast.error(problem);
    setBusy(true);
    try {
      const ext = file.type === "image/png" ? "png" : "jpg";
      const filename = `${tidy(namePrefix)}-${Date.now().toString(36)}.${ext}`;
      const res = await uploadBatchToCdn([{ file, filename }]);
      const hit = res?.results?.find((r) => r.ok && r.url);
      if (!hit) throw new Error(res?.results?.[0]?.error || "Upload failed");
      setBroken(false);
      onChange(hit.url);
      toast.success("Image uploaded");
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || "Upload failed");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const pick = () => !disabled && !busy && inputRef.current?.click();

  return (
    <div>
      {label && (
        <div className="mb-1.5 flex items-baseline justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-ink/80">{label}</span>
          {hint && <span className="text-[11px] text-muted-ink/70">{hint}</span>}
        </div>
      )}

      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        onClick={pick}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), pick())}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!disabled) upload(e.dataTransfer.files?.[0]);
        }}
        className={`group relative ${aspect} w-full overflow-hidden rounded-xl border transition ${
          dragging ? "border-gold bg-champagne" : "border-dashed border-line bg-ivory hover:border-gold/60"
        } ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
      >
        {value && !broken ? (
          <>
            <img
              src={cdnImg(value, 700)}
              alt=""
              onError={() => setBroken(true)}
              onLoad={() => setBroken(false)}
              className="absolute inset-0 h-full w-full object-cover"
            />
            {!disabled && (
              <span className="absolute inset-0 flex items-center justify-center gap-2 bg-ink/0 opacity-0 transition group-hover:bg-ink/45 group-hover:opacity-100">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-ink">
                  <RefreshCw className="h-3.5 w-3.5" /> Replace
                </span>
              </span>
            )}
          </>
        ) : (
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 px-4 text-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-champagne text-gold">
              <ImagePlus className="h-5 w-5" />
            </span>
            <span className="text-xs font-medium text-ink/80">
              {broken ? "Image not loading — click to replace" : "Click or drop an image"}
            </span>
            <span className="text-[11px] text-muted-ink/70">JPG or PNG, up to 10 MB</span>
          </span>
        )}

        {busy && (
          <span className="absolute inset-0 flex items-center justify-center gap-2 bg-white/80 text-xs font-medium text-ink">
            <Loader2 className="h-4 w-4 animate-spin text-gold" /> Uploading to CDN…
          </span>
        )}
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
        {value && !disabled && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="inline-flex items-center gap-1 text-muted-ink hover:text-red-600"
          >
            <Trash2 className="h-3.5 w-3.5" /> Remove
          </button>
        )}
        {!disabled && (
          <button
            type="button"
            onClick={() => setShowLink((v) => !v)}
            className="inline-flex items-center gap-1 text-muted-ink hover:text-gold"
          >
            <Link2 className="h-3.5 w-3.5" /> {showLink ? "Hide link" : "Paste a link instead"}
          </button>
        )}
      </div>
      {showLink && (
        <input
          type="url"
          value={value || ""}
          onChange={(e) => {
            setBroken(false);
            onChange(e.target.value.trim());
          }}
          placeholder="https://cdn.rpgold.in/…"
          disabled={disabled}
          className="admin-glass mt-2 w-full rounded-xl px-3 py-2 text-sm text-ink/80 placeholder:text-muted-ink/70 outline-none focus:ring-2 focus:ring-gold/20"
        />
      )}

      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_ACCEPT}
        className="hidden"
        onChange={(e) => upload(e.target.files?.[0])}
      />
    </div>
  );
}
