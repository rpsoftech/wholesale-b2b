import { useEffect, useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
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
  ShieldCheck,
  UploadCloud,
} from "lucide-react";
import { toast } from "sonner";
import { retailerProfileApi } from "../../api/retailerProfile";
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
  amber: "bg-amber-50 ring-amber-200 text-amber-800",
  rose: "bg-rose-50 ring-rose-200 text-rose-800",
};

function StatCard({ icon: Icon, value, label, tint }) {
  return (
    <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-200 sm:p-5">
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-xl ${tint}`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div className="mt-3 text-2xl font-semibold text-slate-900 sm:text-[28px]">
        {value}
      </div>
      <div className="mt-0.5 text-[12.5px] text-slate-500">{label}</div>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="space-y-5">
      <div className="h-20 animate-pulse rounded-2xl bg-slate-200/70" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-32 animate-pulse rounded-2xl bg-slate-200/70"
          />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-2xl bg-slate-200/70" />
    </div>
  );
}

export default function RetailerDashboard() {
  const { retailer } = useOutletContext();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await retailerProfileApi.getDashboard();
        if (active) setData(res);
      } catch (err) {
        toast.error(err?.message || "Could not load dashboard");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <Skeleton />;

  const stats = data?.stats || {
    totalEnquiries: 0,
    pending: 0,
    quoted: 0,
    confirmed: 0,
  };
  const recent = data?.recentEnquiries || [];
  const firstName = retailer.name?.split(/\s+/)[0] || "there";
  const banner = ACCOUNT_BANNER[retailer.accountState];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      {/* Greeting */}
      <div>
        <h1 className="marcellus text-[24px] leading-tight text-slate-900 sm:text-[30px]">
          Welcome back, {firstName}
        </h1>
        <p className="mt-1 text-[13.5px] text-slate-500">
          {retailer.businessName} · here's your wholesale account at a glance.
        </p>
      </div>

      {/* Account banner */}
      {banner ? (
        <div
          className={`flex flex-col gap-3 rounded-2xl p-4 ring-1 sm:flex-row sm:items-center sm:justify-between sm:p-5 ${
            TONE[banner.tone]
          }`}
        >
          <div className="flex items-start gap-3">
            <banner.icon className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <div className="text-[14px] font-semibold">{banner.title}</div>
              <div className="mt-0.5 text-[12.5px] opacity-90">
                {banner.desc}
              </div>
            </div>
          </div>
          <Link
            to={banner.cta.to}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-white px-4 py-2 text-[12.5px] font-semibold text-slate-800 ring-1 ring-black/5 transition-colors hover:bg-slate-50"
          >
            {banner.cta.label}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <div className="flex items-center gap-2.5 rounded-2xl bg-emerald-50 p-4 text-emerald-800 ring-1 ring-emerald-200">
          <ShieldCheck className="h-5 w-5 shrink-0" />
          <span className="text-[13px] font-medium">
            Your account is verified — full catalogue and enquiry access is
            active.
          </span>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          icon={FileText}
          value={stats.totalEnquiries}
          label="Total enquiries"
          tint="bg-slate-100 text-slate-700"
        />
        <StatCard
          icon={Clock}
          value={stats.pending}
          label="In progress"
          tint="bg-amber-50 text-amber-700"
        />
        <StatCard
          icon={ReceiptText}
          value={stats.quoted}
          label="Quoted"
          tint="bg-violet-50 text-violet-700"
        />
        <StatCard
          icon={CheckCircle2}
          value={stats.confirmed}
          label="Confirmed"
          tint="bg-emerald-50 text-emerald-700"
        />
      </div>

      {/* Recent enquiries */}
      <div className="rounded-2xl bg-white ring-1 ring-slate-200">
        <div className="flex items-center justify-between px-4 pt-4 sm:px-5 sm:pt-5">
          <h2 className="text-[14px] font-semibold text-slate-900">
            Recent enquiries
          </h2>
          <Link
            to="/portal/enquiries"
            className="inline-flex items-center gap-1 text-[12.5px] font-medium text-amber-700 hover:text-amber-800"
          >
            View all
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
              <FileText className="h-5 w-5 text-slate-400" />
            </div>
            <p className="mt-3 text-[13px] text-slate-500">
              No enquiries yet. Browse the catalogue and raise your first
              enquiry.
            </p>
            <button
              type="button"
              onClick={() => navigate("/catalogue")}
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 px-5 py-2.5 text-[13px] font-semibold text-slate-900 shadow-lg shadow-amber-500/25"
            >
              Browse catalogue
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <ul className="mt-2 divide-y divide-slate-100">
            {recent.map((e) => (
              <li key={e.id}>
                <Link
                  to={`/portal/enquiries?open=${e.id}`}
                  className="flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-slate-50 sm:px-5"
                >
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-semibold text-slate-900">
                      {e.enquiryNumber}
                    </div>
                    <div className="mt-0.5 text-[11.5px] text-slate-500">
                      {e.itemCount} item{e.itemCount === 1 ? "" : "s"} ·{" "}
                      {fmtDate(e.createdAt)}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <StatusPill status={e.status} />
                    <ArrowRight className="h-4 w-4 text-slate-300" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            icon: ShoppingBag,
            title: "Browse catalogue",
            desc: "Explore the wholesale range",
            to: "/catalogue",
          },
          {
            icon: FileText,
            title: "My enquiries",
            desc: "Track every request",
            to: "/portal/enquiries",
          },
          {
            icon: UserRound,
            title: "Profile",
            desc: "Update business details",
            to: "/portal/profile",
          },
        ].map((q) => (
          <Link
            key={q.to}
            to={q.to}
            className="group flex items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200 transition-all hover:-translate-y-0.5 hover:ring-amber-300"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 ring-1 ring-amber-200">
              <q.icon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <div className="text-[13.5px] font-semibold text-slate-900">
                {q.title}
              </div>
              <div className="text-[11.5px] text-slate-500">{q.desc}</div>
            </div>
            <ArrowRight className="ml-auto h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-amber-600" />
          </Link>
        ))}
      </div>
    </motion.div>
  );
}
