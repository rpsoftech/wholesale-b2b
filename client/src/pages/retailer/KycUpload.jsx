import { useCallback, useEffect, useRef, useState } from "react";
import { apiUrl } from "../../api/axios";
import { cdnImg } from "../../utils/cdnImage";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FileText,
  CreditCard,
  Building2,
  Camera,
  UploadCloud,
  CheckCircle2,
  Check,
  Eye,
  Loader2,
  AlertTriangle,
  ShieldCheck,
  Lock,
  Clock,
  X,
  ArrowRight,
  RefreshCw,
  MessageCircle,
  Mail,
  CloudOff,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import RetailerShell, { RetailerLoader } from "./RetailerShell";
import { retailerKycApi } from "../../api/retailerKyc";
import { useSiteSettings } from "../../context/SiteSettingsContext";
import { Ornament } from "../../components/home/SectionHead";

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const MAX_BYTES = 5 * 1024 * 1024;

const SLOT_META = {
  GST_CERTIFICATE: {
    icon: FileText,
    hint: "GST registration certificate — PDF or image.",
  },
  PAN_CARD: {
    icon: CreditCard,
    hint: "Business or proprietor PAN card.",
  },
  BUSINESS_PROOF: {
    icon: Building2,
    hint: "Shop license, Udyam or incorporation proof.",
  },
  SHOP_PHOTO: {
    icon: Camera,
    hint: "A clear photo of your shop / office front.",
  },
};

function prettySize(bytes) {
  if (!bytes) return "";
  const kb = bytes / 1024;
  return kb < 1 ? "< 1 KB" : kb < 1024 ? `${Math.round(kb)} KB` : `${(kb / 1024).toFixed(1)} MB`;
}

