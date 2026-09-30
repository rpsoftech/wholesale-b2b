import { useMemo, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Mail,
  Phone,
  CheckCircle2,
  XCircle,
  Lock,
  Save,
  Loader2,
  Building2,
  UserRound,
  MapPin,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import { retailerProfileApi } from "../../api/retailerProfile";
import { fmtDate } from "./_enquiryUi";
import {
  PageHeader,
  CardHead,
  AccountChip,
  initialsOf,
  GOLD_CORE,
} from "../../components/portal/PortalUi";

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

const INPUT =
  "mt-1.5 h-11 w-full rounded-xl border border-line bg-white px-3.5 text-[13.5px] text-ink placeholder:text-muted-ink/60 outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/20";

function Field({ label, value, onChange, placeholder, type = "text", changed }) {
  return (
    <label className="block min-w-0">
      <span className="flex items-center gap-1.5 text-[12px] font-medium text-muted-ink">
        {label}
        {changed && <span className="h-1.5 w-1.5 rounded-full bg-gold" title="Edited" />}
      </span>
      <input
        type={type}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={INPUT}
      />
    </label>
  );
}

function ReadOnlyField({ label, value, mono = false }) {
  return (
    <div className="block min-w-0">
      <span className="flex items-center gap-1 text-[12px] font-medium text-muted-ink">
        {label}
        <Lock className="h-3 w-3 text-muted-ink/60" />
      </span>
      <div
        className={`mt-1.5 flex h-11 w-full items-center truncate rounded-xl border border-dashed border-line bg-ivory px-3.5 text-[13.5px] text-muted-ink ${
          mono ? "font-mono tracking-wide" : ""
        }`}
      >
        {value || "—"}
      </div>
    </div>
  );
}

function Card({ icon, title, desc, children }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-white">
      <CardHead icon={icon} title={title} desc={desc} />
      <div className="p-5 sm:p-6">{children}</div>
    </section>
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
  const changedCount = EDITABLE.filter((k) => (form[k] ?? "") !== (initial[k] ?? "")).length;
  const isChanged = (k) => (form[k] ?? "") !== (initial[k] ?? "");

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

  // Profile completeness — editable fields + verified identifiers.
  const completeness = useMemo(() => {
    const checks = [
      ...EDITABLE.map((k) => String(initial[k] ?? "").trim() !== ""),
      Boolean(retailer.gstNumber),
      Boolean(retailer.panNumber),
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [initial, retailer.gstNumber, retailer.panNumber]);

  const location = [initial.city, initial.state].filter(Boolean).join(", ");

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      <PageHeader
        eyebrow="My account"
        title="Business"
        accent="profile"
        desc="Keep your business details current — they appear on every enquiry and quotation."
      />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        {/* Side summary — first on mobile so the account state is visible */}
        <aside className="space-y-4 xl:sticky xl:top-[144px] xl:order-2">
          <div className="relative overflow-hidden rounded-[28px] bg-ink p-6 text-white">
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gold/25 blur-3xl" />
            <div className="relative">
              <div className="flex items-center gap-3.5">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-gold-bright to-gold text-[16px] font-bold text-ink ring-4 ring-gold-bright/15">
                  {initialsOf(initial.businessName || initial.name)}
                </span>
                <div className="min-w-0">
                  <div className="truncate marcellus text-[19px] leading-tight">
                    {initial.businessName || "Your business"}
                  </div>
                  <div className="mt-0.5 truncate text-[12px] text-white/55">
                    {[initial.businessType, location].filter(Boolean).join(" · ") ||
                      retailer.email}
                  </div>
                </div>
              </div>
              <AccountChip state={retailer.accountState} dark className="mt-4" />

              <div className="mt-5">
                <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-white/50">
                  <span>Profile complete</span>
                  <span className="marcellus text-[15px] normal-case tracking-normal text-gold-bright">
                    {completeness}%
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-gold-bright to-gold transition-[width] duration-500"
                    style={{ width: `${completeness}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <section className="rounded-2xl border border-line bg-white p-5">
            <div className="text-[11px] font-medium uppercase tracking-[0.32em] text-gold">
              Account status
            </div>
            <div className="mt-4 space-y-3">
              <VerifyRow icon={Mail} label="Email" ok={retailer.isVerifiedEmail} />
              <VerifyRow icon={Phone} label="Phone" ok={retailer.isVerifiedPhone} />
              <VerifyRow
                icon={ShieldCheck}
                label="KYC"
                ok={retailer.accountState === "APPROVED"}
                pendingLabel="Pending"
              />
            </div>

            <dl className="mt-4 space-y-2.5 border-t border-line pt-4 text-[12.5px]">
              <Meta label="Member since" value={fmtDate(retailer.createdAt)} />
              {retailer.approvedAt && (
                <Meta label="Approved on" value={fmtDate(retailer.approvedAt)} />
              )}
              {retailer.lastLoginAt && (
                <Meta label="Last login" value={fmtDate(retailer.lastLoginAt)} />
              )}
            </dl>

            {retailer.accountState !== "APPROVED" && (
              <Link
                to="/kyc-status"
                className="mt-4 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-ink px-4 text-[12.5px] font-semibold text-white transition-colors hover:bg-ink-soft"
              >
                View KYC status
                <ArrowRight className="h-3.5 w-3.5 text-gold-bright" />
              </Link>
            )}
          </section>
        </aside>

        {/* Editable sections */}
        <div className="min-w-0 space-y-5 xl:order-1">
          <Card
            icon={Building2}
            title="Business"
            desc="How your store appears to the trade desk"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field
                label="Business name"
                value={form.businessName}
                onChange={set("businessName")}
                placeholder="Registered business name"
                changed={isChanged("businessName")}
              />
              <Field
                label="Business type"
                value={form.businessType}
                onChange={set("businessType")}
                placeholder="e.g. Retail jeweller"
                changed={isChanged("businessType")}
              />
              <ReadOnlyField label="GST number" value={retailer.gstNumber} mono />
              <ReadOnlyField label="PAN number" value={retailer.panNumber} mono />
            </div>
            <p className="mt-3 flex items-start gap-1.5 text-[11.5px] text-muted-ink/70">
              <Lock className="mt-0.5 h-3 w-3 shrink-0" />
              Email and KYC identifiers are verified data — contact the trade desk to change
              them.
            </p>
          </Card>

          <Card icon={UserRound} title="Contact" desc="Who we reach out to about quotes">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field
                label="Full name"
                value={form.name}
                onChange={set("name")}
                placeholder="Your name"
                changed={isChanged("name")}
              />
              <Field
                label="Phone"
                value={form.phone}
                onChange={set("phone")}
                placeholder="Mobile number"
                changed={isChanged("phone")}
              />
              <div className="sm:col-span-2">
                <ReadOnlyField label="Email" value={retailer.email} />
              </div>
            </div>
          </Card>

          <Card icon={MapPin} title="Address" desc="Shop or showroom used for dispatch">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field
                  label="Address"
                  value={form.businessAddress}
                  onChange={set("businessAddress")}
                  placeholder="Shop / showroom address"
                  changed={isChanged("businessAddress")}
                />
              </div>
              <Field
                label="City"
                value={form.city}
                onChange={set("city")}
                placeholder="City"
                changed={isChanged("city")}
              />
              <Field
                label="State"
                value={form.state}
                onChange={set("state")}
                placeholder="State"
                changed={isChanged("state")}
              />
              <Field
                label="Pincode"
                value={form.pincode}
                onChange={set("pincode")}
                placeholder="Pincode"
                changed={isChanged("pincode")}
              />
              <Field
                label="Country"
                value={form.country}
                onChange={set("country")}
                placeholder="Country"
                changed={isChanged("country")}
              />
            </div>
          </Card>

          {/* Save bar — sticks above the mobile tab bar while there are edits */}
          <div
            className={`z-20 rounded-2xl border bg-white/95 p-3 backdrop-blur transition-colors sm:p-3.5 ${
              dirty
                ? "sticky bottom-[calc(4.75rem+env(safe-area-inset-bottom))] border-gold/40 shadow-[0_18px_40px_-22px_rgba(27,22,17,0.45)] lg:bottom-4"
                : "border-line"
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <span className="flex min-w-0 items-center gap-2 pl-1 text-[12.5px] text-muted-ink">
                <AnimatePresence mode="wait" initial={false}>
                  {dirty ? (
                    <motion.span
                      key="dirty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center gap-2"
                    >
                      <span className="h-2 w-2 shrink-0 rounded-full bg-gold" />
                      <span className="truncate">
                        {changedCount} unsaved change{changedCount === 1 ? "" : "s"}
                      </span>
                    </motion.span>
                  ) : (
                    <motion.span
                      key="clean"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center gap-2"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      <span className="truncate">All changes saved</span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
              <div className="flex shrink-0 items-center gap-2">
                {dirty && !saving && (
                  <button
                    type="button"
                    onClick={() => setForm(initial)}
                    className="inline-flex h-10 items-center rounded-full px-3 text-[12.5px] font-semibold text-muted-ink hover:bg-ivory hover:text-ink"
                  >
                    Discard
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={!dirty || saving}
                  className={`${GOLD_CORE} inline-flex h-10 text-[13px]`}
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
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function VerifyRow({ icon: Icon, label, ok, pendingLabel = "Pending" }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="flex items-center gap-2.5 text-[13px] text-ink">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ivory text-muted-ink ring-1 ring-line">
          <Icon className="h-3.5 w-3.5" />
        </span>
        {label}
      </span>
      {ok ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11.5px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Verified
        </span>
      ) : (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11.5px] font-semibold text-amber-700 ring-1 ring-amber-200">
          <XCircle className="h-3.5 w-3.5" />
          {pendingLabel}
        </span>
      )}
    </div>
  );
}

function Meta({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-muted-ink">{label}</dt>
      <dd className="font-medium text-ink">{value}</dd>
    </div>
  );
}
