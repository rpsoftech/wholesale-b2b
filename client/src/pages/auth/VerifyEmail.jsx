import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  MailCheck,
  RefreshCw,
  ArrowRight,
  Clock,
  ShieldCheck,
  CheckCircle2,
  ArrowLeft,
  Loader2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import AuthLayout from "./AuthLayout";
import { retailerAuthApi } from "../../api/retailerAuth";

export default function VerifyEmail() {
  const location = useLocation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = params.get("token");

  // Token present → verification-link mode. Otherwise → "check your inbox" mode.
  if (token) return <TokenVerify token={token} navigate={navigate} />;
  return <AwaitInbox location={location} navigate={navigate} />;
}

/* ─────────────── Mode A — verifying the emailed link ─────────────── */
function TokenVerify({ token, navigate }) {
  const [state, setState] = useState("verifying"); // verifying | success | error
  const [message, setMessage] = useState("");
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return; // guard React 18 StrictMode double-invoke
    ran.current = true;
    retailerAuthApi
      .verifyEmail(token)
      .then((res) => {
        setState("success");
        setMessage(res.message || "Your email has been verified.");
      })
      .catch((err) => {
        setState("error");
        setMessage(err.message || "Verification link is invalid or expired.");
      });
  }, [token]);

  return (
    <AuthLayout
      eyebrow="Email Verification"
      headline={
        <>
          Confirming your
          <br />
          <span className="gold-shimmer italic">email address.</span>
        </>
      }
      subhead="Once verified you can sign in and upload your KYC documents for approval."
    >
      <div className="flex flex-col items-center text-center py-4">
        {state === "verifying" && (
          <>
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-100 to-amber-200 ring-1 ring-amber-300/60 mb-5">
              <Loader2 className="h-9 w-9 text-amber-700 animate-spin" />
            </div>
            <h2 className="marcellus text-2xl text-slate-800">
              Verifying your email…
            </h2>
            <p className="mt-2 text-[13px] text-slate-600">
              This only takes a moment.
            </p>
          </>
        )}

        {state === "success" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center"
          >
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-100 to-emerald-200 ring-1 ring-emerald-300/60 mb-5">
              <CheckCircle2 className="h-9 w-9 text-emerald-600" />
            </div>
            <h2 className="marcellus text-3xl text-slate-800">Email verified</h2>
            <p className="mt-3 text-[14px] text-slate-600 max-w-sm">
              {message} Sign in to continue to KYC document upload.
            </p>
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="btn-gold mt-6 inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium text-white"
            >
              Continue to sign in
              <ArrowRight className="h-4 w-4" />
            </button>
          </motion.div>
        )}

        {state === "error" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center"
          >
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-rose-100 to-rose-200 ring-1 ring-rose-300/60 mb-5">
              <XCircle className="h-9 w-9 text-rose-600" />
            </div>
            <h2 className="marcellus text-3xl text-slate-800">
              Verification failed
            </h2>
            <p className="mt-3 text-[14px] text-slate-600 max-w-sm">{message}</p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/verify-email"
                className="inline-flex items-center gap-2 rounded-xl bg-white ring-1 ring-slate-200 px-4 py-2.5 text-[13px] font-semibold text-slate-700 hover:ring-amber-300"
              >
                <RefreshCw className="h-4 w-4" />
                Request a new link
              </Link>
              <Link
                to="/login"
                className="text-[13px] font-semibold text-amber-700 hover:underline"
              >
                Sign in
              </Link>
            </div>
          </motion.div>
        )}
      </div>
    </AuthLayout>
  );
}

/* ─────────────── Mode B — awaiting the user to open their inbox ─────────────── */
function AwaitInbox({ location, navigate }) {
  const email = location.state?.email || "";
  const [resendIn, setResendIn] = useState(60);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  const resend = async () => {
    if (resendIn > 0 || !email) return;
    setLoading(true);
    try {
      const res = await retailerAuthApi.resendVerification(email);
      setResendIn(60);
      toast.success(res.message || "Verification link sent");
    } catch (err) {
      toast.error(err.message || "Could not resend the link");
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
          <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-100 to-amber-200 ring-1 ring-amber-300/60 mb-5">
            <span className="absolute inset-0 rounded-3xl bg-amber-300/40 blur-xl" />
            <MailCheck className="relative h-9 w-9 text-amber-700" />
          </div>
          <h2 className="marcellus text-3xl sm:text-[2rem] text-slate-800 leading-tight">
            Verify your email
          </h2>
          <p className="mt-3 text-[14px] text-slate-600 max-w-sm">
            We've sent a verification link to{" "}
            <span className="font-semibold text-slate-800">
              {email || "your registered email"}
            </span>
            . Click it to activate your account and proceed to KYC.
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
                {email
                  ? "Check your spam folder, or request a new link."
                  : "Sign in to resend a verification link to your inbox."}
              </p>
              {email ? (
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
              ) : (
                <Link
                  to="/login"
                  className="mt-2.5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-amber-700 hover:underline"
                >
                  Go to sign in
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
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
