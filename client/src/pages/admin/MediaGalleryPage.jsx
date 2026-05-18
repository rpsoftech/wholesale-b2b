import { useState } from "react";
import {
  Upload,
  Search,
  Filter,
  Image as ImageIcon,
  Copy,
  Trash2,
  Link2,
  HardDrive,
  CheckCircle2,
  X,
  MoreVertical,
  Download,
  Eye,
  Pencil,
  Replace,
  ArrowUpDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Grid3x3,
  Grid2x2,
  LayoutGrid,
  Files,
  Sparkles,
  FolderPlus,
  Tag,
  Clock,
  Package,
  Package2,
  Megaphone,
  AlertTriangle,
  Trash,
  Zap,
} from "lucide-react";
import PageHeader from "../../components/AdminLayout/PageHeader.jsx";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../components/ui/popover";
import MediaUploadDialog from "./MediaUploadDialog.jsx";

const LIBRARY_FOLDERS = [
  {
    key: "products",
    label: "Products",
    count: 962,
    size: "9.8 GB",
    pct: 79,
    icon: Package,
    tone: "blue",
  },
  {
    key: "collections",
    label: "Collections",
    count: 184,
    size: "1.9 GB",
    pct: 15,
    icon: Package2,
    tone: "purple",
  },
  {
    key: "banners",
    label: "Banners & CMS",
    count: 56,
    size: "0.5 GB",
    pct: 4,
    icon: Megaphone,
    tone: "amber",
  },
];

const SYSTEM_FOLDERS = [
  {
    key: "rejected",
    label: "Rejected",
    count: 12,
    size: "0.2 GB",
    icon: AlertTriangle,
    tone: "red",
  },
  {
    key: "trash",
    label: "Trash",
    count: 3,
    size: "0.1 GB",
    icon: Trash,
    tone: "slate",
  },
];

const FOLDER_TONES = {
  blue: { bg: "bg-blue-100", text: "text-blue-600", bar: "bg-blue-500" },
  purple: {
    bg: "bg-purple-100",
    text: "text-purple-600",
    bar: "bg-purple-500",
  },
  amber: { bg: "bg-amber-100", text: "text-amber-600", bar: "bg-amber-500" },
  red: { bg: "bg-red-100", text: "text-red-600", bar: "bg-red-500" },
  slate: { bg: "bg-slate-100", text: "text-slate-600", bar: "bg-slate-400" },
};

const QUICK_TYPES = [
  { key: "all", label: "All types" },
  { key: "product", label: "Products" },
  { key: "collection", label: "Collections" },
  { key: "banner", label: "Banners" },
];

const SORTS = [
  { key: "newest", label: "Newest first" },
  { key: "oldest", label: "Oldest first" },
  { key: "largest", label: "Largest size" },
  { key: "smallest", label: "Smallest size" },
  { key: "name", label: "Name A–Z" },
];

const VIEW_SIZES = [
  { key: "lg", icon: Grid2x2, label: "Large" },
  { key: "md", icon: Grid3x3, label: "Medium" },
  { key: "sm", icon: LayoutGrid, label: "Small" },
];

