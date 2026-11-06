import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Download,
  RefreshCw,
  MapPin,
  Users,
  Store,
  Layers,
  Inbox,
  Clock,
  UserPlus,
  Gem,
  Lightbulb,
  AlertTriangle,
  Package,
} from "lucide-react";
import PageHeader from "../../components/AdminLayout/PageHeader.jsx";
import { adminAnalyticsApi } from "../../api/adminAnalytics";
import { cdnImg } from "../../utils/cdnImage";

const PERIODS = [
  { key: "7D", label: "7D", long: "last 7 days" },
  { key: "30D", label: "30D", long: "last 30 days" },
  { key: "90D", label: "90D", long: "last 90 days" },
  { key: "YTD", label: "YTD", long: "this year" },
];

const STATUS_LABEL = {
  PENDING: "Pending",
  IN_REVIEW: "In review",
  CONTACTED: "Contacted",
  QUOTED: "Quoted",
  NEGOTIATING: "Negotiating",
  CONFIRMED: "Confirmed",
  CLOSED: "Closed",
  CANCELLED: "Cancelled",
  REJECTED: "Rejected",
};
const STATUS_BAR = {
  PENDING: "bg-gold-bright",
  IN_REVIEW: "bg-ink",
  CONTACTED: "bg-sky-500",
  QUOTED: "bg-violet-500",
  NEGOTIATING: "bg-purple-500",
  CONFIRMED: "bg-emerald-500",
  CLOSED: "bg-emerald-700",
  CANCELLED: "bg-muted-ink/50",
  REJECTED: "bg-red-500",
};

