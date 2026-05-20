import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FileText,
  CreditCard,
  Building2,
  Camera,
  UploadCloud,
  CheckCircle2,
  Eye,
  Loader2,
  AlertTriangle,
  ShieldCheck,
  X,
  FileCheck2,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import RetailerShell, { RetailerLoader } from "./RetailerShell";
import { retailerKycApi } from "../../api/retailerKyc";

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
  return kb < 1024 ? `${Math.round(kb)} KB` : `${(kb / 1024).toFixed(1)} MB`;
}

export default function KycUpload() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [picked, setPicked] = useState({}); // { TYPE: File }
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState(0);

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
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    load();
  }, [load]);

  const pickFile = (type, file) => {
    if (!file) return;
    if (!ALLOWED.includes(file.type)) {
      toast.error("Use a JPG, PNG, WEBP or PDF file");
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error("File must be 5 MB or smaller");
      return;
    }
    setPicked((p) => ({ ...p, [type]: file }));
  };

  const removePicked = (type) => {
    setPicked((p) => {
      const next = { ...p };
      delete next[type];
      return next;
    });
  };

  const handleUpload = async () => {
    if (Object.keys(picked).length === 0) return;
    setUploading(true);
    setProgress(0);
    try {
      const res = await retailerKycApi.upload(picked, setProgress);
      setData(res.data);
      setPicked({});
      toast.success("Documents uploaded");
    } catch (err) {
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

  if (loading) return <RetailerLoader />;
  if (!data) return null;

  const { retailer, documents } = data;
  const hasPicked = Object.keys(picked).length > 0;
  const pickedCount = Object.keys(picked).length;
  // A slot counts as ready if uploaded on server OR picked locally.
  const readyCount = documents.filter(
    (d) => d.uploaded || picked[d.type]
  ).length;
  const allReady = readyCount === documents.length;
  const canSubmit = data.canSubmit && !hasPicked;
  const isResubmit = retailer.kycStage === "RESUBMIT_REQUIRED";
  const pct = Math.round((readyCount / documents.length) * 100);
  const busy = uploading || submitting;

  return (
    <RetailerShell retailer={retailer}>
      {/* ─── Heading ─── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 flex items-start gap-4"
      >
        <div className="relative hidden sm:flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 via-amber-500 to-amber-600 text-white shadow-lg shadow-amber-500/30">
          <span className="absolute inset-0 rounded-2xl bg-amber-300/40 blur-lg" />
          <FileCheck2 className="relative h-7 w-7" />
        </div>
        <div className="min-w-0">
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-700">
            Step 2 of 3 · KYC Verification
          </div>
          <h1 className="mt-1.5 marcellus text-[26px] sm:text-4xl text-slate-900 leading-[1.12]">
            Upload your{" "}
            <span className="gold-shimmer italic">KYC documents</span>
          </h1>
          <p className="mt-2 text-[13.5px] text-slate-600 leading-relaxed max-w-xl">
            Submit all four documents to send your account for approval. Files
            are encrypted and seen only by our verification team.
          </p>
        </div>
      </motion.div>

      {/* ─── Resubmission notice ─── */}
      {isResubmit && retailer.rejectionReason && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-5 flex items-start gap-3 rounded-2xl bg-amber-50/90 ring-1 ring-amber-300 px-4 py-3.5"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
            <AlertTriangle className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[12.5px] font-semibold text-amber-800">
              Re-upload requested by our team
            </div>
            <p className="mt-0.5 text-[12.5px] text-amber-700 leading-relaxed">
              {retailer.rejectionReason}
            </p>
          </div>
        </motion.div>
      )}

      {/* ─── Progress card ─── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="gold-edge mb-5 rounded-2xl bg-white/80 backdrop-blur p-5"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
            Documents ready
          </div>
          <div
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${
              allReady
                ? "bg-emerald-50 text-emerald-700 ring-emerald-200/80"
                : "bg-amber-50 text-amber-700 ring-amber-200/80"
            }`}
          >
            {readyCount} / {documents.length} ready
          </div>
        </div>
        <div className="mt-3 h-2 rounded-full bg-amber-100/70 overflow-hidden">
          <motion.div
            className={`h-full rounded-full bg-gradient-to-r ${
              allReady
                ? "from-emerald-400 to-emerald-600"
                : "from-amber-400 via-amber-500 to-amber-600"
            }`}
            initial={false}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
        <div className="mt-2 text-[11.5px] text-slate-500">
          {allReady
            ? "All set — submit your documents for review."
            : `${documents.length - readyCount} more document${
                documents.length - readyCount > 1 ? "s" : ""
              } to go.`}
        </div>
      </motion.div>

      {/* ─── Document slots ─── */}
      <div className="grid sm:grid-cols-2 gap-3">
        {documents.map((doc, i) => (
          <motion.div
            key={doc.type}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.05 }}
          >
            <DocSlot
              doc={doc}
              picked={picked[doc.type]}
              onPick={(file) => pickFile(doc.type, file)}
              onRemovePicked={() => removePicked(doc.type)}
              disabled={busy}
            />
          </motion.div>
        ))}
      </div>

      {/* ─── Upload progress ─── */}
      {uploading && (
        <div className="mt-4 rounded-2xl bg-white/80 gold-edge p-4">
          <div className="flex items-center justify-between text-[11.5px] font-semibold text-slate-600 mb-1.5">
            <span className="flex items-center gap-1.5">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-600" />
              Uploading documents…
            </span>
            <span>{progress}%</span>
          </div>
          <div className="h-2 rounded-full bg-amber-100/70 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-600 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* ─── Primary action ─── */}
      <div className="mt-6">
        {hasPicked ? (
          <button
            type="button"
            onClick={handleUpload}
            disabled={uploading}
            className="btn-gold group w-full inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-4 text-[15px] font-semibold text-white disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {uploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Uploading…
              </>
            ) : (
              <>
                <UploadCloud className="h-4 w-4" />
                Upload {pickedCount} document{pickedCount > 1 ? "s" : ""}
              </>
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!canSubmit || submitting}
            className="btn-gold group w-full inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-4 text-[15px] font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Submitting…
              </>
            ) : allReady ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                Submit for Review
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </>
            ) : (
              <>
                <UploadCloud className="h-4 w-4" />
                Upload all documents to continue
              </>
            )}
          </button>
        )}
        <div className="mt-3 flex items-center justify-center gap-2 text-[11px] text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          Encrypted in transit &amp; at rest · JPG, PNG, WEBP or PDF · Max 5 MB
        </div>
      </div>
    </RetailerShell>
  );
}

