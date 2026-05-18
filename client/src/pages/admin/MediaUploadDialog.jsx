import { useState } from "react";
import {
  Upload,
  X,
  CheckCircle2,
  AlertCircle,
  RotateCw,
  Folder,
  Tag,
  Trash2,
  Plus,
  FileImage,
  Sparkles,
  Info,
  Lightbulb,
  Package,
  Package2,
  Megaphone,
  Lock,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "../../components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../components/ui/popover";

const FOLDERS = [
  { key: "products", label: "Products" },
  { key: "collections", label: "Collections" },
  { key: "banners", label: "Banners & CMS" },
  { key: "uncategorized", label: "Uncategorized" },
];

const DIMENSIONS = [
  {
    type: "Product",
    icon: Package,
    tone: "blue",
    rec: "1200 × 1200",
    note: "Square crop · PLP grid",
  },
  {
    type: "Collection",
    icon: Package2,
    tone: "purple",
    rec: "2400 × 1200",
    note: "Wide hero · 2:1 ratio",
  },
  {
    type: "Banner",
    icon: Megaphone,
    tone: "amber",
    rec: "1920 × 640",
    note: "CMS banner · 3:1 ratio",
  },
];

const TONE_MAP = {
  blue: "bg-blue-100 text-blue-600",
  purple: "bg-purple-100 text-purple-600",
  amber: "bg-amber-100 text-amber-600",
};

const TONES = [
  "from-amber-200 to-rose-200",
  "from-rose-200 to-pink-200",
  "from-sky-200 to-blue-200",
  "from-amber-200 to-yellow-200",
  "from-purple-200 to-pink-200",
  "from-slate-200 to-slate-100",
];

const sampleNames = [
  "KS-RNG-001.jpg",
  "KS-NKL-014.jpg",
  "KS-ERR-027.png",
  "KS-BNG-009.webp",
  "Bridal-hero-2026.png",
];

let __idCounter = 1;
const makeFile = (name, sizeKb, dim) => ({
  id: __idCounter++,
  name,
  size: sizeKb,
  dim,
  tone: TONES[Math.floor(Math.random() * TONES.length)],
  status: "queued",
  progress: 0,
});

export default function MediaUploadDialog({ open, onClose }) {
  const [files, setFiles] = useState([]);
  const [over, setOver] = useState(false);

  const [folder, setFolder] = useState("products");
  const [autoLink, setAutoLink] = useState(true);
  const [optimize, setOptimize] = useState(true);
  const [tags, setTags] = useState(["bridal"]);
  const [tagInput, setTagInput] = useState("");

  const addSampleFiles = () => {
    const incoming = Array.from(
      { length: 2 + Math.floor(Math.random() * 3) },
      () => {
        const name =
          sampleNames[Math.floor(Math.random() * sampleNames.length)];
        const sizeKb = 150 + Math.floor(Math.random() * 900);
        const dim = ["1200×1200", "1600×1200", "1920×1080"][
          Math.floor(Math.random() * 3)
        ];
        return makeFile(name, sizeKb, dim);
      }
    );
    setFiles((prev) => [...prev, ...incoming]);
    incoming.forEach((f) => simulateUpload(f.id));
  };

  const simulateUpload = (id) => {
    setFiles((prev) =>
      prev.map((f) => (f.id === id ? { ...f, status: "uploading" } : f))
    );
    let p = 0;
    const interval = setInterval(() => {
      p += 8 + Math.random() * 14;
      if (p >= 100) {
        clearInterval(interval);
        const fail = Math.random() < 0.08;
        setFiles((prev) =>
          prev.map((f) =>
            f.id === id
              ? {
                  ...f,
                  progress: 100,
                  status: fail ? "error" : "complete",
                }
              : f
          )
        );
      } else {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === id ? { ...f, progress: Math.min(99, p) } : f
          )
        );
      }
    }, 300);
  };

  const removeFile = (id) => setFiles(files.filter((f) => f.id !== id));
  const removeAll = () => setFiles([]);
  const retry = (id) => {
    setFiles(
      files.map((f) =>
        f.id === id ? { ...f, status: "queued", progress: 0 } : f
      )
    );
    simulateUpload(id);
  };

  const addTag = () => {
    const t = tagInput.trim();
    if (!t || tags.includes(t)) return;
    setTags([...tags, t]);
    setTagInput("");
  };

  const totalSize = files.reduce((n, f) => n + f.size, 0);
  const completed = files.filter((f) => f.status === "complete").length;
  const failed = files.filter((f) => f.status === "error").length;
  const uploading = files.some((f) => f.status === "uploading");
  const allDone = files.length > 0 && !uploading && failed === 0;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="admin-card !bg-transparent !rounded-2xl border-0 !p-0 !max-w-4xl sm:!max-w-4xl !w-[calc(100vw-2rem)] max-h-[92vh] overflow-hidden poppins">
        <div className="flex h-full max-h-[92vh] flex-col">
          {/* Header */}
          <div className="flex items-center justify-between px-5 sm:px-6 py-5 border-b border-white/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                <Upload className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <DialogTitle className="!text-base !font-semibold !text-slate-800 !leading-tight">
                  Upload Media
                </DialogTitle>
                <DialogDescription className="!text-xs !text-slate-500 !font-normal mt-0.5">
                  Drag images here or browse. Files auto-route to CDN.
                </DialogDescription>
              </div>
            </div>
            {files.length > 0 && (
              <div className="hidden sm:flex items-center gap-2 text-[11px] shrink-0">
                {completed > 0 && (
                  <span className="rounded-md bg-emerald-100 text-emerald-700 px-2 py-0.5 font-medium">
                    {completed} done
                  </span>
                )}
                {failed > 0 && (
                  <span className="rounded-md bg-red-100 text-red-700 px-2 py-0.5 font-medium">
                    {failed} failed
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Body — two columns */}
          <div className="flex-1 overflow-y-auto no-scrollbar">
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_260px]">
              {/* Main column */}
              <div className="p-5 sm:p-6 space-y-5 border-b lg:border-b-0 lg:border-r border-white/60">
                {/* Drop zone */}
                <button
                  type="button"
                  onClick={addSampleFiles}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setOver(true);
                  }}
                  onDragLeave={() => setOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setOver(false);
                    addSampleFiles();
                  }}
                  className={`w-full rounded-2xl border-2 border-dashed py-8 flex flex-col items-center justify-center gap-2 transition cursor-pointer ${
                    over
                      ? "border-blue-500 bg-blue-50/60"
                      : "border-white/80 bg-white/30 hover:bg-white/50 hover:border-blue-300"
                  }`}
                >
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl transition ${
                      over ? "bg-blue-500 text-white" : "bg-blue-100 text-blue-600"
                    }`}
                  >
                    <Upload className="h-6 w-6" />
                  </div>
                  <div className="text-sm font-semibold text-slate-800">
                    {over ? "Drop files to upload" : "Drag images here or click to browse"}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    JPG, PNG, WEBP up to 10 MB each
                  </div>
                </button>

                {/* Queue */}
                {files.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                        Queue · {files.length}
                      </span>
                      <button
                        type="button"
                        onClick={removeAll}
                        className="flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-red-600"
                      >
                        <Trash2 className="h-3 w-3" /> Clear all
                      </button>
                    </div>

                    <div className="space-y-2">
                      {files.map((f) => (
                        <FileRow
                          key={f.id}
                          file={f}
                          onRemove={() => removeFile(f.id)}
                          onRetry={() => retry(f.id)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Options */}
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400 mb-3">
                    Upload options
                  </div>

                  <div className="space-y-2">
                    {/* Folder */}
                    <OptionRow
                      icon={Folder}
                      iconTone="bg-blue-100 text-blue-600"
                      label="Destination folder"
                      help="Routes the uploaded files into a specific bucket. Affects where they show up in the gallery and which fallback folder they get on the CDN."
                      control={
                        <select
                          value={folder}
                          onChange={(e) => setFolder(e.target.value)}
                          className="admin-glass rounded-lg px-3 py-1.5 text-xs text-slate-700 outline-none focus:ring-2 focus:ring-blue-100 appearance-none cursor-pointer pr-7"
                          style={{
                            backgroundImage:
                              "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>\")",
                            backgroundRepeat: "no-repeat",
                            backgroundPosition: "right 8px center",
                          }}
                        >
                          {FOLDERS.map((f) => (
                            <option key={f.key} value={f.key}>
                              {f.label}
                            </option>
                          ))}
                        </select>
                      }
                    />

                    {/* Auto-link */}
                    <OptionRow
                      icon={Package}
                      iconTone="bg-emerald-100 text-emerald-600"
                      label="Auto-link by SKU"
                      help="Matches filenames like KS-RNG-001.jpg to the product with that SKU and attaches the image automatically. Falls back to Unlinked if no match is found."
                      control={
                        <Toggle value={autoLink} onChange={setAutoLink} />
                      }
                    />

                    {/* Optimize */}
                    <OptionRow
                      icon={Sparkles}
                      iconTone="bg-amber-100 text-amber-600"
                      label="Optimize on upload"
                      help="Compresses to WEBP, strips EXIF, and generates 3 responsive sizes (320 / 640 / 1200 px). Original is preserved as a fallback."
                      control={
                        <Toggle value={optimize} onChange={setOptimize} />
                      }
                    />

                    {/* Tags */}
                    <div className="admin-glass rounded-xl px-3 py-2.5">
                      <div className="flex items-center gap-2.5 mb-2">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-rose-100 text-rose-600">
                          <Tag className="h-3.5 w-3.5" />
                        </div>
                        <div className="flex-1 text-sm font-medium text-slate-800">
                          Default tags
                        </div>
                        <InfoBtn help="Applied to all uploaded files. Useful for collections like 'bridal', 'diwali', or 'primary'. Tags can be edited per-asset later." />
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 pl-9">
                        {tags.map((t) => (
                          <span
                            key={t}
                            className="inline-flex items-center gap-1 rounded-md bg-white/70 px-2 py-0.5 text-[11px] text-slate-700 ring-1 ring-white"
                          >
                            {t}
                            <button
                              type="button"
                              onClick={() =>
                                setTags(tags.filter((x) => x !== t))
                              }
                              className="text-slate-400 hover:text-red-500"
                            >
                              <X className="h-2.5 w-2.5" />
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
                            className="bg-white/60 ring-1 ring-white rounded-md px-2 py-1 text-[11px] text-slate-700 placeholder:text-slate-400 outline-none w-20 focus:ring-2 focus:ring-blue-100"
                          />
                          <button
                            type="button"
                            onClick={addTag}
                            className="flex h-5 w-5 items-center justify-center rounded-md text-slate-500 hover:bg-white/60"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sidebar — Suggestions */}
              <aside className="p-5 sm:p-6 space-y-5 bg-white/15">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
                      <Lightbulb className="h-3.5 w-3.5" />
                    </div>
                    <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                      Dimensions guide
                    </span>
                  </div>

                  <div className="space-y-2">
                    {DIMENSIONS.map((d) => (
                      <div
                        key={d.type}
                        className="rounded-xl bg-white/60 ring-1 ring-white p-3"
                      >
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`flex h-7 w-7 items-center justify-center rounded-lg ${TONE_MAP[d.tone]}`}
                          >
                            <d.icon className="h-3.5 w-3.5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-semibold text-slate-800">
                              {d.type}
                            </div>
                            <div className="text-[10px] text-slate-500">
                              {d.note}
                            </div>
                          </div>
                        </div>
                        <div className="mt-2 font-mono text-xs font-semibold text-blue-600">
                          {d.rec}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/60">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500 mb-3">
                    Best practices
                  </div>
                  <ul className="space-y-2 text-[11px] text-slate-600">
                    <Tip>
                      Name files using the product SKU
                      (<code className="font-mono text-slate-700">KS-RNG-001.jpg</code>)
                      for auto-linking.
                    </Tip>
                    <Tip>
                      Shoot on white or pastel backgrounds for the cleanest
                      PLP look.
                    </Tip>
                    <Tip>
                      Upload primary image first — it becomes the thumbnail
                      automatically.
                    </Tip>
                    <Tip>
                      Keep files under 5 MB for fastest CDN delivery.
                    </Tip>
                  </ul>
                </div>

                <div className="rounded-xl bg-blue-50/60 ring-1 ring-blue-100 p-3 flex items-start gap-2">
                  <Lock className="h-3.5 w-3.5 shrink-0 mt-0.5 text-blue-500" />
                  <div className="text-[11px] text-slate-600">
                    All uploads go through HTTPS to your private S3 bucket
                    before publishing to CDN.
                  </div>
                </div>
              </aside>
            </div>
          </div>

          {/* Footer */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-5 sm:px-6 py-4 border-t border-white/60">
            <div className="text-[11px] text-slate-500">
              {files.length === 0
                ? "No files queued"
                : `${files.length} file${files.length === 1 ? "" : "s"} · ${formatSize(totalSize)}`}
            </div>
            <div className="flex items-center gap-2 sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                className="admin-glass rounded-xl px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-white/80"
              >
                {allDone ? "Close" : "Cancel"}
              </button>
              <button
                type="button"
                disabled={files.length === 0 || uploading}
                onClick={() => {
                  files
                    .filter((f) => f.status === "queued")
                    .forEach((f) => simulateUpload(f.id));
                }}
                className="flex items-center gap-1.5 rounded-xl bg-blue-500 hover:bg-blue-600 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Upload className="h-4 w-4" />
                {uploading
                  ? "Uploading…"
                  : allDone
                  ? "Done"
                  : `Upload${files.length > 0 ? ` ${files.length}` : ""}`}
              </button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function OptionRow({ icon: Icon, iconTone, label, help, control }) {
  return (
    <div className="admin-glass rounded-xl px-3 py-2.5 flex items-center gap-2.5">
      <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${iconTone}`}>
        <Icon className="h-3.5 w-3.5" />
      </div>
      <div className="flex-1 text-sm font-medium text-slate-800 truncate">
        {label}
      </div>
      <InfoBtn help={help} />
      <div className="shrink-0">{control}</div>
    </div>
  );
}

