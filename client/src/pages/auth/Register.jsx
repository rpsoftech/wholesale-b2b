import { useState } from "react";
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
  Building2,
  Phone,
  User,
  MapPin,
  CreditCard,
  ShieldCheck,
  Check,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import AuthLayout from "./AuthLayout";
import {
  TextField,
  Textarea,
  SelectField,
  Checkbox,
  PasswordStrength,
} from "./_components";
import { retailerAuthApi } from "../../api/retailerAuth";

const STEPS = [
  { id: 1, title: "Business", desc: "About your shop" },
  { id: 2, title: "Contact", desc: "How we reach you" },
  { id: 3, title: "Security", desc: "Account credentials" },
];

const STATES = [
  { value: "", label: "Select state…" },
  { value: "Gujarat", label: "Gujarat" },
  { value: "Maharashtra", label: "Maharashtra" },
  { value: "Rajasthan", label: "Rajasthan" },
  { value: "Delhi", label: "Delhi" },
  { value: "Karnataka", label: "Karnataka" },
  { value: "Tamil Nadu", label: "Tamil Nadu" },
  { value: "West Bengal", label: "West Bengal" },
  { value: "Telangana", label: "Telangana" },
  { value: "Madhya Pradesh", label: "Madhya Pradesh" },
  { value: "Uttar Pradesh", label: "Uttar Pradesh" },
];

// Maps backend Zod error paths → register form field keys.
const ERROR_FIELD_MAP = {
  name: "contactPerson",
  businessAddress: "address",
  gstNumber: "gstin",
};

