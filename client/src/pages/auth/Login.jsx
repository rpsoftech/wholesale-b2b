import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail,
  MailCheck,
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
  // Shown when the server says the email isn't verified yet.
  const [needsVerify, setNeedsVerify] = useState(false);
  const [resentVerify, setResentVerify] = useState(false);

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
    setNeedsVerify(false);
    setLoading(true);
    try {
      await retailerAuthApi.login(email.trim().toLowerCase(), password);
      setPhase("otp");
      setResendIn(45);
      toast.success("Verification code sent to your email");
    } catch (err) {
      const msg = err.message || "Invalid credentials";
      setError(msg);
      // The account exists but its email is still unverified — offer a resend.
      if (/verify your email/i.test(msg)) setNeedsVerify(true);
    } finally {
      setLoading(false);
    }
  };

  const resendVerificationEmail = async () => {
    if (!email) {
      setError("Enter your business email first");
      return;
    }
    setLoading(true);
    try {
      await retailerAuthApi.resendVerification(email.trim().toLowerCase());
      setResentVerify(true);
      toast.success("Verification link sent — check your inbox and spam folder");
    } catch (err) {
      toast.error(err.message || "Could not send the verification email");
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
          <span className="text-gold-bright italic">RP Gold.</span>
        </>
      }
      subhead="Sign in to track your KYC status, browse the catalogue and manage enquiries."
    >
      <div>
        <div className="mb-7">
          <h2 className="marcellus text-3xl sm:text-[2rem] text-ink leading-tight">
            {phase === "credentials"
              ? "Sign in to your account"
              : "Enter verification code"}
          </h2>
          <p className="mt-2 text-[14px] text-muted-ink">
            {phase === "credentials" ? (
              <>
                New to RP Gold?{" "}
                <Link
                  to="/register"
                  className="font-semibold text-gold hover:underline"
                >
                  Register as a retailer
                </Link>
              </>
            ) : (
              <>
                We emailed a 6-digit code to{" "}
                <span className="font-semibold text-ink">{email}</span>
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

        {needsVerify && phase === "credentials" && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 rounded-xl bg-amber-50 ring-1 ring-amber-200 px-3.5 py-3"
          >
            <div className="flex items-start gap-2.5">
              <MailCheck className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-[12.5px] text-amber-800 leading-relaxed">
                  {resentVerify
                    ? "We've sent a fresh verification link. Open it from your inbox (check Spam/Promotions too), then sign in again."
                    : "Your email isn't verified yet. We can send the verification link again."}
                </p>
                {!resentVerify && (
                  <button
                    type="button"
                    onClick={resendVerificationEmail}
                    disabled={loading}
                    className="mt-2 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-amber-700 hover:underline disabled:opacity-60 disabled:no-underline disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Mail className="h-3.5 w-3.5" />
                    )}
                    Resend verification email
                  </button>
                )}
              </div>
            </div>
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
                    className="text-[11px] font-semibold text-gold hover:underline"
                  >
                    Forgot password?
                  </Link>
                }
                trailing={
                  <button
                    type="button"
                    onClick={() => setShowPwd((s) => !s)}
                    className="flex h-7 w-7 items-center justify-center rounded-md text-muted-ink/70 hover:text-gold hover:bg-champagne"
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
                <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-muted-ink shrink-0">
                  <ShieldCheck className="h-3 w-3 text-emerald-600" />
                  Secure session
                </span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 sm:py-3.5 text-sm disabled:opacity-60 disabled:cursor-not-allowed rounded-full bg-gradient-to-b from-gold-bright to-gold text-ink font-semibold shadow-lg shadow-gold/25 hover:shadow-gold/45 transition-shadow"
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
                <label className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-ink">
                  6-digit verification code
                </label>
                <div className="relative mt-1.5">
                  <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-ink/70" />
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
                    className="w-full rounded-xl border border-line bg-white focus:border-gold focus:ring-2 focus:ring-gold/20 py-3 pl-10 pr-3.5 text-center text-[20px] font-semibold tracking-[0.5em] text-ink placeholder:tracking-[0.4em] placeholder:text-muted-ink/50 outline-none transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 sm:py-3.5 text-sm disabled:opacity-60 disabled:cursor-not-allowed rounded-full bg-gradient-to-b from-gold-bright to-gold text-ink font-semibold shadow-lg shadow-gold/25 hover:shadow-gold/45 transition-shadow"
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
                  className="inline-flex items-center gap-1.5 text-[13px] font-medium text-muted-ink hover:text-gold"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={resendOtp}
                  disabled={resendIn > 0 || loading}
                  className="text-[13px] font-semibold text-gold hover:underline disabled:text-muted-ink/60 disabled:no-underline disabled:cursor-not-allowed"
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
              <div className="flex-1 h-px bg-line" />
              <span className="text-[10px] uppercase tracking-[0.18em] text-muted-ink/70 font-semibold">
                Or
              </span>
              <div className="flex-1 h-px bg-line" />
            </div>

            <div className="rounded-2xl bg-ivory ring-1 ring-line p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold-pale/40 ring-1 ring-gold-pale text-gold shrink-0">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-semibold text-ink">
                    KYC pending or rejected?
                  </div>
                  <p className="mt-0.5 text-[12px] text-muted-ink leading-relaxed">
                    Sign in any time to track your application status or
                    re-upload documents.
                  </p>
                </div>
              </div>
            </div>
          </>
        )}

        <p className="mt-6 text-center text-[11px] text-muted-ink">
          By signing in, you agree to our{" "}
          <a className="hover:text-gold underline cursor-pointer">Terms</a>{" "}
          and{" "}
          <a className="hover:text-gold underline cursor-pointer">
            Privacy Policy
          </a>
          .
        </p>
      </div>
    </AuthLayout>
  );
}
