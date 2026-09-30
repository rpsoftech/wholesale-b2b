import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Loader2,
  KeyRound,
  UserRound,
  ShieldCheck,
  ArrowRight,
  Mail,
  Phone,
  Clock,
  LogIn,
  Lock,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "../ui/dialog";
import { adminAuthApi } from "../../api/adminAuth";
import { useAuth } from "../../context/AuthContext";
import { fmtWhen } from "../../utils/fmtWhen";

const inputCls =
  "admin-glass w-full rounded-xl px-4 py-2.5 text-sm text-ink/80 placeholder:text-muted-ink/70 outline-none focus:ring-2 focus:ring-gold/20 disabled:opacity-60";
const labelCls = "text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-ink";

const fieldErrors = (err) =>
  Object.fromEntries((err?.errors || []).map((e) => [e.path, e.message]));

/* ─────────────────────────── My profile ─────────────────────────── */
export function ProfileDialog({ open, onClose }) {
  const { admin, setAdmin } = useAuth();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwErrors, setPwErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    setName(admin?.name || "");
    setPhone(admin?.phone || "");
    setErrors({});
    setPw({ current: "", next: "", confirm: "" });
    setPwErrors({});
  }, [open, admin]);

  const dirty = name.trim() !== (admin?.name || "") || phone.trim() !== (admin?.phone || "");

  const saveProfile = async (e) => {
    e.preventDefault();
    if (!dirty) return;
    setSaving(true);
    setErrors({});
    try {
      const patch = {};
      if (name.trim() !== (admin?.name || "")) patch.name = name.trim();
      if (phone.trim() !== (admin?.phone || "")) patch.phone = phone.trim();
      const updated = await adminAuthApi.updateMe(patch);
      setAdmin(updated);
      toast.success("Profile updated");
    } catch (err) {
      setErrors(fieldErrors(err));
      toast.error(err?.message || "Could not update profile");
    } finally {
      setSaving(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!pw.current) errs.currentPassword = "Enter your current password";
    if (pw.next.length < 8) errs.newPassword = "At least 8 characters";
    if (pw.next !== pw.confirm) errs.confirm = "Passwords don't match";
    setPwErrors(errs);
    if (Object.keys(errs).length) return;
    setPwSaving(true);
    try {
      await adminAuthApi.changePassword(pw.current, pw.next);
      toast.success("Password changed — use it next time you sign in");
      setPw({ current: "", next: "", confirm: "" });
    } catch (err) {
      const fe = fieldErrors(err);
      if (err?.status === 400 && !Object.keys(fe).length) fe.currentPassword = err.message;
      setPwErrors(fe);
      toast.error(err?.message || "Could not change password");
    } finally {
      setPwSaving(false);
    }
  };

  const initials =
    (admin?.name || admin?.email || "?")
      .split(/\s+/)
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "?";

  const pwMatch = pw.next.length > 0 && pw.next === pw.confirm;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="admin-card rounded-xl border-line p-0 sm:max-w-3xl max-h-[92vh] overflow-y-auto [&>button]:z-10 [&>button]:text-white/70 [&>button]:hover:text-white">
        {/* Identity band */}
        <div className="rounded-t-xl bg-ink px-6 pb-6 pt-6">
          <DialogHeader className="space-y-0">
            <DialogTitle className="sr-only">My profile</DialogTitle>
            <DialogDescription className="sr-only">
              Your admin account. Email and role are managed by an administrator.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white/10 text-lg font-semibold tracking-wide text-gold-bright ring-1 ring-white/15">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="marcellus truncate text-xl text-white">
                {admin?.name || "My profile"}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-md bg-gold-bright/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-gold-bright ring-1 ring-gold-bright/25">
                  <ShieldCheck className="h-3 w-3" />
                  {admin?.role?.name || "Admin"}
                </span>
                <span className="truncate text-[12px] text-white/60">{admin?.email}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-5 px-6 pb-6 pt-5">
          {/* Account meta (read-only) */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
            <Meta icon={Mail} label="Email" value={admin?.email} />
            <Meta icon={ShieldCheck} label="Role" value={admin?.role?.name || "—"} />
            <Meta icon={Clock} label="Last sign-in" value={fmtWhen(admin?.lastLoginAt)} />
            <Meta icon={LogIn} label="Sign-in method" value="Password + email code" />
          </div>

          <div className="grid grid-cols-1 gap-6 border-t border-line pt-5 md:grid-cols-2 md:gap-8">
          {/* Details */}
          <form onSubmit={saveProfile} className="space-y-4">
            <SectionHeader icon={UserRound} title="Details" />
            <label className="block">
              <span className={labelCls}>Name</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`${inputCls} mt-1.5`}
                disabled={saving}
              />
              {errors.name && <span className="mt-1 block text-[11px] text-red-600">{errors.name}</span>}
            </label>
            <label className="block">
              <span className={labelCls}>Phone</span>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile"
                className={`${inputCls} mt-1.5`}
                disabled={saving}
              />
              {errors.phone && <span className="mt-1 block text-[11px] text-red-600">{errors.phone}</span>}
            </label>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!dirty || saving}
                className="admin-cta inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                Save details
              </button>
            </div>
          </form>

          {/* Change password */}
          <form
            onSubmit={savePassword}
            className="space-y-4 border-t border-line pt-5 md:border-l md:border-t-0 md:pl-8 md:pt-0"
          >
            <SectionHeader icon={KeyRound} title="Change password" />
            {[
              ["current", "currentPassword", "Current password", "current-password"],
              ["next", "newPassword", "New password", "new-password"],
              ["confirm", "confirm", "Confirm new password", "new-password"],
            ].map(([key, errKey, label, ac]) => (
              <label key={key} className="block">
                <span className={labelCls}>{label}</span>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-ink/60" />
                  <input
                    type="password"
                    autoComplete={ac}
                    value={pw[key]}
                    onChange={(e) => setPw((p) => ({ ...p, [key]: e.target.value }))}
                    className={`${inputCls} pl-10`}
                    disabled={pwSaving}
                  />
                  {key === "confirm" && pwMatch && (
                    <Check className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-500" />
                  )}
                </div>
                {pwErrors[errKey] && <span className="mt-1 block text-[11px] text-red-600">{pwErrors[errKey]}</span>}
              </label>
            ))}
            <p className="flex items-center gap-1.5 text-[11px] text-muted-ink">
              <ShieldCheck className="h-3.5 w-3.5 text-gold" />
              Use at least 8 characters. You'll sign in with the new password next time.
            </p>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={pwSaving || !pw.current || !pw.next}
                className="admin-cta inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50"
              >
                {pwSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                Update password
              </button>
            </div>
          </form>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function SectionHeader({ icon: Icon, title }) {
  return (
    <div className="flex items-center gap-2">
      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-champagne text-gold">
        <Icon className="h-3.5 w-3.5" />
      </span>
      <span className="text-sm font-semibold text-ink">{title}</span>
    </div>
  );
}

function Meta({ icon: Icon, label, value }) {
  return (
    <div className="flex min-w-0 items-start gap-2.5 rounded-xl bg-ivory px-3 py-2.5 ring-1 ring-line">
      {Icon && (
        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-champagne text-gold">
          <Icon className="h-3 w-3" />
        </span>
      )}
      <div className="min-w-0">
        <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-ink/70">{label}</div>
        <div className="mt-0.5 truncate text-[12.5px] font-semibold text-ink/85" title={value || ""}>
          {value || "—"}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────── Help & support ─────────────────────────── */
const GUIDES = [
  {
    title: "Put products on the website",
    body: "New ERP products arrive unpublished. In Products, select them and press Publish — or open one and switch on “Published”.",
    to: "/admin/products?source=erp",
    cta: "Open products",
  },
  {
    title: "Add product photos",
    body: "Open a product and drop JPG/PNG files in its Images section, or use Media Gallery to upload by SKU. Sync never removes photos.",
    to: "/admin/media",
    cta: "Media gallery",
  },
  {
    title: "Pull the latest ERP data",
    body: "Products sync every 30 minutes automatically. Use “Sync now” on ERP Sync to refresh immediately and to see any errors.",
    to: "/admin/erp-sync",
    cta: "ERP sync",
  },
  {
    title: "Approve a retailer",
    body: "Retailers → Pending. Review the KYC documents, then Approve, ask for a re-upload, or Reject with a reason (it is emailed to them).",
    to: "/admin/retailers",
    cta: "Retailers",
  },
  {
    title: "Answer an enquiry",
    body: "Enquiries lists what retailers asked for. Update the status, keep an internal note, or message the retailer on WhatsApp.",
    to: "/admin/enquiries",
    cta: "Enquiries",
  },
  {
    title: "Edit website pages",
    body: "Home, About and Contact pages are edited under Storefront with a live preview. Nothing changes on the site until you Publish.",
    to: "/admin/home-cms",
    cta: "Home page CMS",
  },
];

export function HelpDialog({ open, onClose }) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="admin-card rounded-xl border-line sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold text-ink">Help &amp; support</DialogTitle>
          <DialogDescription className="text-xs text-muted-ink">
            Quick guides for the everyday tasks in this console.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          {GUIDES.map((g) => (
            <div key={g.title} className="flex flex-col rounded-xl bg-ivory p-4 ring-1 ring-line">
              <div className="text-sm font-semibold text-ink">{g.title}</div>
              <p className="mt-1 flex-1 text-[12.5px] leading-relaxed text-muted-ink">{g.body}</p>
              <Link
                to={g.to}
                onClick={onClose}
                className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-medium text-gold hover:underline"
              >
                {g.cta} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>
        <div className="flex items-start gap-2 rounded-xl border border-line bg-white px-3.5 py-3 text-[12.5px] text-muted-ink">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
          <span>
            Sign-in uses your password plus a one-time code sent to your email. Change your password any time from{" "}
            <b className="font-semibold text-ink/80">My profile</b>.
          </span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