/* ─────────────── A single document slot ─────────────── */
function DocSlot({ doc, picked, onPick, onRemovePicked, disabled }) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const meta = SLOT_META[doc.type] || {};
  const Icon = meta.icon || FileText;
  const state = picked ? "picked" : doc.uploaded ? "uploaded" : "empty";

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

  const tone =
    state === "uploaded"
      ? "bg-emerald-50/70 ring-emerald-200"
      : state === "picked"
        ? "bg-amber-50/80 ring-amber-300"
        : dragOver
          ? "bg-amber-50/90 ring-amber-400"
          : "bg-white/85 ring-amber-100 hover:ring-amber-300";

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (state === "empty" && !disabled) setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      className={`relative h-full rounded-2xl ring-1 p-4 transition-all duration-200 ${tone}`}
    >
      {/* Header */}
      <div className="flex items-start gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-sm ${
            state === "uploaded"
              ? "bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-emerald-500/30"
              : "bg-gradient-to-br from-amber-400 to-amber-600 shadow-amber-500/30"
          }`}
        >
          {state === "uploaded" ? (
            <CheckCircle2 className="h-5 w-5" />
          ) : (
            <Icon className="h-5 w-5" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[13.5px] font-semibold text-slate-800 leading-tight">
            {doc.label}
          </div>
          <div className="mt-0.5 text-[11.5px] text-slate-500 leading-snug">
            {meta.hint}
          </div>
        </div>
        {/* State badge */}
        {state === "uploaded" && (
          <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.12em] text-emerald-700">
            <CheckCircle2 className="h-2.5 w-2.5" />
            Done
          </span>
        )}
        {state === "picked" && (
          <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.12em] text-amber-700">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            Ready
          </span>
        )}
      </div>

      {/* Body */}
      <div className="mt-3">
        {state === "empty" ? (
          <button
            type="button"
            onClick={openPicker}
            disabled={disabled}
            className="w-full flex flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-amber-300/80 bg-amber-50/40 py-4 text-center transition-colors hover:border-amber-400 hover:bg-amber-50/80 disabled:opacity-50"
          >
            <UploadCloud className="h-5 w-5 text-amber-500" />
            <span className="text-[12px] font-semibold text-amber-700">
              Choose file
            </span>
            <span className="text-[10.5px] text-slate-400">
              or drag &amp; drop here
            </span>
          </button>
        ) : (
          <div
            className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 ${
              state === "uploaded" ? "bg-white/70" : "bg-white/80"
            }`}
          >
            <FileText
              className={`h-4 w-4 shrink-0 ${
                state === "uploaded" ? "text-emerald-600" : "text-amber-600"
              }`}
            />
            <div className="min-w-0 flex-1">
              <div className="text-[12px] font-medium text-slate-800 truncate">
                {state === "picked" ? picked.name : doc.fileName}
              </div>
              {state === "picked" && (
                <div className="text-[10.5px] text-slate-500">
                  {prettySize(picked.size)} · not uploaded yet
                </div>
              )}
            </div>
            {state === "picked" ? (
              <button
                type="button"
                onClick={onRemovePicked}
                disabled={disabled}
                aria-label="Remove file"
                className="shrink-0 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white ring-1 ring-amber-200 text-slate-400 hover:text-rose-600 hover:ring-rose-300 disabled:opacity-50 transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : (
              doc.url && (
                <a
                  href={doc.url}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-white ring-1 ring-emerald-200 px-2 py-1 text-[10.5px] font-semibold text-emerald-700 hover:ring-emerald-400 transition-colors"
                >
                  <Eye className="h-3 w-3" />
                  View
                </a>
              )
            )}
          </div>
        )}
      </div>

      {/* Replace action for uploaded / picked */}
      {state !== "empty" && (
        <button
          type="button"
          onClick={openPicker}
          disabled={disabled}
          className="mt-2 w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/70 ring-1 ring-amber-200 py-2 text-[11.5px] font-semibold text-amber-700 hover:ring-amber-400 disabled:opacity-50 transition-colors"
        >
          <UploadCloud className="h-3.5 w-3.5" />
          {state === "picked" ? "Choose a different file" : "Replace document"}
        </button>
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