const fmt = (n) => Number(n || 0).toLocaleString("en-IN");
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const shortDate = (ymd) => {
  const [, m, d] = ymd.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]}`;
};
const bucketLabel = (b) => (b.unit === "month" ? MONTHS[Number(b.start.slice(5, 7)) - 1] : shortDate(b.start));
const bucketTitle = (b) =>
  b.unit === "day" ? shortDate(b.start) : `${shortDate(b.start)} – ${shortDate(b.end)}`;
const initials = (s = "") =>
  s
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("") || "?";
const hours = (h) => {
  if (h == null) return "—";
  if (h < 1) return `${Math.max(1, Math.round(h * 60))} min`;
  if (h < 48) return `${h.toFixed(1)} hrs`;
  return `${(h / 24).toFixed(1)} days`;
};

export default function AnalyticsPage() {
  const [period, setPeriod] = useState("30D");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async (p) => {
    setLoading(true);
    setError(null);
    try {
      setData(await adminAnalyticsApi.get(p));
    } catch (err) {
      setError(err?.response?.data?.message || "Could not load analytics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(period);
  }, [period, load]);

  const periodLong = PERIODS.find((p) => p.key === period)?.long;
  const k = data?.kpis;

  return (
    <div>
      <PageHeader
        title="Analytics & Reports"
        subtitle="Live enquiry demand, pipeline health, team and regional activity."
        actions={
          <>
            <div className="admin-glass rounded-xl p-1 flex">
              {PERIODS.map((p) => (
                <button
                  key={p.key}
                  onClick={() => setPeriod(p.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                    period === p.key ? "admin-active text-ink" : "text-muted-ink hover:text-ink"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <button
              onClick={() => load(period)}
              disabled={loading}
              className="admin-glass flex h-10 w-10 items-center justify-center rounded-xl text-ink/80 hover:bg-white disabled:opacity-60"
              aria-label="Refresh"
              title="Refresh"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            <button
              onClick={() => data && exportCsv(data)}
              disabled={!data}
              className="admin-glass flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-ink/80 hover:bg-white disabled:opacity-60"
            >
              <Download className="h-4 w-4" /> Export
            </button>
          </>
        }
      />

      {error && !data ? (
        <div className="admin-card rounded-xl p-10 text-center">
          <AlertTriangle className="mx-auto h-8 w-8 text-red-500" />
          <p className="mt-3 text-sm font-medium text-ink">{error}</p>
          <button onClick={() => load(period)} className="btn-gold mt-4 rounded-xl px-4 py-2 text-sm">
            Try again
          </button>
        </div>
      ) : !data ? (
        <LoadingSkeleton />
      ) : (
        <div className={`transition-opacity ${loading ? "opacity-60" : ""}`}>
          {/* KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <Kpi label="Enquiries" value={fmt(k.enquiries)} cur={k.enquiries} prev={k.prevEnquiries} />
            <Kpi
              label="Conversion"
              value={`${k.conversion}%`}
              cur={k.conversion}
              prev={k.prevConversion}
              points
              hint={`${fmt(k.won)} confirmed of ${fmt(k.enquiries)}`}
            />
            <Kpi label="Active retailers" value={fmt(k.activeRetailers)} cur={k.activeRetailers} prev={k.prevActiveRetailers} absolute />
            <Kpi
              label="Pieces requested"
              value={fmt(k.pieces)}
              cur={k.pieces}
              prev={k.prevPieces}
              hint={`${fmt(k.designs)} different designs`}
            />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
            <MiniStat icon={Inbox} label="Open pipeline" value={fmt(k.openPipeline)} note="enquiries awaiting a decision" />
            <MiniStat
              icon={Clock}
              label="Avg first response"
              value={hours(k.avgResponseHours)}
              note={k.responded ? `across ${fmt(k.responded)} enquir${k.responded === 1 ? "y" : "ies"}` : "no staff updates yet"}
            />
            <MiniStat icon={UserPlus} label="New sign-ups" value={fmt(k.signups)} note={`vs ${fmt(k.prevSignups)} previous period`} />
            <MiniStat icon={Gem} label="Lost / rejected" value={fmt(k.lost)} note={`of ${fmt(k.enquiries)} enquiries ${periodLong}`} />
          </div>

          {/* Trend + funnel */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
            <Card title="Enquiry trend" aside={<Legend />} className="lg:col-span-2">
              <TrendChart trend={data.trend} />
            </Card>
            <Card title="Pipeline status" aside={<span className="text-xs text-muted-ink">{periodLong}</span>}>
              <Funnel funnel={data.funnel} total={k.enquiries} />
            </Card>
          </div>

          {/* Top products */}
          <Card
            title="Most requested designs"
            aside={<span className="text-xs text-muted-ink">by enquiries · {periodLong}</span>}
            className="mb-5"
          >
            <TopProducts rows={data.topProducts} />
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
            <Card title="Team performance" aside={<Users className="h-4 w-4 text-muted-ink/70" />}>
              <Team rows={data.team} />
            </Card>
            <Card title="Regional insights" aside={<MapPin className="h-4 w-4 text-muted-ink/70" />}>
              <Regions rows={data.regions} />
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card title="Top retailers" aside={<Store className="h-4 w-4 text-muted-ink/70" />}>
              <TopRetailers rows={data.topRetailers} />
            </Card>
            <Card title="Category mix" aside={<Layers className="h-4 w-4 text-muted-ink/70" />}>
              <Categories rows={data.categories} />
            </Card>
          </div>

          <Insight data={data} periodLong={periodLong} />
        </div>
      )}
    </div>
  );
}

/* ----------------------------------------------------------------------------
 * Building blocks
 * ------------------------------------------------------------------------- */

function Card({ title, aside, className = "", children }) {
  return (
    <div className={`admin-card rounded-xl ${className}`}>
      <div className="flex items-center justify-between gap-3 px-4 sm:px-6 pt-5 pb-3">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-ink/70">{title}</h3>
        {aside}
      </div>
      {children}
    </div>
  );
}

function Empty({ icon: Icon = Inbox, text }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 pb-8 pt-4 text-center">
      <Icon className="h-6 w-6 text-muted-ink/40" />
      <p className="text-sm text-muted-ink">{text}</p>
    </div>
  );
}

/** Change vs the previous period. `points` = percentage-point diff, `absolute` = +N. */
function Delta({ cur, prev, points, absolute }) {
  let text;
  let dir;
  if (cur === prev) {
    text = prev === 0 ? "" : "No change";
    dir = 0;
  } else if (points) {
    const d = Math.round((cur - prev) * 10) / 10;
    text = `${d > 0 ? "+" : ""}${d} pts`;
    dir = Math.sign(d);
  } else if (absolute || prev === 0) {
    const d = cur - prev;
    text = prev === 0 ? "New" : `${d > 0 ? "+" : ""}${fmt(d)}`;
    dir = Math.sign(d);
  } else {
    const d = Math.round(((cur - prev) / prev) * 1000) / 10;
    text = `${d > 0 ? "+" : ""}${d}%`;
    dir = Math.sign(d);
  }
  const Icon = dir > 0 ? TrendingUp : dir < 0 ? TrendingDown : Minus;
  const tone =
    dir > 0 ? "bg-emerald-100 text-emerald-700" : dir < 0 ? "bg-red-100 text-red-700" : "bg-ivory text-muted-ink";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${tone}`}
      title="Compared with the previous period"
    >
      <Icon className="h-3 w-3" />
      {text && <span>{text}</span>}
    </span>
  );
}

