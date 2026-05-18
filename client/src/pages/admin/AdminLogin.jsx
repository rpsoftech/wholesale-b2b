import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Eye,
  EyeOff,
  ArrowLeft,
  Loader2,
  Mail,
  Lock,
  ShieldCheck,
  TrendingUp,
  Package,
  Users,
  Sparkles,
  Lightbulb,
} from "lucide-react";
import { adminAuthApi } from "../../api/adminAuth";
import { useAuth } from "../../context/AuthContext";

const HIGHLIGHTS = [
  { icon: Package, label: "Catalogue", value: "2,184" },
  { icon: Users, label: "Retailers", value: "42" },
  { icon: TrendingUp, label: "GMV · 30d", value: "₹38.2 L" },
];

// RP GOLD mark — gold gradient circle swoosh + stylized R monogram
function RPGoldMark({ size = 80 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="rpGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="25%" stopColor="#facc15" />
          <stop offset="55%" stopColor="#d4a017" />
          <stop offset="100%" stopColor="#a16207" />
        </linearGradient>
        <linearGradient id="rpGold2" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fef3c7" />
          <stop offset="50%" stopColor="#eab308" />
          <stop offset="100%" stopColor="#854d0e" />
        </linearGradient>
      </defs>

      {/* Outer top swoosh */}
      <path
        d="M28 25 Q60 8, 96 28 Q108 38, 108 60"
        stroke="url(#rpGold)"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      {/* Outer left arc */}
      <path
        d="M22 38 Q10 60, 22 86 Q30 100, 50 104"
        stroke="url(#rpGold)"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      {/* Stylized R inner — vertical stem */}
      <path
        d="M52 36 L52 88"
        stroke="url(#rpGold2)"
        strokeWidth="6"
        strokeLinecap="round"
      />
      {/* R bowl */}
      <path
        d="M52 36 Q78 36, 80 52 Q80 64, 64 66 L52 66"
        stroke="url(#rpGold2)"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {/* R leg */}
      <path
        d="M62 66 Q72 78, 84 92"
        stroke="url(#rpGold2)"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />
      {/* Bottom flourish under R */}
      <path
        d="M36 96 Q60 110, 92 100"
        stroke="url(#rpGold)"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

function GoldWordmark({ size = "text-3xl" }) {
  return (
    <span
      className={`marcellus ${size} font-normal tracking-wide bg-gradient-to-br from-amber-200 via-yellow-500 to-amber-700 bg-clip-text text-transparent`}
    >
      RP GOLD
    </span>
  );
}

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
    <div className="min-h-screen admin-bg poppins flex justify-center relative overflow-hidden">
      {/* Ambient gold decoration — covers the whole viewport so there's no hard seam */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Big diffuse top-left glow — anchors the brand side */}
        <div className="absolute -top-56 -left-56 h-[44rem] w-[44rem] rounded-full bg-amber-300/18 blur-3xl" />
        {/* Mid-left soft halo */}
        <div className="absolute top-1/2 left-[12%] -translate-y-1/2 h-[32rem] w-[32rem] rounded-full bg-amber-200/14 blur-3xl" />
        {/* Bottom-left wash for depth */}
        <div className="absolute -bottom-40 left-[8%] h-[28rem] w-[28rem] rounded-full bg-yellow-400/10 blur-3xl" />
        {/* Faint transition halo near the seam */}
        <div className="absolute top-1/3 left-[44%] h-[36rem] w-[36rem] rounded-full bg-amber-100/10 blur-3xl" />
        {/* Very soft right-side warmth so the form area isn't cold-blue */}
        <div className="absolute -bottom-32 -right-32 h-[28rem] w-[28rem] rounded-full bg-amber-100/8 blur-3xl" />

        {/* Decorative concentric arcs — anchored to the brand side, bleeds slightly */}
        <svg
          className="absolute opacity-[0.12]"
          style={{ left: "30%", top: "50%", transform: "translate(-50%, -50%)" }}
          width="720"
          height="720"
          viewBox="0 0 600 600"
          fill="none"
        >
          <defs>
            <radialGradient id="bgGold" cx="50%" cy="50%" r="50%">
              <stop offset="40%" stopColor="#d4a017" stopOpacity="0" />
              <stop offset="100%" stopColor="#d4a017" stopOpacity="1" />
            </radialGradient>
          </defs>
          <circle cx="300" cy="300" r="290" stroke="url(#bgGold)" strokeWidth="1.4" />
          <circle cx="300" cy="300" r="230" stroke="url(#bgGold)" strokeWidth="1.1" />
          <circle cx="300" cy="300" r="170" stroke="url(#bgGold)" strokeWidth="0.9" />
          <circle cx="300" cy="300" r="110" stroke="url(#bgGold)" strokeWidth="0.7" />
          <circle cx="300" cy="300" r="60" stroke="url(#bgGold)" strokeWidth="0.5" />
        </svg>
      </div>

      <div className="relative flex w-full max-w-[1280px]">
      {/* LEFT: RP GOLD brand panel */}
      <aside className="hidden lg:flex w-[55%] xl:w-[58%] relative flex-col px-10 xl:px-14 py-12">
        {/* Top: Logo + wordmark */}
        <div className="relative flex items-center gap-3">
          <RPGoldMark size={56} />
          <div>
            <GoldWordmark size="text-xl" />
            <div className="text-[10px] uppercase tracking-[0.3em] text-slate-500 mt-0.5">
              Bullion · Jewellery · Wholesale
            </div>
          </div>
        </div>

        {/* Hero copy */}
        <div className="relative mt-auto mb-auto py-12">
          <div className="inline-flex items-center gap-2 rounded-full admin-glass px-3 py-1 text-[11px] font-medium text-slate-600 mb-6">
            <Sparkles className="h-3 w-3 text-amber-500" />
            B2B Commerce Suite · v0.1
          </div>

          <h1 className="marcellus text-4xl xl:text-5xl text-slate-800 leading-[1.1] tracking-tight">
            Where craftsmanship
            <br />
            <span className="bg-gradient-to-br from-amber-500 via-yellow-500 to-amber-700 bg-clip-text text-transparent italic">
              meets commerce.
            </span>
          </h1>

          <p className="mt-5 text-sm text-slate-600 leading-relaxed max-w-md">
            One control panel to run your gold catalogue, daily live rates,
            retailer approvals, enquiries and quotations — built end-to-end for
            wholesale jewellers.
          </p>

          {/* Live gold rate widget */}
          <div className="mt-7 max-w-md admin-card rounded-2xl p-4 flex items-center gap-4 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-100/40 via-transparent to-yellow-100/30 pointer-events-none" />
            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 via-yellow-400 to-amber-600 text-white">
              <span className="text-base font-bold marcellus">Au</span>
            </div>
            <div className="relative flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Live · 22K Gold
                </span>
                <span className="flex items-center gap-0.5 rounded-md bg-emerald-100 text-emerald-700 px-1.5 py-0.5 text-[10px] font-semibold">
                  <TrendingUp className="h-2.5 w-2.5" />
                  +0.42%
                </span>
              </div>
              <div className="mt-0.5 flex items-end gap-1">
                <span className="marcellus text-2xl text-slate-800">₹7,185</span>
                <span className="text-xs text-slate-500 pb-1">/g</span>
              </div>
            </div>
            <div className="relative text-right">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">
                Updated
              </div>
              <div className="text-[11px] font-medium text-slate-700">
                12 min ago
              </div>
            </div>
          </div>

          {/* Stats highlights with gold accents */}
          <div className="mt-4 grid grid-cols-3 gap-3 max-w-md">
            {HIGHLIGHTS.map((h) => (
              <div
                key={h.label}
                className="admin-card rounded-2xl p-3.5 relative overflow-hidden"
              >
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-amber-100 to-amber-200 text-amber-700">
                  <h.icon className="h-4 w-4" />
                </div>
                <div className="mt-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                  {h.label}
                </div>
                <div className="mt-0.5 text-sm font-semibold text-slate-800">
                  {h.value}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="relative flex items-center justify-between text-[11px] text-slate-500">
          <span>© 2026 RP Gold Jewellers</span>
          <div className="flex items-center gap-4">
            <a className="hover:text-amber-700 cursor-pointer">Privacy</a>
            <a className="hover:text-amber-700 cursor-pointer">Terms</a>
            <a className="hover:text-amber-700 cursor-pointer">Support</a>
          </div>
        </div>
      </aside>

      {/* RIGHT: form panel */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-8 lg:pl-4 lg:pr-10 xl:pr-14 py-8 relative">
        {/* subtle gold halo on form side */}
        <div className="pointer-events-none absolute top-10 right-10 h-72 w-72 rounded-full bg-amber-200/20 blur-3xl lg:hidden" />

        <div className="w-full max-w-md relative">
          {/* Mobile logo */}
          <div className="flex flex-col items-center gap-2 lg:hidden mb-6">
            <RPGoldMark size={48} />
            <GoldWordmark size="text-lg" />
            <div className="text-[10px] uppercase tracking-[0.3em] text-slate-500">
              Bullion · Jewellery · Wholesale
            </div>
          </div>

          {/* Form card */}
          <div className="admin-card rounded-3xl p-7 sm:p-9 relative overflow-hidden">
            {/* Gold top accent line */}
            <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400 to-transparent" />

            {step === "creds" ? (
              <form onSubmit={submitCreds}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-100 to-amber-200 text-amber-700 ring-1 ring-amber-200">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="marcellus text-2xl text-slate-800 leading-none">
                      Welcome back
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Sign in to the RP Gold admin panel
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <FieldGroup label="Email">
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@rpgold.com"
                        disabled={loading}
                        required
                        className="admin-glass w-full rounded-xl py-3 pl-11 pr-4 text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-amber-200 transition"
                      />
                    </div>
                  </FieldGroup>

                  <FieldGroup
                    label="Password"
                    aside={
                      <a className="text-[11px] font-medium text-amber-700 hover:underline cursor-pointer">
                        Forgot password?
                      </a>
                    }
                  >
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="password"
                        type={showPwd ? "text" : "password"}
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        disabled={loading}
                        required
                        className="admin-glass w-full rounded-xl py-3 pl-11 pr-12 text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-amber-200 transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPwd((s) => !s)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:text-amber-700 hover:bg-white/60"
                        aria-label="Toggle password visibility"
                      >
                        {showPwd ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </FieldGroup>

                  <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none pt-1">
                    <button
                      type="button"
                      onClick={() => setRemember((v) => !v)}
                      className={`relative h-5 w-9 rounded-full transition ${
                        remember
                          ? "bg-gradient-to-r from-amber-400 to-amber-600"
                          : "bg-slate-300"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition ${
                          remember ? "left-[18px]" : "left-0.5"
                        }`}
                      />
                    </button>
                    Keep me signed in on this device
                  </label>

                  <button
                    type="submit"
                    disabled={loading}
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 via-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 py-3 text-sm font-medium text-white shadow-lg shadow-amber-500/20 transition disabled:opacity-60"
                  >
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        Continue
                        <span className="text-amber-100">→</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-start gap-2 pt-1 text-[11px] text-slate-500">
                    <Lightbulb className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-500" />
                    <span>
                      A 6-digit verification code will be sent to your registered
                      email address.
                    </span>
                  </div>
                </div>
              </form>
            ) : (
              <form onSubmit={submitOtp}>
                <button
                  type="button"
                  onClick={() => {
                    setStep("creds");
                    setOtpDigits(Array(6).fill(""));
                  }}
                  className="flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-amber-700 mb-5"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to sign in
                </button>

                <div className="flex items-center gap-3 mb-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-100 to-amber-200 text-amber-700 ring-1 ring-amber-200">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="marcellus text-2xl text-slate-800 leading-none">
                      Verify your identity
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Code sent to{" "}
                      <span className="font-medium text-slate-700">{email}</span>
                    </p>
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400 mb-3">
                    6-digit verification code
                  </div>
                  <div
                    className="flex justify-between gap-1.5 sm:gap-2"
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
                        className={`admin-glass marcellus w-full rounded-xl text-center text-2xl text-slate-800 outline-none transition focus:ring-2 focus:ring-amber-300 ${
                          d ? "ring-2 ring-amber-300" : ""
                        }`}
                        style={{ height: "56px" }}
                      />
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 via-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 py-3 text-sm font-medium text-white shadow-lg shadow-amber-500/20 transition disabled:opacity-60"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <ShieldCheck className="h-4 w-4" />
                      Verify & sign in
                    </>
                  )}
                </button>

                <div className="mt-4 flex items-center justify-between text-xs">
                  <span className="text-slate-500">Didn't receive it?</span>
                  <button
                    type="button"
                    onClick={resend}
                    disabled={resendIn > 0 || loading}
                    className="font-medium text-amber-700 hover:underline disabled:text-slate-400 disabled:no-underline"
                  >
                    {resendIn > 0 ? `Resend in ${resendIn}s` : "Resend code"}
                  </button>
                </div>
              </form>
            )}

            {/* Gold bottom accent line */}
            <div className="absolute inset-x-0 bottom-0 h-[1px] bg-gradient-to-r from-transparent via-amber-300/60 to-transparent" />
          </div>

          {/* Below-card */}
          <div className="mt-5 text-center text-[11px] text-slate-500">
            New retailer or staff?{" "}
            <a className="font-medium text-amber-700 hover:underline cursor-pointer">
              Contact your admin
            </a>
          </div>
        </div>
      </main>
      </div>
    </div>
  );
}

function FieldGroup({ label, aside, children }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
          {label}
        </label>
        {aside}
      </div>
      {children}
    </div>
  );
}
