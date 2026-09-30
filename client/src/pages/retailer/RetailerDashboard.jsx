import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FileText,
  Clock,
  ReceiptText,
  CheckCircle2,
  ArrowRight,
  ShoppingBag,
  UserRound,
  AlertTriangle,
  UploadCloud,
  Gem,
  ChevronRight,
  MessageCircle,
} from "lucide-react";
import { toast } from "sonner";
import { retailerProfileApi } from "../../api/retailerProfile";
import { publicCatalogueApi } from "../../api/publicCatalogue";
import { useBasket } from "../../context/BasketContext";
import { useSiteSettings } from "../../context/SiteSettingsContext";
import CatalogueProductCard from "../../components/catalogue/CatalogueProductCard";
import { Ornament } from "../../components/home/SectionHead";
import {
  useCarousel,
  CarouselArrows,
  CarouselTrack,
} from "../../components/home/HomeCarousel";
import {
  AccountChip,
  CardHead,
  EmptyState,
  ErrorState,
  Skel,
  BTN,
} from "../../components/portal/PortalUi";
import { StatusPill, fmtDate } from "./_enquiryUi";

const ACCOUNT_BANNER = {
  KYC_PENDING: {
    tone: "amber",
    icon: UploadCloud,
    title: "Complete your KYC",
    desc: "Upload your KYC documents to unlock the wholesale catalogue and enquiry desk.",
    cta: { label: "Upload documents", to: "/kyc" },
  },
  UNDER_REVIEW: {
    tone: "amber",
    icon: Clock,
    title: "KYC under review",
    desc: "Your documents are with our team. Approvals are usually completed within 24 working hours.",
    cta: { label: "View status", to: "/kyc-status" },
  },
  RESUBMIT_REQUIRED: {
    tone: "rose",
    icon: AlertTriangle,
    title: "Re-upload required",
    desc: "We need one or more documents re-uploaded before your account can be approved.",
    cta: { label: "Re-upload", to: "/kyc" },
  },
  REJECTED: {
    tone: "rose",
    icon: AlertTriangle,
    title: "KYC not approved",
    desc: "Your application could not be approved. Contact our support desk for help.",
    cta: { label: "View status", to: "/kyc-status" },
  },
  SUSPENDED: {
    tone: "rose",
    icon: AlertTriangle,
    title: "Account suspended",
    desc: "Your account is currently suspended. Please contact our trade desk.",
    cta: { label: "View status", to: "/kyc-status" },
  },
};

const TONE = {
  amber: "bg-amber-50 ring-amber-200 text-amber-900",
  rose: "bg-rose-50 ring-rose-200 text-rose-900",
};
const TONE_ICON = {
  amber: "bg-amber-100 text-amber-700",
  rose: "bg-rose-100 text-rose-700",
};