function Kpi({ label, value, cur, prev, points, absolute, hint }) {
  return (
    <div className="admin-card rounded-xl p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-ink/70">{label}</div>
        <Delta cur={cur} prev={prev} points={points} absolute={absolute} />
      </div>
      <div className="mt-2 text-xl sm:text-2xl font-semibold text-ink">{value}</div>
      <div className="mt-1 text-[11px] text-muted-ink">
        {hint || `${points ? `${prev}%` : fmt(prev)} previous period`}
      </div>
    </div>
  );
}

function MiniStat({ icon: Icon, label, value, note }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-line bg-white/70 px-4 py-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gold-pale/60 text-gold">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <div className="text-[11px] text-muted-ink">{label}</div>
        <div className="text-base font-semibold text-ink leading-tight">{value}</div>
        <div className="text-[10px] leading-snug text-muted-ink/80">{note}</div>
      </div>
    </div>
  );
}

function Legend() {
  return (
    <div className="flex items-center gap-3 text-[11px] text-muted-ink">
      <span className="inline-flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-sm bg-gold-bright" /> Enquiries
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-sm bg-emerald-600" /> Confirmed
      </span>
    </div>
  );
}

function TrendChart({ trend }) {
  const [hover, setHover] = useState(null);
  const max = Math.max(1, ...trend.map((b) => b.enquiries));
  const total = trend.reduce((s, b) => s + b.enquiries, 0);
  // Round the axis top to a friendly number.
  const top = max <= 4 ? max : Math.ceil(max / 5) * 5;
  const labelEvery = Math.ceil(trend.length / 8);

  if (!total) return <Empty text="No enquiries in this period yet." />;

  const active = hover != null ? trend[hover] : null;
  return (
    <div className="px-4 sm:px-6 pb-5">
      <div className="mb-2 h-5 text-xs text-muted-ink">
        {active ? (
          <span>
            <span className="font-semibold text-ink">{bucketTitle(active)}</span> · {fmt(active.enquiries)} enquiries ·{" "}
            {fmt(active.won)} confirmed
          </span>
        ) : (
          <span>Hover or tap a bar for details</span>
        )}
      </div>
      <div className="flex gap-2">
        <div className="flex h-44 flex-col justify-between py-0.5 text-right text-[10px] text-muted-ink/70">
          <span>{top}</span>
          <span>{Math.round(top / 2)}</span>
          <span>0</span>
        </div>
        <div className="relative flex-1">
          <div className="pointer-events-none absolute inset-0 flex flex-col justify-between">
            {[0, 1, 2].map((i) => (
              <div key={i} className="border-t border-dashed border-line" />
            ))}
          </div>
          <div className="relative flex h-44 items-end gap-[3px] sm:gap-1">
            {trend.map((b, i) => (
              <div
                key={b.start}
                className="group relative flex h-full flex-1 cursor-default items-end justify-center"
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onClick={() => setHover(i)}
              >
                <div
                  className={`relative w-full max-w-9 rounded-t-[3px] transition-colors ${
                    hover === i ? "bg-gold" : "bg-gold-bright/80"
                  }`}
                  style={{ height: `${(b.enquiries / top) * 100}%`, minHeight: b.enquiries ? 3 : 0 }}
                >
                  {b.won > 0 && (
                    <div
                      className="absolute inset-x-0 bottom-0 rounded-t-[3px] bg-emerald-600"
                      style={{ height: `${(b.won / b.enquiries) * 100}%` }}
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2 flex gap-[3px] sm:gap-1">
            {trend.map((b, i) => (
              <div key={b.start} className="flex-1 text-center text-[10px] text-muted-ink/80 whitespace-nowrap overflow-visible">
                {i % labelEvery === 0 ? bucketLabel(b) : ""}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Funnel({ funnel, total }) {
  const rows = funnel.filter((f) => f.count > 0);
  if (!rows.length) return <Empty text="No enquiries in this period." />;
  const max = Math.max(...rows.map((r) => r.count));
  return (
    <div className="space-y-3 px-4 sm:px-6 pb-5">
      {rows.map((r) => (
        <Link key={r.status} to={`/admin/enquiries?status=${r.status}`} className="block group">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-ink group-hover:text-gold">{STATUS_LABEL[r.status]}</span>
            <span className="text-muted-ink">
              <span className="font-semibold text-ink">{fmt(r.count)}</span> · {Math.round((r.count / total) * 100)}%
            </span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-ivory">
            <div className={`h-full rounded-full ${STATUS_BAR[r.status]}`} style={{ width: `${(r.count / max) * 100}%` }} />
          </div>
        </Link>
      ))}
    </div>
  );
}

function Thumb({ src, name }) {
  const [broken, setBroken] = useState(false);
  if (!src || broken) {
    return (
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-gold-pale to-champagne text-gold">
        <Package className="h-4 w-4" />
      </div>
    );
  }
  return (
    <img
      src={cdnImg(src, 120)}
      alt={name}
      loading="lazy"
      onError={() => setBroken(true)}
      className="h-11 w-11 shrink-0 rounded-lg object-cover ring-1 ring-line"
    />
  );
}

function ProductName({ p }) {
  const inner = (
    <>
      <div className="truncate text-sm font-semibold text-ink group-hover:text-gold">{p.name}</div>
      <div className="truncate text-[11px] text-muted-ink">
        <span className="font-mono">{p.sku}</span>
        {p.category && <> · {p.category}</>}
        {!p.slug && <> · no longer listed</>}
      </div>
    </>
  );
  return p.slug ? (
    <Link to={`/catalogue/${p.slug}`} target="_blank" className="group block min-w-0">
      {inner}
    </Link>
  ) : (
    <div className="min-w-0">{inner}</div>
  );
}

function TopProducts({ rows }) {
  if (!rows.length) return <Empty icon={Package} text="No designs were requested in this period." />;
  return (
    <>
      <div className="hidden md:block">
        <div className="grid grid-cols-[32px_2.4fr_1fr_1fr_1fr_1fr_1fr] gap-4 border-b border-line px-6 py-3 text-xs font-medium text-muted-ink/70">
          <span>#</span>
          <span>Design</span>
          <span>Enquiries</span>
          <span>Pieces</span>
          <span>Retailers</span>
          <span>Confirmed</span>
          <span>vs previous</span>
        </div>
        {rows.map((p) => (
          <div
            key={p.sku}
            className="grid grid-cols-[32px_2.4fr_1fr_1fr_1fr_1fr_1fr] items-center gap-4 border-b border-line px-6 py-3 last:border-b-0 hover:bg-ivory"
          >
            <span className="text-sm font-semibold text-muted-ink">{p.rank}</span>
            <div className="flex min-w-0 items-center gap-3">
              <Thumb src={p.image} name={p.name} />
              <ProductName p={p} />
            </div>
            <span className="text-sm font-semibold text-ink">{fmt(p.enquiries)}</span>
            <span className="text-sm text-ink/80">{fmt(p.pieces)}</span>
            <span className="text-sm text-ink/80">{fmt(p.retailers)}</span>
            <span className="text-sm text-ink/80">
              {fmt(p.won)} <span className="text-[11px] text-muted-ink">({p.conversion}%)</span>
            </span>
            <span>
              <Delta cur={p.enquiries} prev={p.prevEnquiries} />
            </span>
          </div>
        ))}
      </div>
      <div className="md:hidden">
        {rows.map((p) => (
          <div key={p.sku} className="flex items-center gap-3 border-b border-line px-4 py-3 last:border-b-0">
            <span className="w-4 text-sm font-semibold text-muted-ink/70">{p.rank}</span>
            <Thumb src={p.image} name={p.name} />
            <div className="min-w-0 flex-1">
              <ProductName p={p} />
              <div className="mt-0.5 text-[11px] text-muted-ink">
                {fmt(p.enquiries)} enq · {fmt(p.pieces)} pcs · {fmt(p.won)} confirmed
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function Team({ rows }) {
  if (!rows.length)
    return <Empty icon={Users} text="No staff has assigned or updated an enquiry in this period yet." />;
  return (
    <div className="space-y-4 px-4 sm:px-6 pb-5">
      {rows.map((r) => (
        <div key={r.id} className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold-pale text-xs font-semibold text-ink/80">
            {initials(r.name)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-sm font-semibold text-ink">{r.name}</span>
              <span className="shrink-0 text-[11px] text-muted-ink">
                {fmt(r.updates)} status update{r.updates === 1 ? "" : "s"}
              </span>
            </div>
            <div className="mt-1 flex items-center gap-2">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ivory">
                <div
                  className="h-full bg-gradient-to-r from-gold-bright to-gold"
                  style={{ width: `${r.conversion}%` }}
                />
              </div>
              <span className="shrink-0 text-[11px] text-muted-ink">
                {fmt(r.won)}/{fmt(r.handled)} won · {r.conversion}%
              </span>
            </div>
            <div className="mt-0.5 text-[10px] text-muted-ink/80">
              {fmt(r.handled)} handled · {fmt(r.assigned)} assigned · {fmt(r.lost)} lost
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function Regions({ rows }) {
  if (!rows.length) return <Empty icon={MapPin} text="No retailers yet." />;
  return (
    <div className="px-4 sm:px-6 pb-4">
      {rows.slice(0, 8).map((r) => (
        <div key={r.state} className="flex items-center justify-between gap-3 border-b border-line py-3 last:border-b-0">
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold text-ink">{r.state}</div>
            <div className="text-[11px] text-muted-ink">
              {fmt(r.retailers)} retailers · {fmt(r.activeRetailers)} active · {fmt(r.pieces)} pcs
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm font-semibold text-ink">
              {fmt(r.enquiries)} <span className="text-[11px] font-normal text-muted-ink">enq</span>
            </div>
            <Delta cur={r.enquiries} prev={r.prevEnquiries} />
          </div>
        </div>
      ))}
    </div>
  );
}

function TopRetailers({ rows }) {
  if (!rows.length) return <Empty icon={Store} text="No retailer enquiries in this period." />;
  const max = Math.max(...rows.map((r) => r.enquiries));
  return (
    <div className="px-4 sm:px-6 pb-4">
      {rows.map((r) => (
        <Link
          key={r.id}
          to={`/admin/retailers?review=${r.id}`}
          className="group flex items-center gap-3 border-b border-line py-3 last:border-b-0"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ink text-[11px] font-semibold text-gold-bright">
            {initials(r.businessName)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-sm font-semibold text-ink group-hover:text-gold">{r.businessName}</span>
              <span className="shrink-0 text-sm font-semibold text-ink">{fmt(r.enquiries)}</span>
            </div>
            <div className="mt-1 h-1 overflow-hidden rounded-full bg-ivory">
              <div className="h-full bg-gold-bright" style={{ width: `${(r.enquiries / max) * 100}%` }} />
            </div>
            <div className="mt-1 truncate text-[11px] text-muted-ink">
              {[r.city, r.state].filter(Boolean).join(", ") || "—"} · {fmt(r.pieces)} pcs · {fmt(r.won)} confirmed
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}

function Categories({ rows }) {
  if (!rows.length) return <Empty icon={Layers} text="No category demand in this period." />;
  const total = rows.reduce((s, r) => s + r.pieces, 0) || 1;
  return (
    <div className="space-y-3 px-4 sm:px-6 pb-5">
      {rows.map((r) => (
        <div key={r.category}>
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-ink">{r.category}</span>
            <span className="text-muted-ink">
              <span className="font-semibold text-ink">{fmt(r.pieces)} pcs</span> · {fmt(r.enquiries)} enq ·{" "}
              {Math.round((r.pieces / total) * 100)}%
            </span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-ivory">
            <div
              className="h-full rounded-full bg-gradient-to-r from-gold-bright to-gold"
              style={{ width: `${(r.pieces / total) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function Insight({ data, periodLong }) {
  const lines = useMemo(() => {
    const k = data.kpis;
    const out = [];
    if (!k.enquiries) {
      out.push(`No enquiries came in ${periodLong}. Try a longer period or share new arrivals with retailers.`);
      return out;
    }
    const top = data.topProducts[0];
    if (top) out.push(`${top.name} is the most requested design (${top.enquiries} enquiries, ${top.pieces} pcs).`);
    const region = data.regions.find((r) => r.enquiries > 0);
    if (region && region.state !== "Not specified")
      out.push(`${region.state} leads demand with ${region.enquiries} enquiries from ${region.activeRetailers} retailers.`);
    if (k.openPipeline) out.push(`${k.openPipeline} enquiries are still open — follow up to lift conversion.`);
    return out;
  }, [data, periodLong]);

  return (
    <div className="admin-card mt-5 flex items-start gap-4 rounded-xl p-5">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-gold-pale to-champagne">
        <Lightbulb className="h-6 w-6 text-gold" />
      </div>
      <div className="flex-1">
        <div className="text-sm font-semibold text-ink">Highlights · {periodLong}</div>
        <ul className="mt-1 space-y-0.5 text-xs text-muted-ink">
          {lines.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  const block = "animate-pulse rounded-xl bg-line/60";
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`${block} h-28`} />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className={`${block} h-72 lg:col-span-2`} />
        <div className={`${block} h-72`} />
      </div>
      <div className={`${block} h-80`} />
    </div>
  );
}

/* ----------------------------------------------------------------------------
 * CSV export — every section of the current report in one file.
 * ------------------------------------------------------------------------- */

function exportCsv(d) {
  const esc = (v) => {
    const s = v == null ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [];
  const section = (title, head, rows) => {
    lines.push(title, head.join(","), ...rows.map((r) => r.map(esc).join(",")), "");
  };
  const k = d.kpis;
  section("Summary", ["Metric", "This period", "Previous period"], [
    ["Enquiries", k.enquiries, k.prevEnquiries],
    ["Confirmed", k.won, ""],
    ["Conversion %", k.conversion, k.prevConversion],
    ["Active retailers", k.activeRetailers, k.prevActiveRetailers],
    ["Pieces requested", k.pieces, k.prevPieces],
    ["New sign-ups", k.signups, k.prevSignups],
    ["Open pipeline (now)", k.openPipeline, ""],
    ["Avg first response (hrs)", k.avgResponseHours ?? "", ""],
  ]);
  section("Trend", ["From", "To", "Enquiries", "Confirmed"], d.trend.map((b) => [b.start, b.end, b.enquiries, b.won]));
  section("Pipeline", ["Status", "Enquiries"], d.funnel.map((f) => [STATUS_LABEL[f.status], f.count]));
  section(
    "Most requested designs",
    ["Rank", "SKU", "Name", "Category", "Enquiries", "Pieces", "Retailers", "Confirmed", "Previous enquiries"],
    d.topProducts.map((p) => [p.rank, p.sku, p.name, p.category, p.enquiries, p.pieces, p.retailers, p.won, p.prevEnquiries]),
  );
  section(
    "Team",
    ["Name", "Email", "Handled", "Assigned", "Confirmed", "Lost", "Status updates", "Conversion %"],
    d.team.map((t) => [t.name, t.email, t.handled, t.assigned, t.won, t.lost, t.updates, t.conversion]),
  );
  section(
    "Regions",
    ["State", "Retailers", "Active retailers", "Enquiries", "Previous enquiries", "Confirmed", "Pieces"],
    d.regions.map((r) => [r.state, r.retailers, r.activeRetailers, r.enquiries, r.prevEnquiries, r.won, r.pieces]),
  );
  section(
    "Top retailers",
    ["Business", "Contact", "City", "State", "Enquiries", "Confirmed", "Pieces"],
    d.topRetailers.map((r) => [r.businessName, r.name, r.city, r.state, r.enquiries, r.won, r.pieces]),
  );
  section("Categories", ["Category", "Enquiries", "Pieces"], d.categories.map((c) => [c.category, c.enquiries, c.pieces]));

  const blob = new Blob(["﻿" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `rp-gold-analytics-${d.period}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
