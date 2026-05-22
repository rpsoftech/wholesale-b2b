import { useMemo, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Mail,
  Phone,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Lock,
  Save,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { retailerProfileApi } from "../../api/retailerProfile";
import { fmtDate } from "./_enquiryUi";

// Fields the retailer may edit (must match the backend validator).
const EDITABLE = [
  "name",
  "phone",
  "businessName",
  "businessType",
  "businessAddress",
  "city",
  "state",
  "pincode",
  "country",
];

const ACCOUNT_STATE = {
  APPROVED: { label: "Approved", chip: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  UNDER_REVIEW: { label: "KYC under review", chip: "bg-amber-50 text-amber-700 ring-amber-200" },
  KYC_PENDING: { label: "KYC pending", chip: "bg-amber-50 text-amber-700 ring-amber-200" },
  RESUBMIT_REQUIRED: { label: "Re-upload required", chip: "bg-rose-50 text-rose-700 ring-rose-200" },
  REJECTED: { label: "Rejected", chip: "bg-rose-50 text-rose-700 ring-rose-200" },
  SUSPENDED: { label: "Suspended", chip: "bg-rose-50 text-rose-700 ring-rose-200" },
};

function Field({ label, value, onChange, placeholder, type = "text" }) {
  return (
    <label className="block">
      <span className="text-[12px] font-medium text-slate-600">{label}</span>
      <input
        type={type}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1 w-full rounded-xl bg-white px-3.5 py-2.5 text-[13.5px] text-slate-800 ring-1 ring-slate-200 outline-none transition focus:ring-2 focus:ring-amber-300"
      />
    </label>
  );
}

function ReadOnlyField({ label, value }) {
  return (
    <div className="block">
      <span className="flex items-center gap-1 text-[12px] font-medium text-slate-600">
        {label}
        <Lock className="h-3 w-3 text-slate-400" />
      </span>
      <div className="mt-1 w-full rounded-xl bg-slate-50 px-3.5 py-2.5 text-[13.5px] text-slate-500 ring-1 ring-slate-200">
        {value || "—"}
      </div>
    </div>
  );
}

export default function RetailerProfile() {
  const { retailer, setRetailer } = useOutletContext();
  const [form, setForm] = useState(() => {
    const f = {};
    for (const k of EDITABLE) f[k] = retailer[k] ?? "";
    return f;
  });
  const [initial, setInitial] = useState(form);
  const [saving, setSaving] = useState(false);

  const dirty = useMemo(
    () => EDITABLE.some((k) => (form[k] ?? "") !== (initial[k] ?? "")),
    [form, initial]
  );

  const set = (key) => (val) => setForm((f) => ({ ...f, [key]: val }));

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await retailerProfileApi.updateProfile(form);
      const next = {};
      for (const k of EDITABLE) next[k] = updated[k] ?? "";
      setForm(next);
      setInitial(next);
      setRetailer(updated);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err?.message || "Could not update profile");
    } finally {
      setSaving(false);
    }
  };

  const accState = ACCOUNT_STATE[retailer.accountState] || ACCOUNT_STATE.KYC_PENDING;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-5"
    >
      {/* Heading */}
      <div>
        <h1 className="marcellus text-[24px] leading-tight text-slate-900 sm:text-[30px]">
          Profile
        </h1>
        <p className="mt-1 text-[13.5px] text-slate-500">
          Keep your business details current — they appear on every enquiry.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Editable details */}
        <div className="space-y-5 lg:col-span-2">
          {/* Your details */}
          <section className="rounded-2xl bg-white p-5 ring-1 ring-slate-200">
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Your details
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field
                label="Full name"
                value={form.name}
                onChange={set("name")}
                placeholder="Your name"
              />
              <Field
                label="Phone"
                value={form.phone}
                onChange={set("phone")}
                placeholder="Mobile number"
              />
              <div className="sm:col-span-2">
                <ReadOnlyField label="Email" value={retailer.email} />
              </div>
            </div>
          </section>

          {/* Business details */}
          <section className="rounded-2xl bg-white p-5 ring-1 ring-slate-200">
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Business details
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field
                label="Business name"
                value={form.businessName}
                onChange={set("businessName")}
                placeholder="Registered business name"
              />
              <Field
                label="Business type"
                value={form.businessType}
                onChange={set("businessType")}
                placeholder="e.g. Retail jeweller"
              />
              <div className="sm:col-span-2">
                <Field
                  label="Address"
                  value={form.businessAddress}
                  onChange={set("businessAddress")}
                  placeholder="Shop / showroom address"
                />
              </div>
              <Field
                label="City"
                value={form.city}
                onChange={set("city")}
                placeholder="City"
              />
              <Field
                label="State"
                value={form.state}
                onChange={set("state")}
                placeholder="State"
              />
              <Field
                label="Pincode"
                value={form.pincode}
                onChange={set("pincode")}
                placeholder="Pincode"
              />
              <Field
                label="Country"
                value={form.country}
                onChange={set("country")}
                placeholder="Country"
              />
            </div>

            {/* KYC identifiers — read only */}
            <div className="mt-4 grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
              <ReadOnlyField label="GST number" value={retailer.gstNumber} />
              <ReadOnlyField label="PAN number" value={retailer.panNumber} />
            </div>
            <p className="mt-2 text-[11.5px] text-slate-400">
              Email and KYC identifiers are verified data — contact the trade
              desk to change them.
            </p>
          </section>

          {/* Save bar */}
          <div className="flex items-center justify-end gap-3">
            {dirty && (
              <span className="text-[12px] text-slate-500">
                You have unsaved changes
              </span>
            )}
            <button
              type="button"
              onClick={handleSave}
              disabled={!dirty || saving}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 px-6 py-3 text-[13.5px] font-semibold text-slate-900 shadow-lg shadow-amber-500/25 transition-all hover:shadow-amber-500/45 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </div>

        {/* Verification side card */}
        <aside className="space-y-5">
          <section className="rounded-2xl bg-white p-5 ring-1 ring-slate-200">
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Account status
            </h2>
            <div className="mt-3 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-amber-600" />
              <span
                className={`inline-flex rounded-full px-2.5 py-1 text-[11.5px] font-semibold ring-1 ${accState.chip}`}
              >
                {accState.label}
              </span>
            </div>

            <div className="mt-4 space-y-3">
              <VerifyRow
                icon={Mail}
                label="Email verified"
                ok={retailer.isVerifiedEmail}
              />
              <VerifyRow
                icon={Phone}
                label="Phone verified"
                ok={retailer.isVerifiedPhone}
              />
            </div>

            <dl className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-[12.5px]">
              <Meta label="Member since" value={fmtDate(retailer.createdAt)} />
              {retailer.approvedAt && (
                <Meta
                  label="Approved on"
                  value={fmtDate(retailer.approvedAt)}
                />
              )}
              {retailer.lastLoginAt && (
                <Meta
                  label="Last login"
                  value={fmtDate(retailer.lastLoginAt)}
                />
              )}
            </dl>

            {retailer.accountState !== "APPROVED" && (
              <Link
                to="/kyc-status"
                className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-slate-900 px-4 py-2.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-slate-800"
              >
                View KYC status
              </Link>
            )}
          </section>
        </aside>
      </div>
    </motion.div>
  );
}

function VerifyRow({ icon: Icon, label, ok }) {
  return (
    <div className="flex items-center justify-between">
      <span className="flex items-center gap-2 text-[12.5px] text-slate-600">
        <Icon className="h-4 w-4 text-slate-400" />
        {label}
      </span>
      {ok ? (
        <span className="inline-flex items-center gap-1 text-[12px] font-medium text-emerald-600">
          <CheckCircle2 className="h-4 w-4" />
          Verified
        </span>
      ) : (
        <span className="inline-flex items-center gap-1 text-[12px] font-medium text-slate-400">
          <XCircle className="h-4 w-4" />
          Pending
        </span>
      )}
    </div>
  );
}

function Meta({ label, value }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-medium text-slate-800">{value}</dd>
    </div>
  );
}