const MEDIA = [
  { id: 1, sku: "KS-RNG-001", type: "product", size: "248 KB", dim: "1200×1200", tone: "from-amber-200 to-rose-200", format: "JPG", updated: "2h ago", usedIn: 3, tags: ["bridal", "primary"] },
  { id: 2, sku: "KS-NKL-014", type: "product", size: "412 KB", dim: "1600×1200", tone: "from-rose-200 to-pink-200", format: "JPG", updated: "5h ago", usedIn: 2, tags: ["pearl"] },
  { id: 3, sku: "Bridal 2026", type: "collection", size: "1.2 MB", dim: "2400×1200", tone: "from-rose-200 to-amber-200", format: "PNG", updated: "1d ago", usedIn: 1, tags: ["hero"] },
  { id: 4, sku: "KS-ERR-027", type: "product", size: "192 KB", dim: "1200×1200", tone: "from-amber-200 to-yellow-200", format: "JPG", updated: "2d ago", usedIn: 1, tags: ["polki"] },
  { id: 5, sku: "Diwali Hero", type: "banner", size: "988 KB", dim: "1920×640", tone: "from-amber-200 to-orange-200", format: "PNG", updated: "3d ago", usedIn: 1, tags: ["festive"] },
  { id: 6, sku: "KS-BNG-009", type: "product", size: "356 KB", dim: "1200×1200", tone: "from-sky-200 to-blue-200", format: "WEBP", updated: "4d ago", usedIn: 4, tags: ["diamond"] },
  { id: 7, sku: "KS-PND-031", type: "product", size: "172 KB", dim: "1000×1000", tone: "from-slate-200 to-slate-100", format: "JPG", updated: "5d ago", usedIn: 1, tags: ["silver"] },
  { id: 8, sku: "Royal Polki", type: "collection", size: "1.4 MB", dim: "2400×1200", tone: "from-purple-200 to-pink-200", format: "PNG", updated: "1w ago", usedIn: 2, tags: ["heritage"] },
];

const TYPE_STYLE = {
  product: "bg-blue-100 text-blue-700",
  collection: "bg-purple-100 text-purple-700",
  banner: "bg-amber-100 text-amber-700",
};

const TYPE_LABEL = {
  product: "Product",
  collection: "Collection",
  banner: "Banner",
};

const VIEW_GRID = {
  lg: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  md: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",
  sm: "grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8",
};

