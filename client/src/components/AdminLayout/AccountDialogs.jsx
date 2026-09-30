import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, KeyRound, UserRound, ShieldCheck, ArrowRight } from "lucide-react";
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

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="admin-card rounded-xl border-line sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold text-ink">My profile</DialogTitle>
          <DialogDescription className="text-xs text-muted-ink">
            Your admin account. Email and role are managed by an administrator.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-2 text-[11px]">
          <Meta label="Email" value={admin?.email} />
          <Meta label="Role" value={admin?.role?.name || "—"} />
          <Meta label="Last sign-in" value={fmtWhen(admin?.lastLoginAt)} />
          <Meta label="Sign-in method" value="Password + email code" />
        </div>

        <form onSubmit={saveProfile} className="space-y-3 border-t border-line pt-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <UserRound className="h-4 w-4 text-gold" /> Details
          </div>
          <label className="block">
            <span className={labelCls}>Name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} className={`${inputCls} mt-1`} disabled={saving} />
            {errors.name && <span className="mt-1 block text-[11px] text-red-600">{errors.name}</span>}
          </label>
          <label className="block">
            <span className={labelCls}>Phone</span>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-digit mobile"
              className={`${inputCls} mt-1`}
              disabled={saving}
            />
            {errors.phone && <span className="mt-1 block text-[11px] text-red-600">{errors.phone}</span>}
          </label>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!dirty || saving}
              className="admin-cta inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium disabled:opacity-50"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Save details
            </button>
          </div>
        </form>

        <form onSubmit={savePassword} className="space-y-3 border-t border-line pt-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <KeyRound className="h-4 w-4 text-gold" /> Change password
          </div>
          {[
            ["current", "currentPassword", "Current password", "current-password"],
            ["next", "newPassword", "New password", "new-password"],
            ["confirm", "confirm", "Confirm new password", "new-password"],
          ].map(([key, errKey, label, ac]) => (
            <label key={key} className="block">
              <span className={labelCls}>{label}</span>
              <input
                type="password"
                autoComplete={ac}
                value={pw[key]}
                onChange={(e) => setPw((p) => ({ ...p, [key]: e.target.value }))}
                className={`${inputCls} mt-1`}
                disabled={pwSaving}
              />
              {pwErrors[errKey] && <span className="mt-1 block text-[11px] text-red-600">{pwErrors[errKey]}</span>}
            </label>
          ))}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={pwSaving || !pw.current || !pw.next}
              className="admin-cta inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium disabled:opacity-50"
            >
              {pwSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              Update password
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Meta({ label, value }) {
  return (
    <div className="min-w-0 rounded-lg bg-ivory px-2.5 py-2 ring-1 ring-line">
      <div className="uppercase tracking-[0.14em] text-muted-ink/70">{label}</div>
      <div className="mt-0.5 truncate text-[12px] font-semibold text-ink/85" title={value || ""}>
        {value || "—"}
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
