import { useEffect, useState } from "react";
import { apiUrl } from "../../api/axios";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Check,
  Clock,
  XCircle,
  AlertTriangle,
  UploadCloud,
  Ban,
  ArrowRight,
  Eye,
  FileText,
  LifeBuoy,
  MessageCircle,
  Mail,
  Search,
  BellRing,
  Store,
  Sparkles,
  RefreshCw,
  CloudOff,
  X,
} from "lucide-react";
import { toast } from "sonner";
import RetailerShell, { RetailerLoader } from "./RetailerShell";
import { retailerKycApi } from "../../api/retailerKyc";
import { useSiteSettings } from "../../context/SiteSettingsContext";
import { Ornament } from "../../components/home/SectionHead";

const TONES = {
  amber: {
    ring: "ring-amber-200",
    glow: "bg-amber-300/35",
    accent: "from-amber-400 via-amber-500 to-amber-600",
    chip: "bg-amber-100 text-amber-800 ring-1 ring-amber-200/80",
    iconTile: "from-amber-400 via-amber-500 to-amber-600 shadow-amber-500/35",
    note: "bg-amber-50/80 ring-amber-200",
    soft: "bg-amber-50",
  },
  emerald: {
    ring: "ring-emerald-200",
    glow: "bg-emerald-300/35",
    accent: "from-emerald-400 via-emerald-500 to-emerald-600",
    chip: "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200/80",
    iconTile:
      "from-emerald-400 via-emerald-500 to-emerald-600 shadow-emerald-500/35",
    note: "bg-emerald-50/80 ring-emerald-200",
    soft: "bg-emerald-50",
  },
  rose: {
    ring: "ring-rose-200",
    glow: "bg-rose-300/35",
    accent: "from-rose-400 via-rose-500 to-rose-600",
    chip: "bg-rose-100 text-rose-800 ring-1 ring-rose-200/80",
    iconTile: "from-rose-400 via-rose-500 to-rose-600 shadow-rose-500/35",
    note: "bg-rose-50/80 ring-rose-200",
    soft: "bg-rose-50",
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

/** What the retailer should expect next, per stage. */
const NEXT_STEPS = {
  KYC_PENDING: [
    { icon: UploadCloud, title: "Upload four documents", text: "GST certificate, PAN card, business proof and a shop photo." },
    { icon: Search, title: "We verify them", text: "Our team checks your documents, usually within 24 working hours." },
    { icon: Store, title: "Start trading", text: "Browse the wholesale catalogue and send enquiries." },
  ],
  UNDER_REVIEW: [
    { icon: Search, title: "Verification in progress", text: "Our team is checking your documents right now." },
    { icon: BellRing, title: "You'll hear from us", text: "We email you the moment a decision is made — no need to keep checking." },
    { icon: Store, title: "Portal unlocks", text: "Once approved, your dashboard, catalogue pricing and enquiry desk open up." },
  ],
  APPROVED: [
    { icon: Store, title: "Explore the catalogue", text: "Browse every live design at wholesale." },
    { icon: Sparkles, title: "Build a basket", text: "Shortlist designs and send them as one enquiry." },
    { icon: MessageCircle, title: "Talk to our desk", text: "Track replies and quotes from your enquiries page." },
  ],
  RESUBMIT_REQUIRED: [
    { icon: FileText, title: "Read the reviewer's note", text: "It explains exactly which documents need attention." },
    { icon: UploadCloud, title: "Re-upload and submit", text: "Replace the documents and send them back for review." },
    { icon: Search, title: "Quick re-review", text: "We re-check resubmissions on priority." },
  ],
  REJECTED: [
    { icon: FileText, title: "Read the reason", text: "The reviewer's note explains why the application wasn't approved." },
    { icon: LifeBuoy, title: "Talk to our team", text: "If you think this is a mistake, contact support — we're glad to look again." },
  ],
  SUSPENDED: [
    { icon: LifeBuoy, title: "Contact support", text: "Our team will explain the suspension and how to restore access." },
  ],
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

function prettySize(bytes) {
  if (!bytes) return "";
  const kb = bytes / 1024;
  return kb < 1024 ? `${Math.round(kb)} KB` : `${(kb / 1024).toFixed(1)} MB`;
}

export default function KycStatus() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false);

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
        setLoadFailed(true);
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  if (loading) return <RetailerLoader label="Checking your application…" />;
  if (!data) return loadFailed ? <LoadFailed /> : null;

  const { retailer, documents } = data;
  const stage = retailer.kycStage;
  const ui = STATUS_UI[stage] || STATUS_UI.KYC_PENDING;
  const tone = TONES[ui.tone];
  const Icon = ui.icon;
  const uploadedDocs = documents.filter((d) => d.uploaded);
  const next = NEXT_STEPS[stage] || NEXT_STEPS.KYC_PENDING;
  const decided = stage === "APPROVED" || stage === "REJECTED" || stage === "RESUBMIT_REQUIRED";

  // Onboarding journey — same four stages as before, now with dates.
  const steps = [
    {
      label: "Account created",
      done: true,
      date: retailer.createdAt,
    },
    {
      label: "Email verified",
      done: retailer.isVerifiedEmail,
      active: !retailer.isVerifiedEmail,
    },
    {
      label: "KYC documents submitted",
      done: Boolean(retailer.kycSubmittedAt),
      active: stage === "KYC_PENDING",
      date: retailer.kycSubmittedAt,
      hint:
        stage === "KYC_PENDING"
          ? `${uploadedDocs.length} of ${documents.length} uploaded`
          : null,
    },
    {
      label:
        stage === "APPROVED"
          ? "Approved by admin"
          : stage === "REJECTED"
            ? "Application rejected"
            : stage === "RESUBMIT_REQUIRED"
              ? "Re-upload requested"
              : "Admin approval",
      done: stage === "APPROVED",
      failed: stage === "REJECTED" || stage === "RESUBMIT_REQUIRED",
      active: stage === "UNDER_REVIEW",
      date: stage === "APPROVED" ? retailer.approvedAt || retailer.kycReviewedAt : decided ? retailer.kycReviewedAt : null,
      hint: stage === "UNDER_REVIEW" ? "Usually within 24 working hours" : null,
    },
  ];
  const doneCount = steps.filter((s) => s.done).length;

  // Per-document state derived from the overall stage.
  const docState = (d) => {
    if (!d.uploaded) return { label: "Missing", cls: "bg-ivory text-muted-ink ring-line" };
    if (stage === "APPROVED") return { label: "Verified", cls: "bg-emerald-50 text-emerald-700 ring-emerald-200" };
    if (stage === "UNDER_REVIEW") return { label: "In review", cls: "bg-amber-50 text-amber-700 ring-amber-200" };
    if (stage === "RESUBMIT_REQUIRED") return { label: "Check note", cls: "bg-amber-50 text-amber-700 ring-amber-200" };
    return { label: "Received", cls: "bg-emerald-50 text-emerald-700 ring-emerald-200" };
  };

  return (
    <RetailerShell retailer={retailer}>
      {/* Heading */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="mb-7"
      >
        <div className="text-[11px] font-medium uppercase tracking-[0.32em] text-gold">
          Application status
        </div>
        <h1 className="mt-3 marcellus text-[30px] leading-[1.12] text-ink sm:text-[40px]">
          Your onboarding <span className="text-gold">journey</span>
        </h1>
        <Ornament className="mt-4" />
        <p className="mt-4 max-w-xl text-[14px] leading-relaxed text-muted-ink sm:text-[15px]">
          Track every stage of your application here. We'll email you the
          moment your account status changes.
        </p>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] xl:gap-8">
        {/* ─── Main column ─── */}
        <div className="min-w-0 space-y-6">
          {/* Status hero */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06 }}
            className={`relative overflow-hidden rounded-[28px] bg-white ring-1 ${tone.ring}`}
          >
            <div className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${tone.accent}`} />
            <div className={`pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full blur-3xl ${tone.glow}`} />

            <div className="relative p-6 sm:p-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                <div className="relative shrink-0">
                  {stage === "UNDER_REVIEW" && (
                    <span className="absolute inset-0 animate-ping rounded-full bg-amber-400/25" />
                  )}
                  <div
                    className={`relative flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br text-white shadow-lg sm:h-[72px] sm:w-[72px] ${tone.iconTile}`}
                  >
                    <Icon className="h-8 w-8" />
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.14em] ${tone.chip}`}
                  >
                    {stage === "UNDER_REVIEW" && (
                      <span className="blink-dot h-1.5 w-1.5 rounded-full bg-amber-600" />
                    )}
                    {ui.label}
                  </span>
                  <h2 className="mt-3 marcellus text-[26px] leading-tight text-ink sm:text-[32px]">
                    {ui.title}
                  </h2>
                  <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-muted-ink">
                    {ui.desc}
                  </p>

                  {/* Reason note for rejected / resubmit */}
                  {(stage === "REJECTED" || stage === "RESUBMIT_REQUIRED") &&
                    retailer.rejectionReason && (
                      <div className={`mt-5 rounded-2xl px-4 py-3.5 ring-1 ${tone.note}`}>
                        <div className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-muted-ink">
                          <AlertTriangle className="h-3 w-3" />
                          Reason from reviewer
                        </div>
                        <p className="mt-1 text-[13.5px] leading-relaxed text-ink/85">
                          {retailer.rejectionReason}
                        </p>
                      </div>
                    )}

                  {/* Timeline meta */}
                  {(retailer.kycSubmittedAt || retailer.kycReviewedAt) && (
                    <div className="mt-5 flex flex-wrap gap-2">
                      {retailer.kycSubmittedAt && (
                        <MetaPill label="Submitted" value={fmtDate(retailer.kycSubmittedAt)} />
                      )}
                      {retailer.kycReviewedAt && (
                        <MetaPill label="Reviewed" value={fmtDate(retailer.kycReviewedAt)} />
                      )}
                    </div>
                  )}

                  {ui.cta && (
                    <Link
                      to={ui.cta.to}
                      className="group mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-gradient-to-b from-gold-bright to-gold px-6 text-[14px] font-semibold text-ink shadow-lg shadow-gold/25 transition-shadow hover:shadow-gold/45"
                    >
                      {ui.cta.label}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </motion.div>

          {/* What happens next */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
            className="rounded-2xl border border-line bg-white p-5 sm:p-6"
          >
            <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-ink">
              What happens next
            </div>
            <ol className={`mt-4 grid gap-4 ${next.length >= 3 ? "sm:grid-cols-3" : next.length === 2 ? "sm:grid-cols-2" : ""}`}>
              {next.map((n, i) => {
                const NIcon = n.icon;
                return (
                  <li key={n.title} className="flex gap-3 sm:flex-col sm:gap-2.5">
                    <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ivory text-gold ring-1 ring-gold/30">
                      <NIcon className="h-4 w-4" />
                      <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-ink text-[9px] font-bold text-gold-bright">
                        {i + 1}
                      </span>
                    </span>
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-semibold text-ink">{n.title}</div>
                      <div className="mt-0.5 text-[12px] leading-relaxed text-muted-ink">{n.text}</div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </motion.div>

          {/* Documents */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 }}
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileText className="h-3.5 w-3.5 text-gold" />
                <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-ink">
                  Submitted documents · {uploadedDocs.length} of {documents.length}
                </div>
              </div>
            </div>
            {uploadedDocs.length === 0 ? (
              <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-white px-6 py-8 text-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ivory text-gold ring-1 ring-gold/30">
                  <UploadCloud className="h-5 w-5" />
                </span>
                <div className="mt-3 marcellus text-[18px] text-ink">No documents yet</div>
                <p className="mt-1 max-w-sm text-[12.5px] leading-relaxed text-muted-ink">
                  Your uploaded KYC documents will appear here with their review
                  status.
                </p>
              </div>
            ) : (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {documents.map((d) => {
                  const st = docState(d);
                  return (
                    <div
                      key={d.type}
                      className={`flex min-w-0 items-center gap-3 rounded-2xl border px-3.5 py-3 transition-all ${
                        d.uploaded
                          ? "border-line bg-white hover:border-gold hover:shadow-[0_18px_38px_-16px_rgba(27,22,17,0.25)]"
                          : "border-dashed border-line bg-white/60"
                      }`}
                    >
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-1 ${
                          d.uploaded
                            ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                            : "bg-ivory text-muted-ink ring-line"
                        }`}
                      >
                        {d.uploaded ? <CheckCircle2 className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate marcellus text-[15px] text-ink">{d.label}</span>
                          <span className={`shrink-0 rounded-full px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.1em] ring-1 ${st.cls}`}>
                            {st.label}
                          </span>
                        </div>
                        <div className="truncate text-[11px] text-muted-ink">
                          {d.uploaded
                            ? [d.fileName, prettySize(d.fileSize)].filter(Boolean).join(" · ")
                            : "Not uploaded"}
                        </div>
                      </div>
                      {d.url && (
                        <a
                          href={apiUrl(d.url)}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`View ${d.label}`}
                          className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full border border-line bg-white px-3 text-[11.5px] font-semibold text-ink transition-colors hover:border-gold hover:text-gold"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">View</span>
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        </div>

        {/* ─── Side column: journey + support ─── */}
        <div className="min-w-0 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="relative overflow-hidden rounded-[28px] bg-ink p-6 text-white sm:p-7 lg:sticky lg:top-24"
          >
            <div className="pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full bg-gold-bright/15 blur-3xl" />
            <div className="relative">
              <div className="flex items-center justify-between gap-3">
                <div className="text-[11px] font-medium uppercase tracking-[0.28em] text-gold-bright">
                  Timeline
                </div>
                <div className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-white/80">
                  {doneCount} / {steps.length} done
                </div>
              </div>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-gold-bright to-emerald-400"
                  style={{ width: `${(doneCount / steps.length) * 100}%` }}
                />
              </div>

              <ol className="mt-6">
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
                    <li key={i} className="relative flex gap-3.5 pb-6 last:pb-0">
                      {!isLast && (
                        <span
                          className={`absolute left-[15px] top-9 bottom-1 w-px ${
                            s.done ? "bg-emerald-400/60" : "bg-white/15"
                          }`}
                        />
                      )}
                      <span
                        className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                          s.done
                            ? "bg-emerald-500 text-white"
                            : s.failed
                              ? "bg-rose-500 text-white"
                              : s.active
                                ? "bg-gradient-to-b from-gold-bright to-gold text-ink ring-4 ring-gold-bright/20"
                                : "border border-white/20 text-white/50"
                        }`}
                      >
                        {s.done ? (
                          <Check className="h-4 w-4" strokeWidth={2.5} />
                        ) : s.failed ? (
                          <X className="h-4 w-4" strokeWidth={2.5} />
                        ) : s.active ? (
                          <span className="blink-dot h-2 w-2 rounded-full bg-ink" />
                        ) : (
                          i + 1
                        )}
                      </span>
                      <div className="min-w-0 flex-1 pt-0.5">
                        <div
                          className={`text-[13.5px] font-semibold ${
                            s.done || s.active ? "text-white" : s.failed ? "text-rose-200" : "text-white/50"
                          }`}
                        >
                          {s.label}
                        </div>
                        <div className="mt-0.5 text-[11px]">
                          <span
                            className={
                              s.done
                                ? "text-emerald-300"
                                : s.failed
                                  ? "text-rose-300"
                                  : s.active
                                    ? "text-gold-bright"
                                    : "text-white/40"
                            }
                          >
                            {statusText}
                          </span>
                          {(s.date || s.hint) && (
                            <span className="text-white/45">
                              {" · "}
                              {s.date ? fmtDate(s.date) : s.hint}
                            </span>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </motion.div>

          <SupportCard businessName={retailer.businessName} />
        </div>
      </div>
    </RetailerShell>
  );
}

function SupportCard({ businessName }) {
  const { waLink, phoneDisplay, supportEmail } = useSiteSettings();
  const email = supportEmail || "support@rpgold.com";
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.24 }}
      className="rounded-2xl border border-line bg-white p-5"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-ivory text-gold">
          <LifeBuoy className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <div className="marcellus text-[17px] text-ink">Questions about your application?</div>
          <div className="text-[12px] text-muted-ink">We're glad to help.</div>
        </div>
      </div>
      <div className="mt-4 flex flex-col gap-2">
        <a
          href={waLink(`Hello RP Gold, I have a question about the KYC application for ${businessName}.`)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-11 items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 text-[12.5px] font-semibold text-emerald-800 transition-colors hover:bg-emerald-100"
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp {phoneDisplay}
        </a>
        <a
          href={`mailto:${email}`}
          className="inline-flex h-11 min-w-0 items-center gap-2 rounded-full border border-line bg-white px-4 text-[12.5px] font-semibold text-ink transition-colors hover:border-gold hover:text-gold"
        >
          <Mail className="h-4 w-4 shrink-0" />
          <span className="truncate">{email}</span>
        </a>
      </div>
    </motion.div>
  );
}

function LoadFailed() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ivory px-4">
      <div className="w-full max-w-sm rounded-[28px] border border-line bg-white p-7 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600 ring-1 ring-rose-200">
          <CloudOff className="h-5 w-5" />
        </div>
        <div className="mt-4 marcellus text-[22px] text-ink">Couldn't load your status</div>
        <p className="mt-1.5 text-[13px] leading-relaxed text-muted-ink">
          Please check your connection and try again.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[13px] font-semibold text-white hover:bg-ink-soft"
        >
          <RefreshCw className="h-4 w-4" />
          Try again
        </button>
      </div>
    </div>
  );
}

function MetaPill({ label, value }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-ivory px-3 py-1.5 text-[11.5px] text-muted-ink">
      <Clock className="h-3 w-3 text-muted-ink/60" />
      {label}:{" "}
      <span className="font-semibold text-ink/80">{value}</span>
    </span>
  );
}