export default function Register() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    businessName: "",
    gstin: "",
    contactPerson: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    password: "",
    confirmPassword: "",
    agreeTerms: false,
    agreeMarketing: false,
  });

  const set = (k) => (e) => {
    const value = e?.target ? e.target.value : e;
    setForm((f) => ({ ...f, [k]: value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const validate = (currentStep) => {
    const er = {};
    if (currentStep === 1) {
      if (!form.businessName.trim()) er.businessName = "Business name required";
      if (!form.gstin.trim()) er.gstin = "GSTIN required";
      else if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][0-9][A-Z][0-9A-Z]$/.test(form.gstin))
        er.gstin = "Invalid GSTIN format";
    }
    if (currentStep === 2) {
      if (!form.contactPerson.trim()) er.contactPerson = "Contact person required";
      if (!form.email.trim()) er.email = "Email required";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
        er.email = "Invalid email";
      if (!form.phone.trim()) er.phone = "Phone required";
      else if (!/^\+?[\d\s-]{10,15}$/.test(form.phone)) er.phone = "Invalid phone";
      if (!form.address.trim()) er.address = "Address required";
      if (!form.city.trim()) er.city = "City required";
      if (!form.state) er.state = "State required";
      if (!form.pincode.trim()) er.pincode = "Pincode required";
      else if (!/^\d{6}$/.test(form.pincode)) er.pincode = "Must be 6 digits";
    }
    if (currentStep === 3) {
      if (!form.password) er.password = "Password required";
      else if (form.password.length < 8)
        er.password = "Min 8 characters";
      if (form.password !== form.confirmPassword)
        er.confirmPassword = "Passwords do not match";
      if (!form.agreeTerms)
        er.agreeTerms = "Please accept the terms to continue";
    }
    setErrors(er);
    return Object.keys(er).length === 0;
  };

  const goNext = () => {
    if (!validate(step)) {
      toast.error("Please fix the errors before continuing");
      return;
    }
    if (step < 3) setStep(step + 1);
    else submit();
  };

  const goBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const submit = async () => {
    setLoading(true);
    try {
      await retailerAuthApi.register({
        businessName: form.businessName.trim(),
        name: form.contactPerson.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        businessAddress: form.address.trim(),
        city: form.city.trim(),
        state: form.state,
        pincode: form.pincode.trim(),
        gstNumber: form.gstin.trim().toUpperCase(),
        password: form.password,
      });
      toast.success("Account created — check your email to verify");
      navigate("/verify-email", { state: { email: form.email } });
    } catch (err) {
      // Map backend Zod field errors back onto the form.
      if (Array.isArray(err.errors) && err.errors.length) {
        const mapped = {};
        for (const e of err.errors) {
          const key = ERROR_FIELD_MAP[e.path] || e.path;
          mapped[key] = e.message;
        }
        setErrors(mapped);
        // Jump to the earliest step that has an error.
        if (["businessName", "gstin"].some((k) => mapped[k])) setStep(1);
        else if (
          ["contactPerson", "email", "phone", "address", "city", "state", "pincode"].some(
            (k) => mapped[k]
          )
        )
          setStep(2);
        toast.error("Please review the highlighted fields");
      } else {
        toast.error(err.message || "Registration failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Become a Retailer"
      headline={
        <>
          Join 150+ retailers
          <br />
          <span className="text-gold-bright italic">sourcing from us.</span>
        </>
      }
      subhead="Free to register · KYC reviewed within 24 hours · Instant exclusive access once approved."
    >
      <div>
        <div className="mb-5 sm:mb-6">
          <div className="flex items-start justify-between gap-3 mb-1.5">
            <h2 className="marcellus text-[1.4rem] sm:text-[1.75rem] text-ink leading-tight">
              Create your retailer account
            </h2>
            <span className="shrink-0 rounded-full bg-gold-pale/40 px-2.5 py-1 text-[10.5px] font-semibold text-gold ring-1 ring-gold-pale">
              Step {step}/3
            </span>
          </div>
          <p className="text-[12.5px] sm:text-[13px] text-muted-ink">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-gold hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>

        {/* Stepper */}
        <ol className="relative flex items-start justify-between mb-6 sm:mb-7">
          {/* Connecting line bounded between first and last badge centers (16.66% & 83.33%) */}
          <div className="absolute left-[16.66%] right-[16.66%] top-4 sm:top-[18px] h-px -translate-y-1/2">
            <div className="absolute inset-0 bg-line" />
            <motion.div
              initial={false}
              animate={{ width: `${((step - 1) / (STEPS.length - 1)) * 100}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-gold-bright to-gold"
            />
          </div>

          {STEPS.map((s) => {
            const done = step > s.id;
            const active = step === s.id;
            return (
              <li
                key={s.id}
                className="relative flex flex-col items-center gap-1.5 z-10 flex-1 min-w-0"
              >
                <div
                  className={`flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full text-[11px] sm:text-xs font-semibold transition-all ${
                    done
                      ? "bg-emerald-500 text-white ring-2 ring-emerald-200"
                      : active
                        ? "bg-gradient-to-b from-gold-bright to-gold text-ink ring-2 ring-gold-pale shadow-md shadow-gold/25"
                        : "bg-white text-muted-ink/70 ring-1 ring-line"
                  }`}
                >
                  {done ? (
                    <Check className="h-4 w-4" strokeWidth={3} />
                  ) : (
                    s.id
                  )}
                </div>
                <div className="text-center max-w-full px-1">
                  <div
                    className={`text-[10.5px] sm:text-[11px] font-semibold truncate ${
                      active
                        ? "text-gold"
                        : done
                          ? "text-emerald-700"
                          : "text-muted-ink"
                    }`}
                  >
                    {s.title}
                  </div>
                  <div className="hidden sm:block text-[10px] text-muted-ink/70 truncate">
                    {s.desc}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        {Object.keys(errors).length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 flex items-start gap-2.5 rounded-xl bg-rose-50 ring-1 ring-rose-200 px-3.5 py-2.5"
          >
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
            <span className="text-[12.5px] text-rose-700 font-medium">
              Please review the highlighted fields below.
            </span>
          </motion.div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            goNext();
          }}
          className="space-y-4"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-4"
            >
              {step === 1 && (
                <>
                  <TextField
                    label="Business name"
                    icon={Building2}
                    placeholder="Shah & Sons Jewellers"
                    value={form.businessName}
                    onChange={set("businessName")}
                    error={errors.businessName}
                    disabled={loading}
                  />
                  <TextField
                    label="GSTIN"
                    icon={CreditCard}
                    placeholder="24AABCRP1234R1Z2"
                    value={form.gstin}
                    onChange={(e) => set("gstin")(e.target.value.toUpperCase())}
                    error={errors.gstin}
                    hint="15-character GST identification number"
                    disabled={loading}
                    maxLength={15}
                  />
                </>
              )}

              {step === 2 && (
                <>
                  <TextField
                    label="Contact person"
                    icon={User}
                    placeholder="Mehul Shah"
                    value={form.contactPerson}
                    onChange={set("contactPerson")}
                    error={errors.contactPerson}
                    disabled={loading}
                  />
                  <div className="grid sm:grid-cols-2 gap-4">
                    <TextField
                      label="Business email"
                      type="email"
                      icon={Mail}
                      placeholder="you@business.com"
                      value={form.email}
                      onChange={set("email")}
                      error={errors.email}
                      disabled={loading}
                    />
                    <TextField
                      label="Phone"
                      type="tel"
                      icon={Phone}
                      placeholder="+91 99999 99999"
                      value={form.phone}
                      onChange={set("phone")}
                      error={errors.phone}
                      disabled={loading}
                    />
                  </div>
                  <Textarea
                    label="Business address"
                    placeholder="Shop / office address — street, area, landmark"
                    value={form.address}
                    onChange={set("address")}
                    error={errors.address}
                    rows={2}
                    disabled={loading}
                  />
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <TextField
                      label="City"
                      placeholder="Ahmedabad"
                      value={form.city}
                      onChange={set("city")}
                      error={errors.city}
                      disabled={loading}
                    />
                    <SelectField
                      label="State"
                      value={form.state}
                      onChange={set("state")}
                      options={STATES}
                      error={errors.state}
                      disabled={loading}
                    />
                    <TextField
                      label="Pincode"
                      placeholder="380001"
                      maxLength={6}
                      value={form.pincode}
                      onChange={set("pincode")}
                      error={errors.pincode}
                      disabled={loading}
                    />
                  </div>
                </>
              )}

              {step === 3 && (
                <>
                  <TextField
                    label="Password"
                    type={showPwd ? "text" : "password"}
                    icon={Lock}
                    placeholder="At least 8 characters"
                    value={form.password}
                    onChange={set("password")}
                    error={errors.password}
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
                  <PasswordStrength value={form.password} />

                  <TextField
                    label="Confirm password"
                    type={showPwd ? "text" : "password"}
                    icon={Lock}
                    placeholder="Re-enter password"
                    value={form.confirmPassword}
                    onChange={set("confirmPassword")}
                    error={errors.confirmPassword}
                    disabled={loading}
                  />

                  <div className="space-y-3 pt-2">
                    <Checkbox
                      checked={form.agreeTerms}
                      onChange={set("agreeTerms")}
                    >
                      I agree to RP Gold's{" "}
                      <a className="text-gold underline hover:text-ink cursor-pointer">
                        Terms of Service
                      </a>{" "}
                      and{" "}
                      <a className="text-gold underline hover:text-ink cursor-pointer">
                        Privacy Policy
                      </a>
                      .
                    </Checkbox>
                    {errors.agreeTerms && (
                      <p className="text-[11px] font-medium text-rose-600 ml-7">
                        {errors.agreeTerms}
                      </p>
                    )}
                    <Checkbox
                      checked={form.agreeMarketing}
                      onChange={set("agreeMarketing")}
                      label="Send me daily live rates and new collection updates on WhatsApp"
                    />
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex flex-col-reverse gap-2.5 pt-4 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:pt-3">
            <button
              type="button"
              onClick={goBack}
              disabled={step === 1 || loading}
              className="inline-flex items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-medium text-muted-ink ring-1 ring-line hover:text-gold hover:ring-gold disabled:opacity-40 disabled:cursor-not-allowed transition-colors sm:py-2.5 sm:ring-0 sm:hover:ring-0"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 px-5 py-3.5 text-sm disabled:opacity-60 disabled:cursor-not-allowed sm:w-auto sm:py-3 rounded-full bg-gradient-to-b from-gold-bright to-gold text-ink font-semibold shadow-lg shadow-gold/25 hover:shadow-gold/45 transition-shadow"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating account…
                </>
              ) : step < 3 ? (
                <>
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </>
              ) : (
                <>
                  Create account
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </form>

        <div className="mt-6 flex items-center justify-center gap-2 text-[11px] text-muted-ink">
          <ShieldCheck className="h-3 w-3 text-emerald-600" />
          Your details are encrypted and never shared
        </div>
      </div>
    </AuthLayout>
  );
}