export default function MediaGalleryPage() {
  const [folder, setFolder] = useState("all");
  const [quickType, setQuickType] = useState("all");
  const [sort, setSort] = useState("newest");
  const [sortOpen, setSortOpen] = useState(false);
  const [viewSize, setViewSize] = useState("md");
  const [selected, setSelected] = useState(new Set());
  const [active, setActive] = useState(null); // detail drawer
  const [page, setPage] = useState(1);
  const [uploadOpen, setUploadOpen] = useState(false);

  const toggleOne = (id) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const allSelected =
    selected.size > 0 && selected.size === MEDIA.length;

  const toggleAll = () =>
    setSelected(allSelected ? new Set() : new Set(MEDIA.map((m) => m.id)));

  const filtered = MEDIA.filter(
    (m) => quickType === "all" || m.type === quickType
  );

  return (
    <div className="pb-24">
      <PageHeader
        title="Media Gallery"
        subtitle="Bulk-uploaded product visuals served from CDN. Drag images anywhere to upload."
        actions={
          <>
            <button className="admin-glass flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-white/80">
              <Link2 className="h-4 w-4" /> From URL
            </button>
            <button
              onClick={() => setUploadOpen(true)}
              className="admin-active flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium text-slate-800"
            >
              <Upload className="h-4 w-4" /> Upload
            </button>
          </>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <Kpi
          label="Total assets"
          value="1,284"
          tone="blue"
          icon={Files}
        />
        <Kpi
          label="Storage used"
          value="12.4 GB"
          tone="slate"
          icon={HardDrive}
          sub={
            <div className="mt-2 h-1.5 w-full rounded-full bg-white/60 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-400 to-blue-500"
                style={{ width: "62%" }}
              />
            </div>
          }
        />
        <Kpi
          label="CDN bandwidth · 30d"
          value="48.2 GB"
          tone="emerald"
          icon={Sparkles}
        />
        <Kpi
          label="Pending review"
          value="12"
          tone="amber"
          icon={Clock}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-5">
        {/* Folders sidebar */}
        <FolderSidebar folder={folder} setFolder={setFolder} />

        {/* Main */}
        <div>
          {/* Drag-drop zone */}
          <DropZone onClick={() => setUploadOpen(true)} />

          {/* Toolbar */}
          <div className="admin-card rounded-2xl p-3 mb-4 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                placeholder="Search by SKU, filename, or tag…"
                className="admin-glass w-full rounded-xl py-2.5 pl-11 pr-4 text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <button
              className="admin-glass flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-white/80"
              title="Filters"
            >
              <Filter className="h-4 w-4" />
              <span className="hidden sm:inline">Filters</span>
            </button>

            <div className="relative">
              <button
                onClick={() => setSortOpen((v) => !v)}
                onBlur={() => setTimeout(() => setSortOpen(false), 150)}
                className="admin-glass flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-white/80 w-full sm:w-auto"
              >
                <ArrowUpDown className="h-4 w-4" />
                <span className="truncate hidden sm:inline">
                  {SORTS.find((s) => s.key === sort)?.label}
                </span>
                <ChevronDown className="h-4 w-4 text-slate-400" />
              </button>
              {sortOpen && (
                <div className="absolute right-0 mt-2 w-52 admin-card rounded-xl p-1.5 z-30">
                  {SORTS.map((s) => (
                    <button
                      key={s.key}
                      onClick={() => {
                        setSort(s.key);
                        setSortOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm text-left transition ${
                        sort === s.key
                          ? "admin-active text-slate-800 font-medium"
                          : "text-slate-600 hover:bg-white/60"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="admin-glass rounded-xl p-1 flex">
              {VIEW_SIZES.map((v) => (
                <button
                  key={v.key}
                  onClick={() => setViewSize(v.key)}
                  className={`flex h-9 w-9 items-center justify-center rounded-lg transition ${
                    viewSize === v.key
                      ? "admin-active text-slate-800"
                      : "text-slate-500"
                  }`}
                  title={v.label}
                >
                  <v.icon className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>

          {/* Quick type chips + select-all */}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <button
              onClick={toggleAll}
              className="flex items-center gap-2 text-xs text-slate-600 hover:text-slate-800"
            >
              <span
                className={`flex h-4 w-4 items-center justify-center rounded transition ${
                  allSelected
                    ? "bg-blue-500 text-white"
                    : "bg-white/80 ring-1 ring-slate-300"
                }`}
              >
                {allSelected && (
                  <CheckCircle2 className="h-3 w-3" strokeWidth={3} />
                )}
              </span>
              <span className="font-medium">
                {selected.size > 0
                  ? `${selected.size} selected`
                  : `${filtered.length} assets`}
              </span>
            </button>

            <span className="h-3 w-px bg-slate-300" />

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {QUICK_TYPES.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setQuickType(t.key)}
                  className={`shrink-0 rounded-xl px-3 py-1 text-xs font-medium transition ${
                    quickType === t.key
                      ? "admin-active text-slate-800"
                      : "admin-glass text-slate-600 hover:bg-white/80"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Grid */}
          <div className={`grid gap-3 ${VIEW_GRID[viewSize]}`}>
            {filtered.map((m) => (
              <AssetCard
                key={m.id}
                asset={m}
                size={viewSize}
                selected={selected.has(m.id)}
                onToggle={() => toggleOne(m.id)}
                onOpen={() => setActive(m)}
              />
            ))}
          </div>

          {/* Pagination */}
          <Pagination page={page} setPage={setPage} total={1284} perPage={24} />
        </div>
      </div>

      {/* Detail drawer */}
      {active && (
        <DetailDrawer
          asset={active}
          onClose={() => setActive(null)}
        />
      )}

      {/* Bulk action bar */}
      {selected.size > 0 && (
        <BulkBar
          count={selected.size}
          onClear={() => setSelected(new Set())}
        />
      )}

      {/* Upload dialog */}
      <MediaUploadDialog
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
      />
    </div>
  );
}

function FolderSidebar({ folder, setFolder }) {
  return (
    <aside className="space-y-4 lg:sticky lg:top-2 h-fit">
      {/* All Media hero */}
      <button
        onClick={() => setFolder("all")}
        className={`w-full text-left admin-card rounded-2xl p-4 transition relative overflow-hidden ${
          folder === "all" ? "ring-2 ring-blue-500" : "hover:bg-white/55"
        }`}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-blue-100/60 via-transparent to-transparent pointer-events-none" />
        <div className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500 text-white">
            <Files className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Library
            </div>
            <div className="text-base font-semibold text-slate-800">All Media</div>
          </div>
          <div className="text-right">
            <div className="text-base font-semibold text-slate-800">1,284</div>
            <div className="text-[10px] text-slate-500">12.4 GB</div>
          </div>
        </div>
      </button>

      {/* Library group */}
      <div className="admin-card rounded-2xl p-3">
        <div className="flex items-center justify-between px-2 pb-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
            Library
          </span>
          <button
            className="flex h-6 w-6 items-center justify-center rounded-md text-slate-500 hover:bg-white/60"
            title="New folder"
          >
            <FolderPlus className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="space-y-1">
          {LIBRARY_FOLDERS.map((f) => (
            <FolderRow
              key={f.key}
              folder={f}
              active={folder === f.key}
              onClick={() => setFolder(f.key)}
              showBar
            />
          ))}
        </div>
      </div>

      {/* System group */}
      <div className="admin-card rounded-2xl p-3">
        <div className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
          System
        </div>
        <div className="space-y-1">
          {SYSTEM_FOLDERS.map((f) => (
            <FolderRow
              key={f.key}
              folder={f}
              active={folder === f.key}
              onClick={() => setFolder(f.key)}
            />
          ))}
        </div>
      </div>

      {/* Storage card */}
      <div className="admin-card rounded-2xl p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
              <HardDrive className="h-3.5 w-3.5" />
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Storage
            </span>
          </div>
          <span className="rounded-md bg-blue-100 px-2 py-0.5 text-[10px] font-semibold text-blue-600">
            62%
          </span>
        </div>

        <div className="mt-3 text-sm font-semibold text-slate-800">
          12.4 <span className="text-xs font-normal text-slate-500">GB</span>
          <span className="text-xs font-normal text-slate-400"> / 20 GB</span>
        </div>

        {/* Stacked breakdown bar */}
        <div className="mt-2 flex h-2 w-full rounded-full bg-white/60 overflow-hidden">
          <div className="h-full bg-blue-500" style={{ width: "49%" }} />
          <div className="h-full bg-purple-500" style={{ width: "9.5%" }} />
          <div className="h-full bg-amber-500" style={{ width: "2.5%" }} />
          <div className="h-full bg-slate-300" style={{ width: "1%" }} />
        </div>

        <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500">
          <Legend color="bg-blue-500" label="Products" />
          <Legend color="bg-purple-500" label="Coll" />
          <Legend color="bg-amber-500" label="CMS" />
        </div>

        <button className="mt-3 w-full flex items-center justify-center gap-1.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white text-xs font-medium py-2 transition">
          <Zap className="h-3.5 w-3.5" />
          Upgrade plan
        </button>
      </div>
    </aside>
  );
}

function FolderRow({ folder: f, active, onClick, showBar }) {
  const Icon = f.icon;
  const tone = FOLDER_TONES[f.tone];
  return (
    <button
      onClick={onClick}
      className={`group w-full rounded-xl px-2 py-2 text-left transition ${
        active ? "admin-active" : "hover:bg-white/40"
      }`}
    >
      <div className="flex items-center gap-2.5">
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${tone.bg} ${tone.text}`}
        >
          <Icon className="h-4 w-4" strokeWidth={1.8} />
        </div>
        <div className="flex-1 min-w-0">
          <div
            className={`flex items-center justify-between gap-2 text-sm ${
              active ? "text-slate-800 font-semibold" : "text-slate-700 font-medium"
            }`}
          >
            <span className="truncate">{f.label}</span>
            <span
              className={`text-[11px] font-mono shrink-0 ${
                active ? "text-slate-600" : "text-slate-400"
              }`}
            >
              {f.count}
            </span>
          </div>
          {showBar && (
            <div className="mt-1 flex items-center gap-2">
              <div className="flex-1 h-1 rounded-full bg-white/60 overflow-hidden">
                <div
                  className={`h-full ${tone.bar}`}
                  style={{ width: `${f.pct}%` }}
                />
              </div>
              <span className="text-[10px] text-slate-400 shrink-0">
                {f.size}
              </span>
            </div>
          )}
        </div>
      </div>
    </button>
  );
}

function Legend({ color, label }) {
  return (
    <span className="flex items-center gap-1">
      <span className={`h-1.5 w-1.5 rounded-full ${color}`} />
      {label}
    </span>
  );
}

function DropZone({ onClick }) {
  const [over, setOver] = useState(false);
  return (
    <div
      onClick={onClick}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        onClick?.();
      }}
      className={`mb-4 rounded-2xl border-2 border-dashed transition cursor-pointer ${
        over
          ? "border-blue-500 bg-blue-50/40"
          : "border-white/80 bg-white/30 hover:bg-white/50"
      }`}
    >
      <div className="flex flex-col sm:flex-row items-center gap-4 p-5">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
            over ? "bg-blue-500 text-white" : "bg-blue-100 text-blue-600"
          }`}
        >
          <Upload className="h-5 w-5" />
        </div>
        <div className="flex-1 text-center sm:text-left">
          <div className="text-sm font-semibold text-slate-800">
            {over
              ? "Drop files to upload"
              : "Drag images here or click to upload"}
          </div>
          <div className="text-xs text-slate-500">
            JPG, PNG, WEBP up to 10 MB · Bulk upload supported · Auto-routes to
            CDN
          </div>
        </div>
        <button className="admin-glass rounded-xl px-4 py-2 text-sm font-medium text-slate-700 hover:bg-white/80">
          Browse
        </button>
      </div>
    </div>
  );
}

function AssetCard({ asset: m, size, selected, onToggle, onOpen }) {
  const showInfo = size !== "sm";
  return (
    <div
      className={`admin-card rounded-2xl overflow-hidden flex flex-col group cursor-pointer transition ${
        selected ? "ring-2 ring-blue-500" : ""
      }`}
      onClick={onOpen}
    >
      <div
        className={`aspect-square bg-gradient-to-br ${m.tone} relative flex items-center justify-center`}
      >
        <ImageIcon className="h-8 w-8 text-white/70" />

        {/* Select */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggle();
          }}
          className={`absolute left-2 top-2 flex h-6 w-6 items-center justify-center rounded-md transition ${
            selected
              ? "bg-blue-500 text-white"
              : "bg-white/70 backdrop-blur text-slate-500 opacity-0 group-hover:opacity-100 hover:bg-white"
          }`}
        >
          {selected && <CheckCircle2 className="h-4 w-4" strokeWidth={3} />}
        </button>

        {/* Type */}
        {size !== "sm" && (
          <span
            className={`absolute right-2 top-2 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${TYPE_STYLE[m.type]}`}
          >
            {TYPE_LABEL[m.type]}
          </span>
        )}

        {/* Format + Dim */}
        {size === "lg" && (
          <div className="absolute left-2 bottom-2 flex items-center gap-1">
            <span className="rounded-md bg-white/80 backdrop-blur px-1.5 py-0.5 text-[10px] font-mono font-semibold text-slate-700">
              {m.format}
            </span>
            <span className="rounded-md bg-white/80 backdrop-blur px-1.5 py-0.5 text-[10px] font-mono text-slate-600">
              {m.dim}
            </span>
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-slate-900/30 opacity-0 group-hover:opacity-100 transition flex items-end justify-end p-2 gap-1">
          <IconBtn Icon={Copy} title="Copy CDN URL" stop />
          <IconBtn Icon={Download} title="Download" stop />
          <IconBtn Icon={Trash2} title="Delete" stop tone="red" />
        </div>
      </div>

      {showInfo && (
        <div className="p-3">
          <div className="flex items-start justify-between gap-1">
            <div className="text-xs font-mono font-semibold text-slate-800 truncate flex-1">
              {m.sku}
            </div>
            <span
              onClick={(e) => e.stopPropagation()}
              className="-mr-1 -mt-0.5"
            >
              <Popover>
                <PopoverTrigger asChild>
                  <button className="flex h-6 w-6 items-center justify-center rounded-md text-slate-500 hover:bg-white/60">
                    <MoreVertical className="h-3.5 w-3.5" />
                  </button>
                </PopoverTrigger>
                <PopoverContent
                  align="end"
                  sideOffset={4}
                  className="w-44 p-1 admin-card rounded-xl border-0 !bg-transparent"
                >
                  <MenuRow icon={Eye} label="Preview" />
                  <MenuRow icon={Copy} label="Copy CDN URL" />
                  <MenuRow icon={Download} label="Download" />
                  <MenuRow icon={Replace} label="Replace" />
                  <MenuRow icon={Pencil} label="Rename" />
                  <div className="my-1 h-px bg-white/60" />
                  <MenuRow icon={Trash2} label="Delete" tone="red" />
                </PopoverContent>
              </Popover>
            </span>
          </div>
          <div className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500">
            <HardDrive className="h-3 w-3" />
            {m.size}
            <span className="text-slate-300">·</span>
            <span>{m.dim}</span>
          </div>
        </div>
      )}
    </div>
  );
}

function IconBtn({ Icon, title, stop, tone }) {
  const cls =
    tone === "red"
      ? "text-red-600 hover:bg-white"
      : "text-slate-700 hover:bg-white";
  return (
    <button
      onClick={(e) => stop && e.stopPropagation()}
      title={title}
      className={`flex h-7 w-7 items-center justify-center rounded-lg bg-white/80 backdrop-blur transition ${cls}`}
    >
      <Icon className="h-3.5 w-3.5" />
    </button>
  );
}

function MenuRow({ icon: Icon, label, tone }) {
  return (
    <button
      className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition ${
        tone === "red"
          ? "text-red-600 hover:bg-red-50"
          : "text-slate-700 hover:bg-white/60"
      }`}
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}

function DetailDrawer({ asset: m, onClose }) {
  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-sm"
      />
      <aside className="fixed inset-y-0 right-0 z-50 w-[420px] max-w-[94vw] admin-bg shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <h3 className="text-base font-semibold text-slate-800">
            Asset details
          </h3>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-white/60"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Preview */}
        <div className="px-5">
          <div
            className={`aspect-square rounded-2xl bg-gradient-to-br ${m.tone} flex items-center justify-center ring-1 ring-white/60`}
          >
            <ImageIcon className="h-16 w-16 text-white/70" />
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 pb-5 pt-4 no-scrollbar space-y-4">
          <div>
            <div className="text-base font-mono font-semibold text-slate-800">
              {m.sku}
            </div>
            <div className="mt-1 flex items-center gap-2">
              <span
                className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${TYPE_STYLE[m.type]}`}
              >
                {TYPE_LABEL[m.type]}
              </span>
              <span className="text-[11px] text-slate-500">
                Used in {m.usedIn} place{m.usedIn === 1 ? "" : "s"}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              CDN URL
            </label>
            <div className="flex items-center gap-1">
              <input
                readOnly
                value={`https://cdn.kuyersah.com/media/${m.sku.toLowerCase()}.${m.format.toLowerCase()}`}
                className="admin-glass flex-1 rounded-xl px-3 py-2 text-xs font-mono text-slate-700 outline-none truncate"
              />
              <button
                className="admin-glass flex h-9 w-9 items-center justify-center rounded-xl text-slate-700 hover:bg-white/80"
                title="Copy"
              >
                <Copy className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Meta label="Format" value={m.format} />
            <Meta label="Size" value={m.size} />
            <Meta label="Dimensions" value={m.dim} />
            <Meta label="Updated" value={m.updated} />
          </div>

          <div>
            <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Tags
            </label>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {m.tags.map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1 rounded-md bg-white/60 px-2 py-0.5 text-[11px] text-slate-600 ring-1 ring-white"
                >
                  <Tag className="h-3 w-3 text-slate-400" />
                  {t}
                </span>
              ))}
              <button className="rounded-md admin-glass px-2 py-0.5 text-[11px] text-slate-500 hover:bg-white/80">
                + Add
              </button>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="border-t border-white/60 p-4 grid grid-cols-2 gap-2">
          <button className="admin-glass flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-medium text-slate-700">
            <Replace className="h-4 w-4" /> Replace
          </button>
          <button className="flex items-center justify-center gap-2 rounded-xl bg-red-500 hover:bg-red-600 py-2.5 text-sm font-medium text-white">
            <Trash2 className="h-4 w-4" /> Delete
          </button>
        </div>
      </aside>
    </>
  );
}

function Meta({ label, value }) {
  return (
    <div className="rounded-xl bg-white/60 px-3 py-2 ring-1 ring-white">
      <div className="text-[10px] uppercase tracking-wider text-slate-400">
        {label}
      </div>
      <div className="text-xs font-semibold text-slate-800 mt-0.5 font-mono">
        {value}
      </div>
    </div>
  );
}

function BulkBar({ count, onClear }) {
  return (
    <div className="fixed inset-x-4 bottom-4 z-30 sm:left-auto sm:right-6 sm:bottom-6 animate-in slide-in-from-bottom-4 duration-300">
      <div className="admin-card rounded-2xl px-4 py-3 flex items-center gap-3 shadow-xl">
        <button
          onClick={onClear}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-white/60"
          title="Clear selection"
        >
          <X className="h-4 w-4" />
        </button>
        <div className="text-sm font-semibold text-slate-800 mr-2">
          {count} selected
        </div>
        <div className="flex items-center gap-1 sm:gap-1.5">
          <BulkAction icon={Download} label="Download" />
          <BulkAction icon={FolderPlus} label="Move" />
          <BulkAction icon={Tag} label="Tag" />
          <BulkAction icon={Trash2} label="Delete" tone="red" />
        </div>
      </div>
    </div>
  );
}

function BulkAction({ icon: Icon, label, tone }) {
  return (
    <button
      className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition ${
        tone === "red"
          ? "text-red-600 hover:bg-red-50"
          : "text-slate-700 hover:bg-white/60"
      }`}
    >
      <Icon className="h-3.5 w-3.5" />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

function Pagination({ page, setPage, total, perPage }) {
  const pages = Math.ceil(total / perPage);
  const showing = `${(page - 1) * perPage + 1}–${Math.min(
    page * perPage,
    total
  )} of ${total}`;
  const nums = Array.from({ length: Math.min(pages, 5) }, (_, i) => i + 1);
  return (
    <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
      <div className="text-xs text-slate-500">Showing {showing}</div>
      <div className="admin-card rounded-2xl p-1 flex items-center">
        <button
          onClick={() => setPage(Math.max(1, page - 1))}
          disabled={page === 1}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 hover:bg-white/60 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        {nums.map((n) => (
          <button
            key={n}
            onClick={() => setPage(n)}
            className={`flex h-8 min-w-[32px] items-center justify-center rounded-lg px-2 text-xs font-medium transition ${
              page === n
                ? "admin-active text-slate-800"
                : "text-slate-600 hover:bg-white/60"
            }`}
          >
            {n}
          </button>
        ))}
        {pages > 5 && <span className="px-2 text-slate-400 text-xs">…</span>}
        <button
          onClick={() => setPage(Math.min(pages, page + 1))}
          disabled={page === pages}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 hover:bg-white/60 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function Kpi({ label, value, tone, icon: Icon, sub }) {
  const toneMap = {
    blue: { num: "text-blue-600", iconBg: "bg-blue-100 text-blue-600" },
    emerald: {
      num: "text-emerald-600",
      iconBg: "bg-emerald-100 text-emerald-600",
    },
    amber: { num: "text-amber-600", iconBg: "bg-amber-100 text-amber-600" },
    red: { num: "text-red-600", iconBg: "bg-red-100 text-red-600" },
    slate: { num: "text-slate-800", iconBg: "bg-slate-100 text-slate-600" },
  };
  const t = toneMap[tone] || toneMap.slate;
  return (
    <div className="admin-card rounded-2xl p-4 sm:p-5 flex items-start gap-4">
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${t.iconBg}`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
          {label}
        </div>
        <div className={`mt-0.5 text-2xl sm:text-3xl font-semibold ${t.num}`}>
          {value}
        </div>
        {sub}
      </div>
    </div>
  );
}