function InfoBtn({ help }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          onClick={(e) => e.stopPropagation()}
          className="flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:text-blue-600 hover:bg-white/60 transition"
          title="More info"
        >
          <Info className="h-3.5 w-3.5" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={6}
        className="w-64 p-3 admin-card rounded-xl border-0 !bg-transparent"
      >
        <div className="text-xs text-slate-700 leading-relaxed">{help}</div>
      </PopoverContent>
    </Popover>
  );
}

function Toggle({ value, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      className={`relative h-5 w-9 rounded-full transition ${
        value ? "bg-blue-500" : "bg-slate-300"
      }`}
    >
      <span
        className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition ${
          value ? "left-[18px]" : "left-0.5"
        }`}
      />
    </button>
  );
}

function Tip({ children }) {
  return (
    <li className="flex items-start gap-2">
      <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-blue-400" />
      <span>{children}</span>
    </li>
  );
}

function FileRow({ file: f, onRemove, onRetry }) {
  return (
    <div className="admin-glass rounded-xl p-2.5 flex items-center gap-3">
      <div
        className={`h-11 w-11 shrink-0 rounded-lg bg-gradient-to-br ${f.tone} flex items-center justify-center`}
      >
        <FileImage className="h-4 w-4 text-white/80" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-mono font-semibold text-slate-800 truncate">
            {f.name}
          </span>
          <StatusBadge status={f.status} />
        </div>

        {f.status === "uploading" ? (
          <div className="mt-1.5 flex items-center gap-2">
            <div className="flex-1 h-1 rounded-full bg-white/60 overflow-hidden">
              <div
                className="h-full bg-blue-500 transition-all"
                style={{ width: `${f.progress}%` }}
              />
            </div>
            <span className="text-[10px] text-slate-500 font-mono shrink-0 w-9 text-right">
              {Math.round(f.progress)}%
            </span>
          </div>
        ) : (
          <div className="mt-0.5 text-[11px] text-slate-500 flex items-center gap-1.5">
            <span>{formatSize(f.size)}</span>
            <span className="text-slate-300">·</span>
            <span>{f.dim}</span>
            {f.status === "error" && (
              <>
                <span className="text-slate-300">·</span>
                <span className="text-red-600">Failed</span>
              </>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-1 shrink-0">
        {f.status === "error" && (
          <button
            type="button"
            onClick={onRetry}
            title="Retry"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-blue-600 hover:bg-blue-50"
          >
            <RotateCw className="h-3.5 w-3.5" />
          </button>
        )}
        <button
          type="button"
          onClick={onRemove}
          title="Remove"
          className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  if (status === "complete") {
    return (
      <span className="flex items-center gap-1 text-[10px] font-medium text-emerald-600 shrink-0">
        <CheckCircle2 className="h-3 w-3" />
        Done
      </span>
    );
  }
  if (status === "error") {
    return (
      <span className="flex items-center gap-1 text-[10px] font-medium text-red-600 shrink-0">
        <AlertCircle className="h-3 w-3" />
        Error
      </span>
    );
  }
  if (status === "uploading") {
    return (
      <span className="text-[10px] font-medium text-blue-600 shrink-0">
        Uploading
      </span>
    );
  }
  return (
    <span className="text-[10px] font-medium text-slate-400 shrink-0">
      Queued
    </span>
  );
}

function formatSize(kb) {
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}
