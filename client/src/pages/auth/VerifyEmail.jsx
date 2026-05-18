import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  MailCheck,
  RefreshCw,
  ArrowRight,
  Clock,
  ShieldCheck,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";
import AuthLayout from "./AuthLayout";

export default function VerifyEmail() {
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email || "your registered email";
  const [resendIn, setResendIn] = useState(60);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  const resend = async () => {
    if (resendIn > 0) return;
    setLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 700));
      setResendIn(60);
      toast.success("New verification link sent");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Almost there"
      headline={
        <>
          One last step —
          <br />
          <span className="gold-shimmer italic">verify your email.</span>
        </>
      }
      subhead="Once verified, you'll be prompted to upload your KYC documents. Approval typically takes 18–24 hours."
    >
      <div>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col items-center text-center"
        >
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-100 to-amber-200 ring-1 ring-amber-300/60 mb-5"
          >
            <span className="absolute inset-0 rounded-3xl bg-amber-300/40 blur-xl" />
            <MailCheck className="relative h-9 w-9 text-amber-700" />
          </motion.div>

          <h2 className="marcellus text-3xl sm:text-[2rem] text-slate-800 leading-tight">
            Verify your email
          </h2>
          <p className="mt-3 text-[14px] text-slate-600 max-w-sm">
            We've sent a verification link to{" "}
            <span className="font-semibold text-slate-800">{email}</span>. Click
            it to activate your account and proceed to KYC.
          </p>
        </motion.div>

        {/* Onboarding progress */}
        <div className="mt-7 rounded-2xl bg-white/80 ring-1 ring-slate-200 p-4 sm:p-5">
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 mb-3">
            Your onboarding progress
          </div>
          <ol className="space-y-2.5">
            {[
              { label: "Account created", done: true },
              { label: "Email verification", active: true },
              { label: "KYC document upload", done: false },
              { label: "Admin approval", done: false },
            ].map((step, i) => (
              <li key={i} className="flex items-center gap-3">
                <div
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-semibold shrink-0 ${
                    step.done
                      ? "bg-emerald-500 text-white"
                      : step.active
                        ? "bg-amber-500 text-white shadow-md shadow-amber-500/30"
                        : "bg-slate-100 ring-1 ring-slate-200 text-slate-400"
                  }`}
                >
                  {step.done ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : step.active ? (
                    <span className="h-2 w-2 rounded-full bg-white blink-dot" />
                  ) : (
                    i + 1
                  )}
                </div>
                <span
                  className={`text-[13px] ${
                    step.done
                      ? "text-slate-700 font-medium line-through decoration-emerald-400"
                      : step.active
                        ? "text-amber-800 font-semibold"
                        : "text-slate-500"
                  }`}
                >
                  {step.label}
                </span>
                {step.active && (
                  <span className="ml-auto inline-flex items-center gap-1 rounded-md bg-amber-100 text-amber-700 px-1.5 py-0.5 text-[10px] font-semibold">
                    <Clock className="h-2.5 w-2.5" />
                    Pending
                  </span>
                )}
              </li>
            ))}
          </ol>
        </div>

        {/* Resend section */}
        <div className="mt-6 rounded-2xl bg-amber-50/70 ring-1 ring-amber-200 p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white ring-1 ring-amber-200 text-amber-700 shrink-0">
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[13px] font-semibold text-slate-800">
                Didn't receive the email?
              </div>
              <p className="mt-0.5 text-[12px] text-slate-600">
                Check your spam folder, or request a new link.
              </p>
              <button
                type="button"
                onClick={resend}
                disabled={resendIn > 0 || loading}
                className="mt-2.5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-amber-700 hover:underline disabled:text-slate-400 disabled:no-underline disabled:cursor-not-allowed"
              >
                {resendIn > 0
                  ? `Resend available in ${resendIn}s`
                  : "Resend verification link"}
                {resendIn === 0 && <ArrowRight className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[13px] font-medium text-slate-600 hover:text-amber-700 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="text-[13px] font-semibold text-amber-700 hover:underline text-left sm:text-right"
          >
            Already verified? Sign in
          </button>
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 text-[11px] text-slate-500">
          <ShieldCheck className="h-3 w-3 text-emerald-600" />
          Bank-grade encryption · Your details are never shared
        </div>
      </div>
    </AuthLayout>
  );
}
