import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  Loader2,
  Mail,
  Lock,
  ShieldCheck,
  Package,
  Users,
  Inbox,
  Sparkles,
  Lightbulb,
  KeyRound,
  Fingerprint,
  Activity,
} from "lucide-react";
import { adminAuthApi } from "../../api/adminAuth";
import { useAuth } from "../../context/AuthContext";
import { RPGoldMark, GoldWordmark } from "../../components/brand/Brand";

const SHOWCASE_IMG =
  "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=1400&h=1800&q=75&auto=format&fit=crop";

const ADMIN_FEATURES = [
  {
    icon: Package,
    title: "Catalogue & inventory",
    desc: "Manage products, variants and stock from one place.",
  },
  {
    icon: Users,
    title: "Retailer KYC & approvals",
    desc: "Onboard, verify and approve B2B retailers.",
  },
  {
    icon: Inbox,
    title: "Enquiries & quotations",
    desc: "Track bulk enquiries and send quotes end-to-end.",
  },
];

const SECURITY_CHIPS = [
  { icon: Fingerprint, label: "Two-factor authentication required" },
  { icon: ShieldCheck, label: "End-to-end encrypted session" },
  { icon: Activity, label: "All admin actions audit logged" },
];

const MOBILE_CHIPS = [
  { icon: Fingerprint, label: "2FA" },
  { icon: ShieldCheck, label: "Encrypted" },
  { icon: Activity, label: "Audited" },
];

