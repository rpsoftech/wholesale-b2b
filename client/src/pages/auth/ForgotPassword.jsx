import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail,
  ArrowRight,
  ArrowLeft,
  Loader2,
  MailCheck,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import AuthLayout from "./AuthLayout";
import { TextField } from "./_components";
import { retailerAuthApi } from "../../api/retailerAuth";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [resendIn, setResendIn] = useState(0);

  const submit = async (e) => {
    e.preventDefault();
    if (!email) {
      setError("Please enter your email");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Invalid email format");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await retailerAuthApi.forgotPassword(email.trim().toLowerCase());
      setSent(true);
      startResendTimer();
      toast.success("Reset link sent — check your email");
    } catch (err) {
      setError(err.message || "Could not send reset link");
    } finally {
      setLoading(false);
    }
  };

  const startResendTimer = () => {
    setResendIn(45);
    const id = setInterval(() => {
      setResendIn((t) => {
        if (t <= 1) {
          clearInterval(id);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  };

  const resend = async () => {
    if (resendIn > 0) return;
    setLoading(true);
    try {
      await retailerAuthApi.forgotPassword(email.trim().toLowerCase());
      startResendTimer();
      toast.success("New reset link sent");
    } catch (err) {
      toast.error(err.message || "Could not resend the link");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Account Recovery"
      headline={
        <>
          Forgot your password?
          <br />
          <span className="gold-shimmer italic">We'll help you back.</span>
        </>
      }
      subhead="Enter your registered business email and we'll send you a secure link to reset your password."
    >
      <AnimatePresence mode="wait">
        {!sent ? (
          <motion.div
            key="form"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.3 }}
          >
            <div className="mb-7">
              <h2 className="marcellus text-3xl sm:text-[2rem] text-slate-800 leading-tight">
                Reset your password
              </h2>
              <p className="mt-2 text-[14px] text-slate-600">
                Type the email you used during registration and we'll send a
                reset link valid for 30 minutes.
              </p>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 flex items-start gap-2.5 rounded-xl bg-rose-50 ring-1 ring-rose-200 px-3.5 py-2.5"
              >
                <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                <span className="text-[12.5px] text-rose-700 font-medium">
                  {error}
                </span>
              </motion.div>
            )}

            <form onSubmit={submit} className="space-y-4">
              <TextField
                label="Business email"
                type="email"
                autoComplete="email"
                icon={Mail}
                placeholder="you@business.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError("");
                }}
                disabled={loading}
                required
              />

              <button
                type="submit"
                disabled={loading}
                className="btn-gold w-full inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 sm:py-3.5 text-sm font-medium text-white disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending link…
                  </>
                ) : (
                  <>
                    Send reset link
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <Link
              to="/login"
              className="mt-6 inline-flex items-center gap-2 text-[13px] font-medium text-slate-600 hover:text-amber-700 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to sign in
            </Link>

            <div className="mt-8 rounded-2xl bg-white/70 ring-1 ring-slate-200 p-4 sm:p-5">
              <div className="text-[13px] font-semibold text-slate-800 mb-1.5">
                Didn't register yet?
              </div>
              <p className="text-[12px] text-slate-600 leading-relaxed">
                If you don't have an account,{" "}
                <Link
                  to="/register"
                  className="font-semibold text-amber-700 hover:underline"
                >
                  register as a retailer
                </Link>{" "}
                — KYC reviewed within 24 hours.
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="sent"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex flex-col items-center text-center">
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
                Check your inbox
              </h2>
              <p className="mt-3 text-[14px] text-slate-600 max-w-sm">
                We've sent a password reset link to{" "}
                <span className="font-semibold text-slate-800">{email}</span>.
                The link expires in 30 minutes.
              </p>

              <div className="mt-7 w-full rounded-2xl bg-white/80 ring-1 ring-slate-200 p-4 sm:p-5 text-left">
                <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 mb-3">
                  Next steps
                </div>
                <ol className="space-y-2.5">
                  {[
                    "Open the email from RP Gold Jewellers",
                    "Click the secure reset link",
                    "Choose a new password and sign in",
                  ].map((step, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-100 ring-1 ring-amber-200 text-amber-700 text-[10px] font-semibold shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span className="text-[13px] text-slate-700 leading-relaxed">
                        {step}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3 w-full">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 text-[13px] font-medium text-slate-600 hover:text-amber-700 transition-colors"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to sign in
                </Link>
                <button
                  type="button"
                  onClick={resend}
                  disabled={resendIn > 0 || loading}
                  className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-amber-700 hover:underline disabled:text-slate-400 disabled:no-underline disabled:cursor-not-allowed"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                  />
                  {resendIn > 0 ? `Resend in ${resendIn}s` : "Resend link"}
                </button>
              </div>

              <p className="mt-6 text-[11px] text-slate-500 max-w-sm">
                Didn't get the email? Check your spam folder, or contact us at{" "}
                <a
                  href="mailto:support@rpgold.com"
                  className="text-amber-700 hover:underline"
                >
                  support@rpgold.com
                </a>
                .
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </AuthLayout>
  );
}
