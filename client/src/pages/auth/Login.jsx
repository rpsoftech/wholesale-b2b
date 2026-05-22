import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Loader2,
  ShieldCheck,
  AlertCircle,
  KeyRound,
} from "lucide-react";
import { toast } from "sonner";
import AuthLayout from "./AuthLayout";
import { TextField, Toggle } from "./_components";
import { retailerAuthApi } from "../../api/retailerAuth";
import { useRetailerAuth } from "../../context/RetailerAuthContext";

// Where to send the retailer after a successful login.
function destinationFor(retailer) {
  const stage = retailer?.kycStage;
  if (stage === "KYC_PENDING" || stage === "RESUBMIT_REQUIRED") return "/kyc";
  // Approved retailers go straight to their self-service portal.
  if (stage === "APPROVED") return "/portal/dashboard";
  return "/kyc-status";
}

export default function Login() {
  const navigate = useNavigate();
  const { retailer, setRetailer } = useRetailerAuth();
  const [phase, setPhase] = useState("credentials"); // credentials | otp

  // credentials
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPwd, setShowPwd] = useState(false);

  // otp
  const [otp, setOtp] = useState("");
  const [resendIn, setResendIn] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  // Already signed in — skip the login screen.
  useEffect(() => {
    if (retailer) navigate(destinationFor(retailer), { replace: true });
  }, [retailer, navigate]);

  const submitCredentials = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please enter both email and password");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await retailerAuthApi.login(email.trim().toLowerCase(), password);
      setPhase("otp");
      setResendIn(45);
      toast.success("Verification code sent to your email");
    } catch (err) {
      setError(err.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  const submitOtp = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setError("Enter the 6-digit code from your email");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await retailerAuthApi.verifyOtp(
        email.trim().toLowerCase(),
        otp
      );
      // Seed the context so RequireRetailer lets the next route through
      // (the verify-otp payload is the same shape as /me).
      setRetailer(res.data);
      toast.success("Signed in successfully");
      navigate(destinationFor(res.data), { replace: true });
    } catch (err) {
      setError(err.message || "Invalid code");
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async () => {
    if (resendIn > 0) return;
    setLoading(true);
    try {
      await retailerAuthApi.resendOtp(email.trim().toLowerCase());
      setResendIn(45);
      toast.success("New code sent");
    } catch (err) {
      toast.error(err.message || "Could not resend code");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Retailer Login"
      headline={
        <>
          Welcome back to
          <br />
          <span className="gold-shimmer italic">RP Gold.</span>
        </>
      }
      subhead="Sign in to track your KYC status, browse the catalogue and manage enquiries."
    >
      <div>
        <div className="mb-7">
          <h2 className="marcellus text-3xl sm:text-[2rem] text-slate-800 leading-tight">
            {phase === "credentials"
              ? "Sign in to your account"
              : "Enter verification code"}
          </h2>
          <p className="mt-2 text-[14px] text-slate-600">
            {phase === "credentials" ? (
              <>
                New to RP Gold?{" "}
                <Link
                  to="/register"
                  className="font-semibold text-amber-700 hover:underline"
                >
                  Register as a retailer
                </Link>
              </>
            ) : (
              <>
                We emailed a 6-digit code to{" "}
                <span className="font-semibold text-slate-800">{email}</span>
              </>
            )}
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

        <AnimatePresence mode="wait">
          {phase === "credentials" ? (
            <motion.form
              key="credentials"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.25 }}
              onSubmit={submitCredentials}
              className="space-y-4"
            >
              <TextField
                label="Business email"
                type="email"
                autoComplete="email"
                placeholder="you@business.com"
                icon={Mail}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                required
              />
              <TextField
                label="Password"
                type={showPwd ? "text" : "password"}
                autoComplete="current-password"
                placeholder="••••••••"
                icon={Lock}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                required
                aside={
                  <Link
                    to="/forgot-password"
                    className="text-[11px] font-semibold text-amber-700 hover:underline"
                  >
                    Forgot password?
                  </Link>
                }
                trailing={
                  <button
                    type="button"
                    onClick={() => setShowPwd((s) => !s)}
                    className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:text-amber-700 hover:bg-slate-100"
                    aria-label="Toggle password visibility"
                    tabIndex={-1}
                  >
                    {showPwd ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                }
              />

              <div className="flex items-center justify-between gap-2 pt-1">
                <Toggle
                  checked={remember}
                  onChange={setRemember}
                  label="Keep me signed in"
                />
                <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-slate-500 shrink-0">
                  <ShieldCheck className="h-3 w-3 text-emerald-600" />
                  Secure session
                </span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-gold w-full inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 sm:py-3.5 text-sm font-medium text-white disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending code…
                  </>
                ) : (
                  <>
                    Continue
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </motion.form>
          ) : (
            <motion.form
              key="otp"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.25 }}
              onSubmit={submitOtp}
              className="space-y-4"
            >
              <div>
                <label className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-600">
                  6-digit verification code
                </label>
                <div className="relative mt-1.5">
                  <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    autoFocus
                    maxLength={6}
                    placeholder="––––––"
                    value={otp}
                    onChange={(e) =>
                      setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    disabled={loading}
                    className="w-full rounded-xl bg-slate-50 ring-1 ring-slate-200 focus:ring-2 focus:ring-amber-300 focus:bg-white py-3 pl-10 pr-3.5 text-center text-[20px] font-semibold tracking-[0.5em] text-slate-800 placeholder:tracking-[0.4em] placeholder:text-slate-300 outline-none transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="btn-gold w-full inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 sm:py-3.5 text-sm font-medium text-white disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Verifying…
                  </>
                ) : (
                  <>
                    Verify &amp; sign in
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setPhase("credentials");
                    setOtp("");
                    setError("");
                  }}
                  className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-600 hover:text-amber-700"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={resendOtp}
                  disabled={resendIn > 0 || loading}
                  className="text-[13px] font-semibold text-amber-700 hover:underline disabled:text-slate-400 disabled:no-underline disabled:cursor-not-allowed"
                >
                  {resendIn > 0 ? `Resend code in ${resendIn}s` : "Resend code"}
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {phase === "credentials" && (
          <>
            <div className="my-6 flex items-center gap-3">
              <div className="flex-1 h-px bg-slate-200" />
              <span className="text-[10px] uppercase tracking-[0.18em] text-slate-400 font-semibold">
                Or
              </span>
              <div className="flex-1 h-px bg-slate-200" />
            </div>

            <div className="rounded-2xl bg-[#faf8f2] ring-1 ring-slate-200 p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 ring-1 ring-amber-200 text-amber-700 shrink-0">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-semibold text-slate-800">
                    KYC pending or rejected?
                  </div>
                  <p className="mt-0.5 text-[12px] text-slate-600 leading-relaxed">
                    Sign in any time to track your application status or
                    re-upload documents.
                  </p>
                </div>
              </div>
            </div>
          </>
        )}

        <p className="mt-6 text-center text-[11px] text-slate-500">
          By signing in, you agree to our{" "}
          <a className="hover:text-amber-700 underline cursor-pointer">Terms</a>{" "}
          and{" "}
          <a className="hover:text-amber-700 underline cursor-pointer">
            Privacy Policy
          </a>
          .
        </p>
      </div>
    </AuthLayout>
  );
}