export default function AdminLogin() {
  const navigate = useNavigate();
  const { admin, refresh } = useAuth();

  const [step, setStep] = useState("creds");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [remember, setRemember] = useState(true);
  const [otpDigits, setOtpDigits] = useState(Array(6).fill(""));
  const [loading, setLoading] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const otpRefs = useRef([]);

  useEffect(() => {
    if (admin) navigate("/admin/dashboard", { replace: true });
  }, [admin, navigate]);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  const submitCreds = async (e) => {
    e.preventDefault();
    if (!email || !password) return toast.error("Email and password required");
    setLoading(true);
    try {
      await adminAuthApi.login(email, password);
      toast.success("OTP sent to your email");
      setStep("otp");
      setResendIn(60);
      setTimeout(() => otpRefs.current[0]?.focus(), 50);
    } catch (err) {
      toast.error(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (idx, val) => {
    const v = val.replace(/\D/g, "").slice(0, 1);
    const next = [...otpDigits];
    next[idx] = v;
    setOtpDigits(next);
    if (v && idx < 5) otpRefs.current[idx + 1]?.focus();
  };

  const handleOtpKeyDown = (idx, e) => {
    if (e.key === "Backspace" && !otpDigits[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
    if (e.key === "ArrowLeft" && idx > 0) otpRefs.current[idx - 1]?.focus();
    if (e.key === "ArrowRight" && idx < 5) otpRefs.current[idx + 1]?.focus();
  };

  const handleOtpPaste = (e) => {
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!text) return;
    const next = Array(6).fill("");
    for (let i = 0; i < text.length; i++) next[i] = text[i];
    setOtpDigits(next);
    otpRefs.current[Math.min(text.length, 5)]?.focus();
  };

  const submitOtp = async (e) => {
    e.preventDefault();
    const otp = otpDigits.join("");
    if (otp.length !== 6) return toast.error("Enter the 6-digit code");
    setLoading(true);
    try {
      await adminAuthApi.verifyOtp(email, otp);
      await refresh();
      toast.success("Welcome back!");
      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      toast.error(err.message || "Invalid code");
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    setLoading(true);
    try {
      await adminAuthApi.resendOtp(email);
      toast.success("New code sent");
      setResendIn(60);
      setOtpDigits(Array(6).fill(""));
      otpRefs.current[0]?.focus();
    } catch (err) {
      toast.error(err.message || "Resend failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white poppins text-slate-800">
      <div className="grid min-h-screen lg:grid-cols-12">
        {/* LEFT — admin showcase panel (lg+) */}
        <aside className="relative hidden lg:col-span-5 lg:flex xl:col-span-6">
          <img
            src={SHOWCASE_IMG}
            alt="RP Gold admin console"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-slate-950/60" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/40 to-slate-950/85" />

          <div className="relative flex w-full flex-col justify-between p-10 xl:p-14">
            <AdminBrandPanel />
          </div>
        </aside>

        {/* RIGHT — form panel */}
        <main className="relative flex min-h-screen flex-col lg:col-span-7 xl:col-span-6">
          {/* Top bar — desktop & tablet */}
          <div className="hidden items-center justify-between gap-2 border-b border-slate-200 px-4 py-3.5 sm:flex sm:gap-3 sm:px-6 sm:py-4 lg:px-8 lg:py-5">
            <Link
              to="/"
              className="inline-flex shrink-0 items-center gap-1.5 text-[12.5px] font-medium text-slate-600 transition-colors hover:text-amber-700 sm:gap-2 sm:text-[13px]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Back to home</span>
              <span className="sm:hidden">Home</span>
            </Link>

            <Link to="/" className="flex min-w-0 items-center gap-2 lg:hidden">
              <RPGoldMark size={28} />
              <GoldWordmark size="text-sm sm:text-base" className="truncate" />
            </Link>

            <div className="hidden shrink-0 items-center gap-2 text-[11px] text-slate-500 lg:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 blink-dot" />
              Secure · 256-bit encrypted
            </div>
          </div>

          {/* Mobile-only hero banner */}
          <MobileHero />

          {/* Form content */}
          <div className="flex flex-1 items-start justify-center px-4 py-6 sm:items-center sm:px-6 sm:py-10 md:px-8 lg:px-10">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="w-full max-w-md"
            >
              <div className="mb-7">
                <h2 className="marcellus text-3xl sm:text-[2rem] text-slate-800 leading-tight">
                  {step === "creds"
                    ? "Sign in to admin console"
                    : "Enter verification code"}
                </h2>
                <p className="mt-2 text-[14px] text-slate-600">
                  {step === "creds" ? (
                    <>Use your RP Gold staff credentials to continue.</>
                  ) : (
                    <>
                      We emailed a 6-digit code to{" "}
                      <span className="font-semibold text-slate-800">
                        {email}
                      </span>
                    </>
                  )}
                </p>
              </div>

              <AnimatePresence mode="wait">
                {step === "creds" ? (
                  <motion.form
                    key="creds"
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.25 }}
                    onSubmit={submitCreds}
                    className="space-y-4"
                  >
                    <Field label="Work email">
                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          type="email"
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@rpgold.com"
                          disabled={loading}
                          required
                          className="w-full rounded-xl bg-slate-50 ring-1 ring-slate-200 focus:ring-2 focus:ring-amber-300 focus:bg-white py-2.5 sm:py-3 pl-10 pr-3.5 text-[15px] sm:text-[14px] text-slate-800 placeholder:text-slate-400 outline-none transition-all"
                        />
                      </div>
                    </Field>

                    <Field
                      label="Password"
                      aside={
                        <a className="text-[11px] font-semibold text-amber-700 hover:underline cursor-pointer">
                          Forgot password?
                        </a>
                      }
                    >
                      <div className="relative">
                        <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          type={showPwd ? "text" : "password"}
                          autoComplete="current-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          disabled={loading}
                          required
                          className="w-full rounded-xl bg-slate-50 ring-1 ring-slate-200 focus:ring-2 focus:ring-amber-300 focus:bg-white py-2.5 sm:py-3 pl-10 pr-11 text-[15px] sm:text-[14px] text-slate-800 placeholder:text-slate-400 outline-none transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPwd((s) => !s)}
                          tabIndex={-1}
                          aria-label="Toggle password visibility"
                          className="absolute right-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:text-amber-700 hover:bg-slate-100"
                        >
                          {showPwd ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </Field>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <label className="flex cursor-pointer items-center gap-2.5 select-none">
                        <button
                          type="button"
                          onClick={() => setRemember((v) => !v)}
                          role="switch"
                          aria-checked={remember}
                          className={`relative h-5 w-9 rounded-full transition-colors ${
                            remember
                              ? "bg-gradient-to-r from-amber-400 to-amber-600"
                              : "bg-slate-300"
                          }`}
                        >
                          <span
                            className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${
                              remember ? "left-[18px]" : "left-0.5"
                            }`}
                          />
                        </button>
                        <span className="text-[12.5px] text-slate-600">
                          Keep me signed in
                        </span>
                      </label>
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

                    <div className="flex items-start gap-2 pt-1 text-[12px] text-slate-500">
                      <Lightbulb className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-500" />
                      <span>
                        A 6-digit verification code will be emailed to your
                        registered staff address.
                      </span>
                    </div>
                  </motion.form>
                ) : (
                  <motion.form
                    key="otp"
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.25 }}
                    onSubmit={submitOtp}
                    className="space-y-5"
                  >
                    <div>
                      <label className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-600">
                        6-digit verification code
                      </label>
                      <div
                        className="mt-2 flex justify-between gap-2 sm:gap-2.5"
                        onPaste={handleOtpPaste}
                      >
                        {otpDigits.map((d, i) => (
                          <input
                            key={i}
                            ref={(el) => (otpRefs.current[i] = el)}
                            type="text"
                            inputMode="numeric"
                            maxLength={1}
                            value={d}
                            onChange={(e) => handleOtpChange(i, e.target.value)}
                            onKeyDown={(e) => handleOtpKeyDown(i, e)}
                            disabled={loading}
                            className={`marcellus h-14 w-full rounded-xl bg-slate-50 ring-1 text-center text-2xl text-slate-800 outline-none transition-all focus:bg-white focus:ring-2 focus:ring-amber-300 ${
                              d ? "ring-2 ring-amber-300 bg-white" : "ring-slate-200"
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-gold w-full inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 sm:py-3.5 text-sm font-medium text-white disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Verifying…
                        </>
                      ) : (
                        <>
                          <KeyRound className="h-4 w-4" />
                          Verify &amp; sign in
                        </>
                      )}
                    </button>

                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setStep("creds");
                          setOtpDigits(Array(6).fill(""));
                        }}
                        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-600 hover:text-amber-700"
                      >
                        <ArrowLeft className="h-4 w-4" />
                        Back
                      </button>
                      <button
                        type="button"
                        onClick={resend}
                        disabled={resendIn > 0 || loading}
                        className="text-[13px] font-semibold text-amber-700 hover:underline disabled:text-slate-400 disabled:no-underline disabled:cursor-not-allowed"
                      >
                        {resendIn > 0
                          ? `Resend code in ${resendIn}s`
                          : "Resend code"}
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>

              {step === "creds" && (
                <>
                  <div className="my-6 flex items-center gap-3">
                    <div className="flex-1 h-px bg-slate-200" />
                    <span className="text-[10px] uppercase tracking-[0.18em] text-slate-400 font-semibold">
                      Staff access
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
                          Need access?
                        </div>
                        <p className="mt-0.5 text-[12px] text-slate-600 leading-relaxed">
                          Admin accounts are provisioned by the RP Gold owner.
                          Contact your administrator to request access or
                          recover your account.
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              )}

              <p className="mt-6 text-center text-[11px] text-slate-500">
                By signing in, you agree to our{" "}
                <a className="hover:text-amber-700 underline cursor-pointer">
                  Terms
                </a>{" "}
                and{" "}
                <a className="hover:text-amber-700 underline cursor-pointer">
                  Privacy Policy
                </a>
                .
              </p>
            </motion.div>
          </div>

          {/* Footer */}
          <footer className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-t border-slate-200 px-4 py-4 text-[11px] text-slate-500 sm:px-6 sm:py-5 lg:px-8">
            <span className="truncate">© 2026 RP Gold Jewellers · Admin Console</span>
            <div className="flex shrink-0 items-center gap-3 sm:gap-4">
              <a className="cursor-pointer hover:text-amber-700">Privacy</a>
              <a className="cursor-pointer hover:text-amber-700">Terms</a>
              <a className="hidden cursor-pointer hover:text-amber-700 sm:inline">
                Support
              </a>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}

function Field({ label, aside, children }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-600">
          {label}
        </label>
        {aside}
      </div>
      {children}
    </div>
  );
}

function AdminBrandPanel() {
  return (
    <>
      {/* Top: logo lockup */}
      <Link to="/" className="flex items-center gap-3">
        <motion.div
          whileHover={{ rotate: -8, scale: 1.05 }}
          transition={{ duration: 0.4 }}
        >
          <RPGoldMark size={46} />
        </motion.div>
        <div className="leading-tight">
          <GoldWordmark size="text-xl" />
          <div className="mt-0.5 text-[10px] uppercase tracking-[0.28em] text-white/55">
            Admin · Control · Console
          </div>
        </div>
      </Link>

      {/* Middle: headline + showcase */}
      <div className="my-auto max-w-md py-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-5 inline-flex items-center gap-2 rounded-full bg-amber-400/15 px-3 py-1 text-[11px] font-medium text-amber-300 ring-1 ring-amber-300/30"
        >
          <Sparkles className="h-3 w-3" />
          Admin Console · v0.1
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="marcellus text-4xl leading-[1.05] tracking-tight text-white xl:text-5xl"
        >
          Run RP Gold from{" "}
          <span className="gold-shimmer italic">one panel.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="mt-5 text-[15px] leading-relaxed text-white/70"
        >
          Catalogue, daily live rates, retailer approvals, enquiries and
          quotations — built end-to-end for wholesale jewellers.
        </motion.p>

        {/* Admin feature highlights */}
        <motion.ul
          initial="hidden"
          animate="show"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.08, delayChildren: 0.35 } },
          }}
          className="mt-8 space-y-3"
        >
          {ADMIN_FEATURES.map((f) => (
            <motion.li
              key={f.title}
              variants={{
                hidden: { opacity: 0, y: 10 },
                show: { opacity: 1, y: 0 },
              }}
              className="flex items-start gap-3 rounded-2xl bg-white/[0.06] p-3.5 ring-1 ring-white/10"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300 ring-1 ring-amber-300/25">
                <f.icon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <div className="text-[13.5px] font-semibold text-white leading-snug">
                  {f.title}
                </div>
                <div className="mt-0.5 text-[12px] text-white/65 leading-relaxed">
                  {f.desc}
                </div>
              </div>
            </motion.li>
          ))}
        </motion.ul>

        {/* Security chips */}
        <motion.ul
          initial="hidden"
          animate="show"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.08, delayChildren: 0.55 } },
          }}
          className="mt-6 space-y-2"
        >
          {SECURITY_CHIPS.map((chip) => (
            <motion.li
              key={chip.label}
              variants={{
                hidden: { opacity: 0, x: -12 },
                show: { opacity: 1, x: 0 },
              }}
              className="flex items-center gap-3 text-sm text-white/85"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-amber-300 ring-1 ring-white/15">
                <chip.icon className="h-3.5 w-3.5" />
              </span>
              {chip.label}
            </motion.li>
          ))}
        </motion.ul>
      </div>

      {/* Bottom */}
      <div className="flex items-center justify-between text-[11px] text-white/50">
        <span>RP Gold Jewellers · Internal use only</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 blink-dot" />
          Systems operational
        </span>
      </div>
    </>
  );
}

