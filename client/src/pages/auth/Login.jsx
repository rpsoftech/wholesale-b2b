import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import AuthLayout from "./AuthLayout";
import { TextField, Toggle } from "./_components";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please enter both email and password");
      return;
    }
    setError("");
    setLoading(true);
    try {
      // TODO: wire up API
      await new Promise((r) => setTimeout(r, 900));
      toast.success("Signed in successfully");
      navigate("/portal");
    } catch (err) {
      setError(err.message || "Invalid credentials");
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
      subhead="Sign in to access the full catalogue, exclusive collections, and your enquiry history."
    >
      <div>
        <div className="mb-7">
          <h2 className="marcellus text-3xl sm:text-[2rem] text-slate-800 leading-tight">
            Sign in to your account
          </h2>
          <p className="mt-2 text-[14px] text-slate-600">
            New to RP Gold?{" "}
            <Link
              to="/register"
              className="font-semibold text-amber-700 hover:underline"
            >
              Register as a retailer
            </Link>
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
                Signing in…
              </>
            ) : (
              <>
                Sign in to dashboard
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <div className="flex-1 h-px bg-slate-200" />
          <span className="text-[10px] uppercase tracking-[0.18em] text-slate-400 font-semibold">
            Or
          </span>
          <div className="flex-1 h-px bg-slate-200" />
        </div>

        <div className="rounded-2xl bg-white/70 ring-1 ring-slate-200 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 ring-1 ring-amber-200 text-amber-700 shrink-0">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[13px] font-semibold text-slate-800">
                KYC pending or rejected?
              </div>
              <p className="mt-0.5 text-[12px] text-slate-600 leading-relaxed">
                If you've already registered, sign in to check the status of
                your application or re-upload documents.
              </p>
            </div>
          </div>
        </div>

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
