import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Clock,
  XCircle,
  AlertTriangle,
  UploadCloud,
  Ban,
  ArrowRight,
  Eye,
  FileText,
  LifeBuoy,
} from "lucide-react";
import { toast } from "sonner";
import RetailerShell, { RetailerLoader } from "./RetailerShell";
import { retailerKycApi } from "../../api/retailerKyc";

const TONES = {
  amber: {
    ring: "ring-amber-200",
    glow: "bg-amber-300/35",
    accent: "from-amber-400 via-amber-500 to-amber-600",
    chip: "bg-amber-100 text-amber-800 ring-1 ring-amber-200/80",
    iconTile: "from-amber-400 via-amber-500 to-amber-600 shadow-amber-500/35",
    note: "bg-amber-50/80 ring-amber-200",
  },
  emerald: {
    ring: "ring-emerald-200",
    glow: "bg-emerald-300/35",
    accent: "from-emerald-400 via-emerald-500 to-emerald-600",
    chip: "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200/80",
    iconTile:
      "from-emerald-400 via-emerald-500 to-emerald-600 shadow-emerald-500/35",
    note: "bg-emerald-50/80 ring-emerald-200",
  },
  rose: {
    ring: "ring-rose-200",
    glow: "bg-rose-300/35",
    accent: "from-rose-400 via-rose-500 to-rose-600",
    chip: "bg-rose-100 text-rose-800 ring-1 ring-rose-200/80",
    iconTile: "from-rose-400 via-rose-500 to-rose-600 shadow-rose-500/35",
    note: "bg-rose-50/80 ring-rose-200",
  },
};

const STATUS_UI = {
  KYC_PENDING: {
    tone: "amber",
    icon: UploadCloud,
    label: "Documents Pending",
    title: "Upload your KYC documents",
    desc: "Your email is verified. Upload your four KYC documents to send your account for approval.",
    cta: { label: "Upload Documents", to: "/kyc" },
  },
  UNDER_REVIEW: {
    tone: "amber",
    icon: Clock,
    label: "Pending Approval",
    title: "Your KYC is under review",
    desc: "Thank you — your documents have been submitted. Our team reviews submissions within 24 working hours and will email you the moment a decision is made.",
  },
  APPROVED: {
    tone: "emerald",
    icon: CheckCircle2,
    label: "Approved",
    title: "Your account is approved",
    desc: "Your KYC has been verified. You now have full access to your retailer portal, the wholesale catalogue and the enquiry desk.",
    cta: { label: "Go to my dashboard", to: "/portal/dashboard" },
  },
  REJECTED: {
    tone: "rose",
    icon: XCircle,
    label: "Rejected",
    title: "Your KYC could not be approved",
    desc: "After review, your application was not approved. See the reason below — contact our support desk if you believe this is a mistake.",
  },
  RESUBMIT_REQUIRED: {
    tone: "amber",
    icon: AlertTriangle,
    label: "Resubmission Required",
    title: "Re-upload required",
    desc: "We need you to re-upload one or more documents before we can approve your account. See the note below.",
    cta: { label: "Re-upload Documents", to: "/kyc" },
  },
  SUSPENDED: {
    tone: "rose",
    icon: Ban,
    label: "Suspended",
    title: "Your account is suspended",
    desc: "Your account has been suspended. Please contact our support desk for assistance.",
  },
};