function MobileHero() {
  return (
    <div className="relative overflow-hidden sm:hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800" />
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          background:
            "radial-gradient(circle at 20% 0%, rgba(251, 191, 36, 0.35), transparent 55%), radial-gradient(circle at 90% 100%, rgba(245, 158, 11, 0.25), transparent 50%)",
        }}
      />
      <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-amber-400/20 blur-3xl" />

      <div className="relative px-5 pt-5 pb-6">
        {/* Top row: back link + brand */}
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[11.5px] font-medium text-white/90 ring-1 ring-white/15 backdrop-blur transition-colors active:bg-white/15"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Home
          </Link>
          <Link to="/" className="flex items-center gap-2">
            <RPGoldMark size={30} />
            <GoldWordmark size="text-base" />
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-2.5 py-1 text-[10.5px] font-medium text-amber-300 ring-1 ring-amber-300/30"
        >
          <Sparkles className="h-3 w-3" />
          Admin Console
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.12 }}
          className="marcellus mt-2.5 text-[1.7rem] leading-[1.1] tracking-tight text-white"
        >
          Run RP Gold from one panel.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.18 }}
          className="mt-2 text-[12.5px] leading-relaxed text-white/70"
        >
          Catalogue, live rates, retailer approvals — all in one place.
        </motion.p>

        {/* Security chip strip */}
        <motion.ul
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.28 }}
          className="mt-4 flex items-center justify-between gap-1.5"
        >
          {MOBILE_CHIPS.map((chip) => (
            <li
              key={chip.label}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-white/[0.06] px-2 py-1.5 text-[10.5px] font-medium text-white/80 ring-1 ring-white/10"
            >
              <chip.icon className="h-3 w-3 shrink-0 text-amber-300" />
              <span className="truncate">{chip.label}</span>
            </li>
          ))}
        </motion.ul>
      </div>

      <div className="h-2 bg-gradient-to-b from-slate-800/80 to-transparent" />
    </div>
  );
}
