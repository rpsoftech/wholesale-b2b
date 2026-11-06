import { useCallback, useEffect, useRef, useState } from "react";
import { cdnImg } from "../../utils/cdnImage";
import { ChevronLeft, ChevronRight, ImagePlus, Loader2, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { adminProductApi } from "../../api/adminProduct";
import { uploadBatchToCdn } from "../../utils/cdn";
import { IMAGE_ACCEPT, checkImageFile } from "../../utils/imageFile";

const errText = (err, fallback) => err?.response?.data?.message || err?.message || fallback;

/**
 * Product images live only in our DB (the ERP sends none). Files go to the
 * RP Gold CDN through POST /admin/media/upload with the SKU, which links them
 * to this product; sync never touches them.
 *
 * `onChange({ image, imageCount })` lets the list row update in place.
 */
export default function ProductImageManager({ product, onChange }) {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(""); // "" | "upload" | image id
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const apply = useCallback(
    (data) => {
      const list = data?.images || [];
      setImages(list);
      const primary = list.find((i) => i.isPrimary) || list[0];
      onChange?.({ image: primary?.imageUrl || null, imageCount: list.length });
    },
    [onChange]
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    adminProductApi
      .images(product.id)
      .then((d) => active && setImages(d?.images || []))
      .catch((err) => active && toast.error(errText(err, "Could not load images")))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [product.id]);

  const upload = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    const bad = files.map(checkImageFile).find(Boolean);
    if (bad) return toast.error(bad);

    setBusy("upload");
    setProgress(0);
    try {
      // Unique names so a new upload never overwrites an existing CDN file.
      const stamp = Date.now().toString(36);
      const entries = files.map((file, i) => ({
        file,
        filename: `${product.sku}-${stamp}-${i + 1}.${file.type === "image/png" ? "png" : "jpg"}`,
      }));
      const res = await uploadBatchToCdn(entries, { sku: product.sku, onProgress: setProgress });
      const failed = (res?.results || []).filter((r) => !r.ok);
      if (res?.saved?.linkedTo !== "product" && (res?.uploaded || 0) > 0) {
        toast.error("Uploaded, but the images could not be linked to this SKU");
      } else if (failed.length) {
        toast.error(`${failed.length} of ${files.length} failed: ${failed[0].error || "upload error"}`);
      } else {
        toast.success(`${files.length} image${files.length === 1 ? "" : "s"} uploaded`);
      }
      apply(await adminProductApi.images(product.id));
    } catch (err) {
      toast.error(errText(err, "Upload failed"));
    } finally {
      setBusy("");
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const run = async (id, fn, okMsg) => {
    setBusy(id);
    try {
      apply(await fn());
      if (okMsg) toast.success(okMsg);
    } catch (err) {
      toast.error(errText(err, "Something went wrong"));
    } finally {
      setBusy("");
    }
  };

  const move = (index, dir) => {
    const next = [...images];
    const [item] = next.splice(index, 1);
    next.splice(index + dir, 0, item);
    run(item.id, () => adminProductApi.reorderImages(product.id, next.map((i) => i.id)));
  };

  const remove = (img) => {
    if (!window.confirm("Remove this image from the product?")) return;
    run(img.id, () => adminProductApi.deleteImage(product.id, img.id), "Image removed");
  };

  const disabled = Boolean(busy);

  return (
    <div className="space-y-3">
      {loading ? (
        <div className="flex items-center gap-2 rounded-xl border border-line px-3 py-4 text-xs text-muted-ink">
          <Loader2 className="h-4 w-4 animate-spin text-gold" /> Loading images…
        </div>
      ) : images.length > 0 ? (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {images.map((img, i) => (
            <li key={img.id} className="group relative aspect-square overflow-hidden rounded-xl border border-line bg-ivory">
              <img src={cdnImg(img.imageUrl, 300)} alt={img.altText || product.name} loading="lazy" className="h-full w-full object-cover" />
              {img.isPrimary && (
                <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded-md bg-ink px-1.5 py-0.5 text-[10px] font-semibold text-gold-bright">
                  <Star className="h-2.5 w-2.5" /> Cover
                </span>
              )}
              {busy === img.id && (
                <span className="absolute inset-0 flex items-center justify-center bg-white/70">
                  <Loader2 className="h-4 w-4 animate-spin text-gold" />
                </span>
              )}
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-gradient-to-t from-ink/80 to-transparent p-1.5 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                <div className="flex gap-1">
                  <IconBtn label="Move left" onClick={() => move(i, -1)} disabled={disabled || i === 0}>
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </IconBtn>
                  <IconBtn label="Move right" onClick={() => move(i, 1)} disabled={disabled || i === images.length - 1}>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </IconBtn>
                </div>
                <div className="flex gap-1">
                  {!img.isPrimary && (
                    <IconBtn
                      label="Make cover image"
                      onClick={() => run(img.id, () => adminProductApi.setPrimaryImage(product.id, img.id), "Cover image set")}
                      disabled={disabled}
                    >
                      <Star className="h-3.5 w-3.5" />
                    </IconBtn>
                  )}
                  <IconBtn label="Remove image" onClick={() => remove(img)} disabled={disabled} danger>
                    <Trash2 className="h-3.5 w-3.5" />
                  </IconBtn>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-gold">No images yet — the storefront shows a branded placeholder.</p>
      )}

      <div
        role="button"
        tabIndex={0}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), !disabled && inputRef.current?.click())}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!disabled) upload(e.dataTransfer.files);
        }}
        className={`flex items-center gap-3 rounded-xl border px-4 py-3 transition ${
          dragging ? "border-gold bg-champagne" : "border-dashed border-line bg-ivory hover:border-gold/60"
        } ${disabled ? "cursor-wait opacity-70" : "cursor-pointer"}`}
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-champagne text-gold">
          {busy === "upload" ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
        </span>
        <div className="min-w-0 text-xs">
          <div className="font-medium text-ink/85">
            {busy === "upload"
              ? progress < 100
                ? `Sending… ${progress}%`
                : "Saving to the RP Gold CDN…"
              : "Upload images — click or drop JPG / PNG files"}
          </div>
          <div className="text-muted-ink/80">
            Up to 10 MB each · linked to <span className="font-mono">{product.sku}</span> automatically
          </div>
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_ACCEPT}
        multiple
        className="hidden"
        onChange={(e) => upload(e.target.files)}
      />
    </div>
  );
}

function IconBtn({ label, onClick, disabled, danger, children }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`flex h-6 w-6 items-center justify-center rounded-md bg-white/95 text-ink transition disabled:opacity-40 ${
        danger ? "hover:text-red-600" : "hover:text-gold"
      }`}
    >
      {children}
    </button>
  );
}