/* -------------------------------------------------------------------------- */
/*  Pieces                                                                    */
/* -------------------------------------------------------------------------- */
function StatCard({ icon: Icon, value, label, hint, share, accent }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-line bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-gold/50 hover:shadow-[0_18px_38px_-20px_rgba(27,22,17,0.3)] sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <span
          className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
            accent
              ? "border-transparent bg-ink text-gold-bright"
              : "border-gold/35 bg-ivory text-gold group-hover:bg-gold group-hover:text-white"
          }`}
        >
          <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} />
        </span>
        {hint && (
          <span className="rounded-full bg-champagne px-2 py-0.5 text-[10.5px] font-medium text-muted-ink">
            {hint}
          </span>
        )}
      </div>
      <div className="mt-4 marcellus text-[30px] leading-none text-ink sm:text-[36px]">
        {value}
      </div>
      <div className="mt-2 text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted-ink sm:text-[11px]">
        {label}
      </div>
      {share != null && (
        <div className="mt-3 h-1 overflow-hidden rounded-full bg-champagne">
          <div
            className="h-full rounded-full bg-gradient-to-r from-gold-bright to-gold"
            style={{ width: `${Math.round(share * 100)}%` }}
          />
        </div>
      )}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <Skel className="h-[196px] rounded-[28px]" />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rounded-2xl border border-line bg-white p-5">
            <Skel className="h-10 w-10 rounded-full" />
            <Skel className="mt-4 h-8 w-14" />
            <Skel className="mt-3 h-3 w-24" />
          </div>
        ))}
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="rounded-2xl border border-line bg-white p-5">
          <Skel className="h-5 w-44" />
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="mt-5 flex items-center justify-between gap-3">
              <div className="space-y-2">
                <Skel className="h-3.5 w-32" />
                <Skel className="h-3 w-24" />
              </div>
              <Skel className="h-6 w-20 rounded-full" />
            </div>
          ))}
        </div>
        <Skel className="hidden h-72 rounded-2xl xl:block" />
      </div>
    </div>
  );
}

function RecentEnquiries({ recent }) {
  if (recent.length === 0) {
    return (
      <EmptyState
        compact
        icon={FileText}
        title="No enquiries yet"
        desc="Browse the catalogue, add designs to your basket and raise your first bulk enquiry."
        action={
          <Link to="/catalogue" className={BTN.gold}>
            Browse catalogue
            <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />
    );
  }

  return (
    <div>
      {/* Column heads (desktop) */}
      <div className="hidden grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,0.7fr)_minmax(0,1fr)_20px] gap-4 border-b border-line bg-ivory/60 px-6 py-2.5 text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted-ink md:grid">
        <span>Enquiry</span>
        <span>Raised on</span>
        <span>Items</span>
        <span>Status</span>
        <span />
      </div>
      <ul className="divide-y divide-line">
        {recent.map((e) => (
          <li key={e.id}>
            <Link
              to={`/portal/enquiries?open=${e.id}`}
              className="group flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-ivory sm:px-6 md:grid md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,0.7fr)_minmax(0,1fr)_20px] md:gap-4"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-champagne text-gold sm:flex">
                  <FileText className="h-4 w-4" strokeWidth={1.7} />
                </span>
                <div className="min-w-0">
                  <div className="truncate text-[13.5px] font-semibold text-ink">
                    {e.enquiryNumber}
                  </div>
                  <div className="mt-0.5 text-[11.5px] text-muted-ink md:hidden">
                    {e.itemCount} item{e.itemCount === 1 ? "" : "s"} · {fmtDate(e.createdAt)}
                  </div>
                </div>
              </div>
              <span className="hidden text-[13px] text-muted-ink md:block">
                {fmtDate(e.createdAt)}
              </span>
              <span className="hidden text-[13px] text-ink md:block">
                {e.itemCount} item{e.itemCount === 1 ? "" : "s"}
              </span>
              <span className="shrink-0">
                <StatusPill status={e.status} />
              </span>
              <ChevronRight className="hidden h-4 w-4 text-muted-ink/50 transition-transform group-hover:translate-x-0.5 group-hover:text-gold md:block" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function QuickActions({ basketCount, retailer }) {
  const { waLink } = useSiteSettings();
  const items = [
    {
      icon: Gem,
      title: "Browse catalogue",
      desc: "Explore the wholesale range",
      to: "/catalogue",
    },
    {
      icon: ShoppingBag,
      title: "Review basket",
      desc:
        basketCount > 0
          ? `${basketCount} design${basketCount === 1 ? "" : "s"} ready to send`
          : "Nothing added yet",
      to: "/portal/basket",
    },
    {
      icon: FileText,
      title: "My enquiries",
      desc: "Track status & quotations",
      to: "/portal/enquiries",
    },
    {
      icon: UserRound,
      title: "Business profile",
      desc: "Keep your details current",
      to: "/portal/profile",
    },
  ];
  return (
    <div className="rounded-2xl border border-line bg-white">
      <div className="px-5 pb-2 pt-5">
        <div className="text-[11px] font-medium uppercase tracking-[0.32em] text-gold">
          Quick actions
        </div>
      </div>
      <ul className="px-2 pb-2">
        {items.map((q) => (
          <li key={q.to}>
            <Link
              to={q.to}
              className="group flex min-h-[52px] items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-ivory"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/35 text-gold transition-colors group-hover:bg-gold group-hover:text-white">
                <q.icon className="h-4 w-4" strokeWidth={1.7} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13.5px] font-semibold text-ink">{q.title}</span>
                <span className="block truncate text-[11.5px] text-muted-ink">{q.desc}</span>
              </span>
              <ChevronRight className="h-4 w-4 text-muted-ink/40 transition-transform group-hover:translate-x-0.5 group-hover:text-gold" />
            </Link>
          </li>
        ))}
      </ul>
      <div className="border-t border-line p-4 lg:hidden">
        <a
          href={waLink(
            `Hello RP Gold trade desk, this is ${retailer.businessName || retailer.name}.`
          )}
          target="_blank"
          rel="noreferrer"
          className="flex h-10 items-center justify-center gap-2 rounded-full bg-emerald-50 text-[12.5px] font-semibold text-emerald-700 ring-1 ring-emerald-200 transition-colors hover:bg-emerald-100"
        >
          <MessageCircle className="h-4 w-4" />
          Chat with the trade desk
        </a>
      </div>
    </div>
  );
}

const RAIL_ITEM =
  "w-[calc((100%-12px)/1.7)] shrink-0 snap-start sm:w-[calc((100%-32px)/3)] xl:w-[calc((100%-48px)/4)]";

function NewDesignsRail() {
  const [state, setState] = useState({ loading: true, products: [], error: false });
  const { trackRef, edges, scroll } = useCarousel();

  useEffect(() => {
    let active = true;
    publicCatalogueApi
      .list({ sort: "newest", limit: 8 })
      .then((d) => active && setState({ loading: false, products: d?.data || [], error: false }))
      .catch(() => active && setState({ loading: false, products: [], error: true }));
    return () => {
      active = false;
    };
  }, []);

  if (!state.loading && (state.error || state.products.length === 0)) return null;

  return (
    <section className="rounded-[28px] border border-line bg-white p-5 sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-medium uppercase tracking-[0.32em] text-gold">
            Fresh from the atelier
          </div>
          <h2 className="mt-2 marcellus text-[24px] leading-tight text-ink sm:text-[28px]">
            New <span className="italic text-gold">designs</span>
          </h2>
          <Ornament className="mt-3" />
        </div>
        <div className="flex items-center gap-2">
          <Link to="/catalogue?sort=newest" className={BTN.line}>
            View all
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <div className="hidden sm:block">
            <CarouselArrows edges={edges} scroll={scroll} />
          </div>
        </div>
      </div>
      <div className="mt-6">
        <CarouselTrack trackRef={trackRef} gapClass="gap-3 sm:gap-4">
          {state.loading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className={RAIL_ITEM}>
                  <Skel className="aspect-[4/5] rounded-xl" />
                  <Skel className="mt-3 h-4 w-3/4" />
                  <Skel className="mt-2 h-3 w-1/2" />
                </div>
              ))
            : state.products.map((p) => (
                <div key={p.id} className={RAIL_ITEM}>
                  <CatalogueProductCard product={p} />
                </div>
              ))}
        </CarouselTrack>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */
export default function RetailerDashboard() {
  const { retailer } = useOutletContext();
  const { count: basketCount } = useBasket();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await retailerProfileApi.getDashboard();
        if (active) {
          setData(res);
          setFailed(false);
        }
      } catch (err) {
        toast.error(err?.message || "Could not load dashboard");
        if (active) setFailed(true);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [attempt]);

  if (loading) return <DashboardSkeleton />;

  const stats = data?.stats || {
    totalEnquiries: 0,
    pending: 0,
    quoted: 0,
    confirmed: 0,
  };
  const recent = data?.recentEnquiries || [];
  const firstName = retailer.name?.split(/\s+/)[0] || "there";
  const banner = ACCOUNT_BANNER[retailer.accountState];
  const total = stats.totalEnquiries || 0;
  const shareOf = (n) => (total > 0 ? Math.min(1, (n || 0) / total) : 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      {/* Welcome band */}
      <section className="relative overflow-hidden rounded-[28px] bg-ink px-6 py-8 text-white sm:px-9 sm:py-10">
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-gold/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-10 h-64 w-64 rounded-full bg-gold-bright/10 blur-3xl" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(45deg,#c9a35a_1px,transparent_1px),linear-gradient(-45deg,#c9a35a_1px,transparent_1px)] [background-size:26px_26px] [mask-image:linear-gradient(to_left,black,transparent_70%)]"
        />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[11px] font-medium uppercase tracking-[0.32em] text-gold-bright">
                Retailer portal
              </span>
              <span className="hidden lg:block">
                <AccountChip state={retailer.accountState} dark />
              </span>
            </div>
            <h1 className="mt-4 marcellus text-[30px] leading-[1.1] text-white sm:text-[40px]">
              Welcome back,{" "}
              <span className="italic text-gold-bright">{firstName}</span>
            </h1>
            <p className="mt-2.5 max-w-lg text-[13.5px] leading-relaxed text-white/60 sm:text-[14px]">
              <span className="text-white/85">{retailer.businessName}</span> · your wholesale
              account at a glance — enquiries, quotations and the latest designs.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link to="/catalogue" className={BTN.gold}>
              <Gem className="h-4 w-4" />
              Browse catalogue
            </Link>
            <Link
              to="/portal/basket"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-white/20 px-4 text-[13px] font-semibold text-white transition-colors hover:border-gold-bright hover:text-gold-bright"
            >
              <ShoppingBag className="h-4 w-4" />
              Basket
              {basketCount > 0 && (
                <span className="inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-gold-bright px-1.5 text-[10.5px] font-bold text-ink">
                  {basketCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </section>

      {/* Account banner (only when action is needed) */}
      {banner && (
        <div
          className={`flex flex-col gap-3 rounded-2xl p-4 ring-1 sm:flex-row sm:items-center sm:justify-between sm:p-5 ${
            TONE[banner.tone]
          }`}
        >
          <div className="flex items-start gap-3">
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                TONE_ICON[banner.tone]
              }`}
            >
              <banner.icon className="h-5 w-5" />
            </span>
            <div>
              <div className="text-[14px] font-semibold">{banner.title}</div>
              <div className="mt-0.5 text-[12.5px] opacity-85">{banner.desc}</div>
            </div>
          </div>
          <Link
            to={banner.cta.to}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-ink px-5 text-[12.5px] font-semibold text-white transition-colors hover:bg-ink-soft"
          >
            {banner.cta.label}
            <ArrowRight className="h-3.5 w-3.5 text-gold-bright" />
          </Link>
        </div>
      )}

      {failed && !data ? (
        <div className="rounded-2xl border border-line bg-white">
          <ErrorState
            title="Dashboard unavailable"
            desc="We couldn't load your enquiry summary. Your account and basket are unaffected."
            onRetry={() => {
              setLoading(true);
              setAttempt((a) => a + 1);
            }}
          />
        </div>
      ) : (
        <>
          {/* KPIs */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <StatCard icon={FileText} value={total} label="Total enquiries" hint="All time" accent />
            <StatCard
              icon={Clock}
              value={stats.pending}
              label="In progress"
              share={shareOf(stats.pending)}
            />
            <StatCard
              icon={ReceiptText}
              value={stats.quoted}
              label="Quoted"
              share={shareOf(stats.quoted)}
            />
            <StatCard
              icon={CheckCircle2}
              value={stats.confirmed}
              label="Confirmed"
              share={shareOf(stats.confirmed)}
            />
          </div>

          {/* Recent + quick actions */}
          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
            <section className="overflow-hidden rounded-2xl border border-line bg-white">
              <CardHead
                icon={FileText}
                title="Recent enquiries"
                desc="Your latest requests to the trade desk"
                right={
                  recent.length > 0 && (
                    <Link
                      to="/portal/enquiries"
                      className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full px-3 text-[12.5px] font-semibold text-gold transition-colors hover:bg-ivory hover:text-ink"
                    >
                      View all
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )
                }
              />
              <RecentEnquiries recent={recent} />
            </section>
            <QuickActions basketCount={basketCount} retailer={retailer} />
          </div>
        </>
      )}

      {/* New designs rail — hidden when empty or the API fails */}
      <NewDesignsRail />
    </motion.div>
  );
}
