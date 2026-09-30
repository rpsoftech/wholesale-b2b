import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import AuthLayout from "./AuthLayout";
import { TextField, PasswordStrength } from "./_components";
import { retailerAuthApi } from "../../api/retailerAuth";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = params.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (!token) {
      setError("This reset link is invalid. Please request a new one.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await retailerAuthApi.resetPassword(token, password);
      setDone(true);
      toast.success("Password reset successful");
    } catch (err) {
      setError(err.message || "Could not reset password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Account Recovery"
      headline={
        <>
          Set a new
          <br />
          <span className="text-gold-bright italic">password.</span>
        </>
      }
      subhead="Choose a strong password — at least 8 characters with a mix of letters, numbers and symbols."
    >
      {done ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center text-center py-4"
        >
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-100 to-emerald-200 ring-1 ring-emerald-300/60 mb-5">
            <CheckCircle2 className="h-9 w-9 text-emerald-600" />
          </div>
          <h2 className="marcellus text-3xl text-ink">Password updated</h2>
          <p className="mt-3 text-[14px] text-muted-ink max-w-sm">
            Your password has been changed. Sign in with your new credentials.
          </p>
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="mt-6 inline-flex items-center gap-2 px-5 py-3 text-sm rounded-full bg-gradient-to-b from-gold-bright to-gold text-ink font-semibold shadow-lg shadow-gold/25 hover:shadow-gold/45 transition-shadow"
          >
            Continue to sign in
            <ArrowRight className="h-4 w-4" />
          </button>
        </motion.div>
      ) : (
        <div>
          <div className="mb-7">
            <h2 className="marcellus text-3xl sm:text-[2rem] text-ink leading-tight">
              Reset your password
            </h2>
            <p className="mt-2 text-[14px] text-muted-ink">
              Enter and confirm a new password for your retailer account.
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
              label="New password"
              type={showPwd ? "text" : "password"}
              icon={Lock}
              placeholder="At least 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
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
            <PasswordStrength value={password} />

            <TextField
              label="Confirm new password"
              type={showPwd ? "text" : "password"}
              icon={Lock}
              placeholder="Re-enter password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              disabled={loading}
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 sm:py-3.5 text-sm disabled:opacity-60 disabled:cursor-not-allowed rounded-full bg-gradient-to-b from-gold-bright to-gold text-ink font-semibold shadow-lg shadow-gold/25 hover:shadow-gold/45 transition-shadow"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating…
                </>
              ) : (
                <>
                  Reset password
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <Link
            to="/login"
            className="mt-6 inline-flex items-center gap-2 text-[13px] font-medium text-muted-ink hover:text-gold transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to sign in
          </Link>

          <div className="mt-6 flex items-center justify-center gap-2 text-[11px] text-muted-ink">
            <ShieldCheck className="h-3 w-3 text-emerald-600" />
            Reset links expire 30 minutes after they are sent
          </div>
        </div>
      )}
    </AuthLayout>
  );
}