function fmtDay(d) {
  if (!d) return "";
  return new Date(d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const isImageType = (t) => typeof t === "string" && t.startsWith("image/");

export default function KycUpload() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [picked, setPicked] = useState({}); // { TYPE: File }
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState(0);
  // Presentational only — surfaces the last failure inline next to the toast.
  const [uploadError, setUploadError] = useState(null);
  const [slotErrors, setSlotErrors] = useState({}); // { TYPE: message }
  const [loadFailed, setLoadFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await retailerKycApi.status();
      const stage = res.data.retailer.kycStage;
      // Only KYC_PENDING / RESUBMIT_REQUIRED can upload — others go to status.
      if (stage !== "KYC_PENDING" && stage !== "RESUBMIT_REQUIRED") {
        navigate("/kyc-status", { replace: true });
        return;
      }
      setData(res.data);
    } catch (err) {
      if (err.status === 401) {
        navigate("/login", { replace: true });
        return;
      }
      toast.error(err.message || "Could not load KYC status");
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    load();
  }, [load]);

  const setSlotError = (type, msg) =>
    setSlotErrors((e) => {
      const next = { ...e };
      if (msg) next[type] = msg;
      else delete next[type];
      return next;
    });

  const pickFile = (type, file) => {
    if (!file) return;
    if (!ALLOWED.includes(file.type)) {
      toast.error("Use a JPG, PNG, WEBP or PDF file");
      setSlotError(type, `“${file.name}” isn't a supported file. Use JPG, PNG, WEBP or PDF.`);
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error("File must be 5 MB or smaller");
      setSlotError(type, `That file is ${prettySize(file.size)} — the limit is 5 MB.`);
      return;
    }
    setSlotError(type, null);
    setPicked((p) => ({ ...p, [type]: file }));
  };

  const removePicked = (type) => {
    setPicked((p) => {
      const next = { ...p };
      delete next[type];
      return next;
    });
    // Nothing left to retry — clear the failure notice.
    if (Object.keys(picked).filter((t) => t !== type).length === 0)
      setUploadError(null);
  };

  const handleUpload = async () => {
    if (Object.keys(picked).length === 0) return;
    setUploading(true);
    setUploadError(null);
    setProgress(0);
    try {
      const res = await retailerKycApi.upload(picked, setProgress);
      setData(res.data);
      setPicked({});
      toast.success("Documents uploaded");
    } catch (err) {
      setUploadError({ status: err.status, message: err.message });
      toast.error(err.message || "Upload failed");
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await retailerKycApi.submit();
      toast.success("KYC submitted — pending approval");
      navigate("/kyc-status", { replace: true });
    } catch (err) {
      toast.error(err.message || "Could not submit KYC");
      load(); // refresh — server may report missing docs
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <RetailerLoader label="Loading your KYC checklist…" />;
  if (!data)
    return loadFailed ? (
      <LoadFailed
        onRetry={() => {
          setLoadFailed(false);
          setLoading(true);
          load();
        }}
      />
    ) : null;

  const { retailer, documents } = data;
  const hasPicked = Object.keys(picked).length > 0;
  const pickedCount = Object.keys(picked).length;
  // A slot counts as ready if uploaded on server OR picked locally.
  const readyCount = documents.filter(
    (d) => d.uploaded || picked[d.type]
  ).length;
  const uploadedCount = documents.filter((d) => d.uploaded).length;
  const allReady = readyCount === documents.length;
  const canSubmit = data.canSubmit && !hasPicked;
  const isResubmit = retailer.kycStage === "RESUBMIT_REQUIRED";
  const busy = uploading || submitting;

  const steps = [
    { label: "Account created", state: "done" },
    {
      label: "Email verified",
      state: retailer.isVerifiedEmail ? "done" : "current",
    },
    {
      label: isResubmit ? "Re-upload documents" : "Upload documents",
      state: "current",
    },
    { label: "Admin approval", state: "todo" },
  ];

  return (
    <RetailerShell retailer={retailer}>
      {/* Mobile / tablet compact stepper */}
      <MobileStepper steps={steps} />

      <div className="grid gap-8 lg:grid-cols-[340px_minmax(0,1fr)] xl:gap-10">
        {/* ─── Left: ink onboarding panel ─── */}
        <aside className="hidden lg:block">
          <OnboardingPanel steps={steps} retailer={retailer} />
        </aside>

        {/* ─── Right: the work ─── */}
        <section className="min-w-0">
          {/* Heading */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="text-[11px] font-medium uppercase tracking-[0.32em] text-gold">
              Step 3 of 4 · KYC Verification
            </div>
            <h1 className="mt-3 marcellus text-[30px] leading-[1.12] text-ink sm:text-[40px]">
              {isResubmit ? "Re-upload your" : "Upload your"}{" "}
              <span className="text-gold">KYC documents</span>
            </h1>
            <Ornament className="mt-4" />
            <p className="mt-4 max-w-xl text-[14px] leading-relaxed text-muted-ink sm:text-[15px]">
              Four quick documents and your wholesale account goes to our team
              for approval. Clear photos or scans work best.
            </p>
          </motion.div>

          {/* Resubmission notice */}
          {isResubmit && retailer.rejectionReason && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 flex items-start gap-3 rounded-2xl bg-amber-50 px-4 py-4 ring-1 ring-amber-200 sm:px-5"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                <AlertTriangle className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-amber-900">
                  Re-upload requested by our team
                </div>
                <div className="mt-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-amber-700/80">
                  Reviewer's note
                </div>
                <p className="mt-0.5 text-[13px] leading-relaxed text-amber-800">
                  {retailer.rejectionReason}
                </p>
              </div>
            </motion.div>
          )}

          {/* Overall progress */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="mt-6 rounded-2xl border border-line bg-white p-5"
          >
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-ink">
                  Your progress
                </div>
                <div className="mt-1 marcellus text-[22px] leading-none text-ink">
                  {readyCount} <span className="text-muted-ink">of</span>{" "}
                  {documents.length} ready
                </div>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-[11px] font-semibold ring-1 ${
                  allReady
                    ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                    : "bg-gold-pale/40 text-gold ring-gold/30"
                }`}
              >
                {allReady
                  ? hasPicked
                    ? "Ready to upload"
                    : "All uploaded"
                  : `${documents.length - readyCount} to go`}
              </span>
            </div>
            <div className="mt-4 grid grid-cols-4 gap-1.5" aria-hidden>
              {documents.map((d) => (
                <span
                  key={d.type}
                  className={`h-2 rounded-full transition-colors duration-300 ${
                    d.uploaded && !picked[d.type]
                      ? "bg-emerald-500"
                      : picked[d.type]
                        ? uploadError
                          ? "bg-rose-400"
                          : "bg-gradient-to-r from-gold-bright to-gold"
                        : "bg-champagne"
                  }`}
                />
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-ink">
              <Legend className="bg-emerald-500" label={`Uploaded · ${uploadedCount}`} />
              <Legend className="bg-gold" label={`Selected · ${pickedCount}`} />
              <Legend className="bg-champagne ring-1 ring-line" label={`Missing · ${documents.length - readyCount}`} />
            </div>
          </motion.div>

          {/* Document cards */}
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {documents.map((doc, i) => (
              <motion.div
                key={doc.type}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 + i * 0.05 }}
                className="min-w-0"
              >
                <DocSlot
                  doc={doc}
                  picked={picked[doc.type]}
                  onPick={(file) => pickFile(doc.type, file)}
                  onRemovePicked={() => removePicked(doc.type)}
                  disabled={busy}
                  failed={Boolean(uploadError && picked[doc.type])}
                  slotError={slotErrors[doc.type]}
                  onDismissError={() => setSlotError(doc.type, null)}
                />
              </motion.div>
            ))}
          </div>

          {/* Upload failure */}
          {uploadError && !uploading && (
            <UploadErrorCard
              error={uploadError}
              count={pickedCount}
              onRetry={handleUpload}
              businessName={retailer.businessName}
            />
          )}

          {/* Submit bar */}
          <div className="mt-6">
            <div className="rounded-2xl border border-line bg-white/95 p-4 shadow-[0_18px_40px_-22px_rgba(27,22,17,0.3)] sm:p-5">
              {uploading ? (
                <div>
                  <div className="mb-2 flex items-center justify-between text-[12px] font-semibold text-ink">
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin text-gold" />
                      Uploading {pickedCount} document{pickedCount > 1 ? "s" : ""}…
                    </span>
                    <span className="tabular-nums text-muted-ink">{progress}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-champagne">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-gold-bright to-gold transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="mt-2 text-[11px] text-muted-ink">
                    Please keep this page open until the upload finishes.
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-semibold text-ink">
                      {hasPicked
                        ? uploadError
                          ? "Upload didn't go through — try again"
                          : `${pickedCount} file${pickedCount > 1 ? "s" : ""} selected, not uploaded yet`
                        : canSubmit
                          ? "Everything's in — send it for review"
                          : `${documents.length - uploadedCount} document${
                              documents.length - uploadedCount === 1 ? "" : "s"
                            } still needed`}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-ink">
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      Encrypted in transit &amp; at rest · JPG, PNG, WEBP or PDF · Max 5 MB
                    </div>
                  </div>

                  {hasPicked ? (
                    <button
                      type="button"
                      onClick={handleUpload}
                      disabled={uploading}
                      className="group inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-gradient-to-b from-gold-bright to-gold px-6 text-[14px] font-semibold text-ink shadow-lg shadow-gold/25 transition-shadow hover:shadow-gold/45 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {uploadError ? (
                        <RefreshCw className="h-4 w-4" />
                      ) : (
                        <UploadCloud className="h-4 w-4" />
                      )}
                      {uploadError ? "Retry upload" : "Upload"} {pickedCount} document
                      {pickedCount > 1 ? "s" : ""}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSubmit}
                      disabled={!canSubmit || submitting}
                      className="group inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-6 text-[14px] font-semibold text-white transition-colors hover:bg-ink-soft disabled:cursor-not-allowed disabled:bg-champagne disabled:text-muted-ink"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Submitting…
                        </>
                      ) : allReady ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-gold-bright" />
                          Submit for review
                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                        </>
                      ) : (
                        <>
                          <Lock className="h-4 w-4" />
                          Upload all documents to continue
                        </>
                      )}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </RetailerShell>
  );
}

/* ─────────────── Small pieces ─────────────── */

function Legend({ className, label }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`h-2 w-2 rounded-full ${className}`} />
      {label}
    </span>
  );
}

function StepDot({ state, index, dark }) {
  if (state === "done")
    return (
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
        <Check className="h-4 w-4" strokeWidth={2.5} />
      </span>
    );
  if (state === "current")
    return (
      <span
        className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-gold-bright to-gold text-[12px] font-bold text-ink ring-4 ${
          dark ? "ring-gold-bright/20" : "ring-gold/15"
        }`}
      >
        {index + 1}
      </span>
    );
  return (
    <span
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold ${
        dark ? "border border-white/20 text-white/50" : "border border-line bg-white text-muted-ink"
      }`}
    >
      {index + 1}
    </span>
  );
}

function OnboardingPanel({ steps, retailer }) {
  const { waLink, phoneDisplay, supportEmail } = useSiteSettings();
  const email = supportEmail || "support@rpgold.com";
  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-24 overflow-hidden rounded-[28px] bg-ink text-white"
    >
      <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-gold-bright/15 blur-3xl" />
      <div className="relative p-7">
        <div className="text-[11px] font-medium uppercase tracking-[0.32em] text-gold-bright">
          Retailer onboarding
        </div>
        <div className="mt-2 marcellus text-[22px] leading-snug">
          Welcome, <span className="text-gold-bright">{retailer.businessName}</span>
        </div>

        {/* Stepper */}
        <ol className="mt-7">
          {steps.map((s, i) => {
            const last = i === steps.length - 1;
            return (
              <li key={s.label} className="relative flex gap-3.5 pb-6 last:pb-0">
                {!last && (
                  <span
                    className={`absolute left-[15px] top-9 bottom-1 w-px ${
                      s.state === "done" ? "bg-emerald-400/60" : "bg-white/15"
                    }`}
                  />
                )}
                <StepDot state={s.state} index={i} dark />
                <div className="min-w-0 pt-1">
                  <div
                    className={`text-[13.5px] font-semibold ${
                      s.state === "todo" ? "text-white/50" : "text-white"
                    }`}
                  >
                    {s.label}
                  </div>
                  <div
                    className={`text-[11px] ${
                      s.state === "done"
                        ? "text-emerald-300"
                        : s.state === "current"
                          ? "text-gold-bright"
                          : "text-white/40"
                    }`}
                  >
                    {s.state === "done"
                      ? "Completed"
                      : s.state === "current"
                        ? "You are here"
                        : "Usually within 24 working hours"}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        {/* Why we ask */}
        <div className="mt-8 border-t border-white/10 pt-6">
          <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-white/50">
            Why we ask
          </div>
          <ul className="mt-4 space-y-3.5">
            <Reassure icon={Lock} title="Secure & encrypted">
              Files are encrypted in transit and at rest.
            </Reassure>
            <Reassure icon={Eye} title="Private to verification">
              Only our verification team can view them.
            </Reassure>
            <Reassure icon={Clock} title="Approval in 24 hours">
              Most accounts are approved within a working day.
            </Reassure>
          </ul>
        </div>

        {/* Help */}
        <div className="mt-7 rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10">
          <div className="text-[12.5px] font-semibold">Stuck on something?</div>
          <p className="mt-0.5 text-[11.5px] leading-relaxed text-white/60">
            Our team will walk you through it.
          </p>
          <div className="mt-3 flex flex-col gap-2">
            <a
              href={waLink(`Hello RP Gold, I need help uploading KYC documents for ${retailer.businessName}.`)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-emerald-500/15 px-3.5 text-[12px] font-semibold text-emerald-200 ring-1 ring-emerald-400/30 transition-colors hover:bg-emerald-500/25"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp {phoneDisplay}
            </a>
            <a
              href={`mailto:${email}`}
              className="inline-flex h-10 min-w-0 items-center gap-2 rounded-full px-3.5 text-[12px] font-semibold text-white/80 ring-1 ring-white/15 transition-colors hover:text-gold-bright hover:ring-gold-bright/40"
            >
              <Mail className="h-4 w-4 shrink-0" />
              <span className="truncate">{email}</span>
            </a>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function Reassure({ icon: Icon, title, children }) {
  return (
    <li className="flex gap-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold-bright/30 text-gold-bright">
        <Icon className="h-3.5 w-3.5" />
      </span>
      <div className="min-w-0">
        <div className="text-[12.5px] font-semibold text-white">{title}</div>
        <div className="text-[11.5px] leading-snug text-white/55">{children}</div>
      </div>
    </li>
  );
}

function MobileStepper({ steps }) {
  const currentIdx = steps.findIndex((s) => s.state === "current");
  const current = steps[currentIdx];
  return (
    <div className="mb-6 overflow-hidden rounded-2xl bg-ink p-4 text-white lg:hidden">
      <div className="flex items-center justify-between gap-3">
        <div className="text-[10.5px] font-medium uppercase tracking-[0.28em] text-gold-bright">
          Onboarding
        </div>
        <div className="text-[11px] text-white/60">
          Step {currentIdx + 1} of {steps.length}
        </div>
      </div>
      <ol className="mt-3 flex items-center" aria-label="Onboarding steps">
        {steps.map((s, i) => (
          <li key={s.label} className={`flex items-center ${i < steps.length - 1 ? "flex-1" : ""}`}>
            <span className="sr-only">
              {s.label}: {s.state === "done" ? "completed" : s.state === "current" ? "current step" : "upcoming"}
            </span>
            <StepDot state={s.state} index={i} dark />
            {i < steps.length - 1 && (
              <span
                className={`mx-1.5 h-px flex-1 ${
                  s.state === "done" ? "bg-emerald-400/70" : "bg-white/15"
                }`}
              />
            )}
          </li>
        ))}
      </ol>
      <div className="mt-3 flex items-center gap-2 text-[12.5px]">
        <span className="font-semibold text-white">{current?.label}</span>
        <span className="text-white/40">·</span>
        <span className="truncate text-white/60">Next: admin approval (≈ 24 h)</span>
      </div>
    </div>
  );
}

function UploadErrorCard({ error, count, onRetry, businessName }) {
  const { waLink } = useSiteSettings();
  const serverSide = !error.status || error.status >= 500;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      role="alert"
      className="mt-5 rounded-2xl bg-rose-50 p-4 ring-1 ring-rose-200 sm:p-5"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-rose-600 ring-1 ring-rose-200">
          <CloudOff className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[14px] font-semibold text-rose-900">
            We couldn't upload your documents
          </div>
          <p className="mt-1 text-[12.5px] leading-relaxed text-rose-800/90">
            {serverSide
              ? "Our document server didn't respond just now. This is on our side, not yours."
              : "The upload was refused."}{" "}
            Your {count} selected file{count > 1 ? "s are" : " is"} still here —
            nothing was lost. Try again in a moment, or message us and we'll
            help.
          </p>
          {error.message && (
            <div className="mt-2 break-words text-[11px] text-rose-700/70">
              Details: {error.message}
              {error.status ? ` (code ${error.status})` : ""}
            </div>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-ink px-4 text-[12.5px] font-semibold text-white transition-colors hover:bg-ink-soft"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Try again
            </button>
            <a
              href={waLink(`Hello RP Gold, my KYC document upload for ${businessName} is failing. Can you help?`)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-rose-200 bg-white px-4 text-[12.5px] font-semibold text-ink transition-colors hover:border-emerald-300 hover:text-emerald-700"
            >
              <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
              Get help on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function LoadFailed({ onRetry }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ivory px-4">
      <div className="w-full max-w-sm rounded-[28px] border border-line bg-white p-7 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600 ring-1 ring-rose-200">
          <CloudOff className="h-5 w-5" />
        </div>
        <div className="mt-4 marcellus text-[22px] text-ink">Couldn't load your KYC</div>
        <p className="mt-1.5 text-[13px] leading-relaxed text-muted-ink">
          Please check your connection and try again.
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[13px] font-semibold text-white hover:bg-ink-soft"
        >
          <RefreshCw className="h-4 w-4" />
          Try again
        </button>
      </div>
    </div>
  );
}

/* ─────────────── A single document slot ─────────────── */
function DocSlot({ doc, picked, onPick, onRemovePicked, disabled, failed, slotError, onDismissError }) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [remoteImgOk, setRemoteImgOk] = useState(true);
  const meta = SLOT_META[doc.type] || {};
  const Icon = meta.icon || FileText;
  const state = picked ? "picked" : doc.uploaded ? "uploaded" : "empty";

  // Local thumbnail for a freshly picked image.
  useEffect(() => {
    if (!picked || !isImageType(picked.type)) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(picked);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [picked]);

  const openPicker = () => {
    if (!disabled) inputRef.current?.click();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (disabled) return;
    const file = e.dataTransfer.files?.[0];
    if (file) onPick(file);
  };

  const fileName = state === "picked" ? picked.name : doc.fileName;
  const mime = state === "picked" ? picked.type : doc.mimeType;
  const size = state === "picked" ? picked.size : doc.fileSize;
  const isPdf = mime === "application/pdf" || /\.pdf$/i.test(fileName || "");
  const thumb =
    state === "picked"
      ? previewUrl
      : state === "uploaded" && isImageType(doc.mimeType) && doc.url && remoteImgOk
        ? apiUrl(doc.url)
        : null;

  const tone = failed
    ? "border-rose-300 bg-white"
    : state === "uploaded"
      ? "border-emerald-200 bg-white"
      : state === "picked"
        ? "border-gold/50 bg-white"
        : dragOver
          ? "border-gold bg-gold-pale/20"
          : "border-line bg-white hover:border-gold/60";

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      className={`relative flex h-full flex-col rounded-2xl border p-4 transition-all duration-200 sm:p-5 ${tone} ${
        dragOver && state !== "empty" ? "ring-2 ring-gold/40" : ""
      }`}
    >
      {/* Header */}
      <div className="flex items-start gap-3">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
            state === "uploaded"
              ? "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200"
              : "bg-ivory text-gold ring-1 ring-gold/30"
          }`}
        >
          <Icon className="h-5 w-5" strokeWidth={1.7} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="marcellus text-[17px] leading-tight text-ink">
            {doc.label}
          </div>
          <div className="mt-0.5 text-[12px] leading-snug text-muted-ink">
            {meta.hint}
          </div>
        </div>
        <StateBadge state={state} failed={failed} />
      </div>

      {/* Body */}
      <div className="mt-4 flex-1">
        {state === "empty" ? (
          <button
            type="button"
            onClick={openPicker}
            disabled={disabled}
            className={`flex h-full min-h-[148px] w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-3 py-5 text-center transition-colors disabled:opacity-50 ${
              dragOver
                ? "border-gold bg-gold-pale/30"
                : "border-line bg-ivory hover:border-gold hover:bg-gold-pale/15"
            }`}
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-gold ring-1 ring-line">
              <UploadCloud className="h-5 w-5" strokeWidth={1.6} />
            </span>
            <span className="text-[13px] font-semibold text-ink">
              {dragOver ? "Drop to add file" : (
                <>
                  Drag &amp; drop or <span className="text-gold underline underline-offset-2">browse</span>
                </>
              )}
            </span>
            <span className="text-[11px] text-muted-ink">
              JPG, PNG, WEBP or PDF · up to 5 MB
            </span>
          </button>
        ) : (
          <div className="flex items-center gap-3 rounded-xl bg-ivory p-2.5 ring-1 ring-line">
            {/* Thumbnail / PDF badge */}
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-white ring-1 ring-line">
              {thumb ? (
                <img
                  src={cdnImg(thumb, 160)}
                  alt={`${doc.label} preview`}
                  className="h-full w-full object-cover"
                  onError={() => state === "uploaded" && setRemoteImgOk(false)}
                />
              ) : isPdf ? (
                <div className="flex h-full w-full flex-col items-center justify-center bg-rose-50 text-rose-600">
                  <FileText className="h-5 w-5" />
                  <span className="mt-0.5 text-[9px] font-bold tracking-[0.12em]">PDF</span>
                </div>
              ) : (
                <div className="flex h-full w-full items-center justify-center text-gold">
                  <FileText className="h-5 w-5" />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[12.5px] font-semibold text-ink" title={fileName}>
                {fileName}
              </div>
              <div className="mt-0.5 text-[11px] text-muted-ink">
                {[
                  prettySize(size),
                  state === "picked"
                    ? failed
                      ? "upload failed"
                      : "not uploaded yet"
                    : doc.uploadedAt
                      ? `uploaded ${fmtDay(doc.uploadedAt)}`
                      : "uploaded",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </div>
              {state === "uploaded" && doc.url && (
                <a
                  href={apiUrl(doc.url)}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-flex items-center gap-1 text-[11.5px] font-semibold text-emerald-700 hover:underline"
                >
                  <Eye className="h-3.5 w-3.5" />
                  View document
                </a>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Inline validation error */}
      {slotError && (
        <div className="mt-3 flex items-start gap-2 rounded-xl bg-rose-50 px-3 py-2 text-[11.5px] text-rose-800 ring-1 ring-rose-200">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
          <span className="min-w-0 flex-1 break-words">{slotError}</span>
          <button
            type="button"
            onClick={onDismissError}
            aria-label="Dismiss"
            className="-m-1 shrink-0 p-1 text-rose-500 hover:text-rose-700"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Actions for uploaded / picked */}
      {state !== "empty" && (
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={openPicker}
            disabled={disabled}
            className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full border border-line bg-white text-[12px] font-semibold text-ink transition-colors hover:border-gold hover:text-gold disabled:opacity-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Replace
          </button>
          {state === "picked" && (
            <button
              type="button"
              onClick={onRemovePicked}
              disabled={disabled}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-line bg-white px-4 text-[12px] font-semibold text-muted-ink transition-colors hover:border-rose-300 hover:text-rose-600 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </button>
          )}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,.pdf"
        className="hidden"
        onChange={(e) => {
          onPick(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}

function StateBadge({ state, failed }) {
  if (failed)
    return (
      <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.12em] text-rose-700 ring-1 ring-rose-200">
        <AlertTriangle className="h-2.5 w-2.5" />
        Failed
      </span>
    );
  if (state === "uploaded")
    return (
      <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.12em] text-emerald-700 ring-1 ring-emerald-200">
        <CheckCircle2 className="h-2.5 w-2.5" />
        Uploaded
      </span>
    );
  if (state === "picked")
    return (
      <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-gold-pale/50 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.12em] text-gold ring-1 ring-gold/30">
        <span className="h-1.5 w-1.5 rounded-full bg-gold" />
        Selected
      </span>
    );
  return (
    <span className="shrink-0 rounded-full bg-ivory px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.12em] text-muted-ink ring-1 ring-line">
      Required
    </span>
  );
}