function fmtDate(d) {
  if (!d) return null;
  return new Date(d).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function KycStatus() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    retailerKycApi
      .status()
      .then((res) => setData(res.data))
      .catch((err) => {
        if (err.status === 401) {
          navigate("/login", { replace: true });
          return;
        }
        toast.error(err.message || "Could not load status");
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  if (loading) return <RetailerLoader />;
  if (!data) return null;

  const { retailer, documents } = data;
  const ui = STATUS_UI[retailer.kycStage] || STATUS_UI.KYC_PENDING;
  const tone = TONES[ui.tone];
  const Icon = ui.icon;
  const uploadedDocs = documents.filter((d) => d.uploaded);

  // Onboarding tracker state
  const steps = [
    { label: "Account created", done: true },
    { label: "Email verified", done: retailer.isVerifiedEmail },
    {
      label: "KYC documents submitted",
      done: Boolean(retailer.kycSubmittedAt),
      active: retailer.kycStage === "KYC_PENDING",
    },
    {
      label: "Admin approval",
      done: retailer.kycStage === "APPROVED",
      failed:
        retailer.kycStage === "REJECTED" ||
        retailer.kycStage === "RESUBMIT_REQUIRED",
      active: retailer.kycStage === "UNDER_REVIEW",
    },
  ];
  const doneCount = steps.filter((s) => s.done).length;

  return (
    <RetailerShell retailer={retailer}>
      {/* Heading */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-7"
      >
        <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-700">
          Step 3 of 3 · Application Status
        </div>
        <h1 className="mt-2 marcellus text-[28px] sm:text-4xl text-slate-900 leading-[1.15]">
          KYC <span className="gold-shimmer italic">status tracking</span>
        </h1>
        <p className="mt-2.5 text-[13.5px] text-slate-600 leading-relaxed max-w-xl">
          Track every stage of your onboarding here. We'll email you the moment
          your account status changes.
        </p>
      </motion.div>

      {/* Onboarding tracker */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="gold-edge mb-5 rounded-2xl bg-white/80 backdrop-blur p-5 sm:p-6"
      >
        <div className="flex items-center justify-between">
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
            Your onboarding journey
          </div>
          <div className="rounded-full bg-amber-50 ring-1 ring-amber-200/80 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
            {doneCount} / {steps.length} done
          </div>
        </div>

        <ol className="mt-5">
          {steps.map((s, i) => {
            const isLast = i === steps.length - 1;
            const statusText = s.done
              ? "Completed"
              : s.failed
                ? "Action needed"
                : s.active
                  ? "In progress"
                  : "Pending";
            return (
              <li key={i} className="relative flex gap-4 pb-5 last:pb-0">
                {/* connector line */}
                {!isLast && (
                  <span
                    className={`absolute left-[15px] top-8 -bottom-0.5 w-[2px] rounded-full ${
                      s.done ? "bg-emerald-300" : "bg-slate-200"
                    }`}
                  />
                )}
                {/* dot */}
                <div
                  className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                    s.done
                      ? "bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-md shadow-emerald-500/30"
                      : s.failed
                        ? "bg-gradient-to-br from-rose-400 to-rose-600 text-white shadow-md shadow-rose-500/30"
                        : s.active
                          ? "bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-md shadow-amber-500/30"
                          : "bg-white ring-1 ring-slate-200 text-slate-400"
                  }`}
                >
                  {s.done ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : s.failed ? (
                    <XCircle className="h-4 w-4" />
                  ) : s.active ? (
                    <span className="h-2 w-2 rounded-full bg-white blink-dot" />
                  ) : (
                    i + 1
                  )}
                </div>
                {/* label */}
                <div className="flex min-w-0 flex-1 items-center justify-between gap-3 pt-1">
                  <span
                    className={`text-[13.5px] ${
                      s.done
                        ? "text-slate-800 font-semibold"
                        : s.failed
                          ? "text-rose-700 font-semibold"
                          : s.active
                            ? "text-amber-800 font-semibold"
                            : "text-slate-500"
                    }`}
                  >
                    {s.label}
                  </span>
                  <span
                    className={`shrink-0 rounded-md px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide ${
                      s.done
                        ? "bg-emerald-50 text-emerald-600"
                        : s.failed
                          ? "bg-rose-50 text-rose-600"
                          : s.active
                            ? "bg-amber-50 text-amber-700"
                            : "bg-slate-50 text-slate-400"
                    }`}
                  >
                    {statusText}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      </motion.div>

      {/* Status hero card */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12 }}
        className={`gold-edge relative overflow-hidden rounded-2xl bg-white/85 backdrop-blur ring-1 ${tone.ring}`}
      >
        {/* tone accent strip */}
        <div
          className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${tone.accent}`}
        />
        {/* soft tonal glow */}
        <div
          className={`pointer-events-none absolute -top-20 -right-16 h-52 w-52 rounded-full blur-3xl ${tone.glow}`}
        />

        <div className="relative p-6 sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <div
              className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg ${tone.iconTile}`}
            >
              <Icon className="h-8 w-8" />
            </div>

            <div className="min-w-0 flex-1">
              <span
                className={`inline-flex items-center rounded-full px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.14em] ${tone.chip}`}
              >
                {ui.label}
              </span>
              <h2 className="mt-2.5 marcellus text-[22px] sm:text-[26px] text-slate-900 leading-tight">
                {ui.title}
              </h2>
              <p className="mt-2 text-[13.5px] text-slate-600 leading-relaxed">
                {ui.desc}
              </p>

              {/* Reason note for rejected / resubmit */}
              {(retailer.kycStage === "REJECTED" ||
                retailer.kycStage === "RESUBMIT_REQUIRED") &&
                retailer.rejectionReason && (
                  <div
                    className={`mt-4 rounded-xl ring-1 px-4 py-3 ${tone.note}`}
                  >
                    <div className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-500">
                      <AlertTriangle className="h-3 w-3" />
                      Reason from reviewer
                    </div>
                    <p className="mt-1 text-[13px] text-slate-700 leading-relaxed">
                      {retailer.rejectionReason}
                    </p>
                  </div>
                )}

              {/* Timeline meta */}
              {(retailer.kycSubmittedAt || retailer.kycReviewedAt) && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {retailer.kycSubmittedAt && (
                    <MetaPill
                      label="Submitted"
                      value={fmtDate(retailer.kycSubmittedAt)}
                    />
                  )}
                  {retailer.kycReviewedAt && (
                    <MetaPill
                      label="Reviewed"
                      value={fmtDate(retailer.kycReviewedAt)}
                    />
                  )}
                </div>
              )}

              {ui.cta && (
                <Link
                  to={ui.cta.to}
                  className="btn-gold mt-5 inline-flex items-center gap-2 rounded-xl px-5 py-3 text-[13.5px] font-semibold text-white"
                >
                  {ui.cta.label}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Uploaded documents */}
      {uploadedDocs.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
          className="mt-6"
        >
          <div className="flex items-center gap-2 mb-3">
            <FileText className="h-3.5 w-3.5 text-amber-700" />
            <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500">
              Submitted documents · {uploadedDocs.length}
            </div>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {uploadedDocs.map((d) => (
              <div
                key={d.type}
                className="group flex items-center gap-3 rounded-xl bg-white/85 backdrop-blur ring-1 ring-slate-200 px-3.5 py-3 transition-all hover:ring-amber-300 hover:shadow-sm"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-100 to-emerald-200 text-emerald-700">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[12.5px] font-semibold text-slate-800">
                    {d.label}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {d.fileName}
                  </div>
                </div>
                {d.url && (
                  <a
                    href={d.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-50 ring-1 ring-slate-200 px-2.5 py-1.5 text-[11.5px] font-semibold text-slate-600 transition-colors hover:ring-amber-300 hover:text-amber-700 shrink-0"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View
                  </a>
                )}
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Support footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.24 }}
        className="mt-6 flex items-center gap-3 rounded-xl bg-white/60 backdrop-blur ring-1 ring-slate-200 px-4 py-3"
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
          <LifeBuoy className="h-4 w-4" />
        </div>
        <p className="text-[12.5px] text-slate-600 leading-relaxed">
          Questions about your application? Email{" "}
          <a
            href="mailto:support@rpgold.com"
            className="font-semibold text-amber-700 hover:underline"
          >
            support@rpgold.com
          </a>{" "}
          — we're glad to help.
        </p>
      </motion.div>
    </RetailerShell>
  );
}

function MetaPill({ label, value }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 ring-1 ring-slate-200 px-3 py-1.5 text-[11.5px] text-slate-500">
      <Clock className="h-3 w-3 text-slate-400" />
      {label}:{" "}
      <span className="font-semibold text-slate-700">{value}</span>
    </span>
  );
}
