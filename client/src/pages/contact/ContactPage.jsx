import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  MessageCircle,
  Phone,
  Mail,
  MapPin,
  ChevronRight,
  ArrowRight,
  Plus,
  Send,
  Clock,
  Train,
  ShieldCheck,
} from "lucide-react";
import HomeLayout from "../../components/home/HomeLayout";
import SectionHead from "../../components/home/SectionHead";
import { useSiteSettings } from "../../context/SiteSettingsContext";

export default function ContactPage() {
  const { waLink } = useSiteSettings();
  return (
    <HomeLayout>
      <Hero />
      <Channels />
      <EnquiryForm />
      <FAQ />
      <CTABand />
    </HomeLayout>
  );
}

/* ── Live desk status ───────────────────────────────────────────── */
function useDeskStatus() {
  const [status, setStatus] = useState({ open: false, label: "Closed" });
  useEffect(() => {
    function compute() {
      const now = new Date();
      const day = now.getDay();
      const t = now.getHours() * 60 + now.getMinutes();
      let open = false;
      let label = "By appointment";
      if (day >= 1 && day <= 5) {
        if (t >= 660 && t < 1170) { open = true; label = "Open now"; }
        else label = "Opens 11:00 AM";
      } else if (day === 6) {
        if (t >= 660 && t < 1080) { open = true; label = "Open now"; }
        else label = "Saturday · 11 AM – 6 PM";
      } else label = "Sunday · by appointment";
      setStatus({ open, label });
    }
    compute();
    const id = setInterval(compute, 60_000);
    return () => clearInterval(id);
  }, []);
  return status;
}

/* ── Hero ───────────────────────────────────────────────────────── */
function Hero() {
  const status = useDeskStatus();

  return (
    <section className="bg-white py-14 sm:py-16 lg:py-20">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-7 flex items-center gap-1.5 text-[12px] text-slate-400"
        >
          <Link to="/" className="transition-colors hover:text-amber-700">
            Home
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span className="font-medium text-slate-600">Contact</span>
        </nav>

        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Editorial text */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-7"
          >
            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-amber-400" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-amber-700">
                Trade Desk · Karol Bagh
              </span>
            </div>
            <h1 className="mt-5 marcellus text-[34px] leading-[1.08] text-slate-900 sm:text-5xl lg:text-[56px]">
              Talk to the people <br className="hidden sm:block" />
              behind the <span className="text-amber-700">counter</span>
            </h1>
            <p className="mt-5 max-w-xl text-[14px] leading-relaxed text-slate-500 sm:text-[15px]">
              No call queues, no ticket numbers. Whichever channel you pick,
              you reach the same trade desk officer who cuts your memo and
              calls the karigar — every time.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href={waLink("Hi RP Gold, I'd like to enquire about trade pricing.")}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 px-7 py-3.5 text-sm font-semibold text-slate-900 shadow-lg shadow-amber-500/25 transition-all hover:shadow-amber-500/45"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp the desk
              </a>
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-slate-700 ring-1 ring-slate-300 transition-colors hover:bg-slate-50"
              >
                Start retailer KYC
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </motion.div>

          {/* Contact summary card */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="rounded-2xl bg-[#faf8f2] p-6 ring-1 ring-slate-200 sm:p-7">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-700">
                  Desk Status
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${
                    status.open
                      ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                      : "bg-slate-100 text-slate-500 ring-slate-200"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      status.open ? "bg-emerald-500" : "bg-slate-400"
                    }`}
                  />
                  {status.label}
                </span>
              </div>

              <div className="mt-5 space-y-3">
                <InfoRow icon={Phone} label="Trade line" value="+91 11 4567 8900" />
                <InfoRow icon={Mail} label="Email" value="trade@rpgold.in" />
                <InfoRow
                  icon={MapPin}
                  label="Showroom"
                  value="32, Gali No. 4, Karol Bagh, New Delhi"
                />
                <InfoRow
                  icon={Clock}
                  label="Hours"
                  value="Mon – Sat · 11 AM – 7:30 PM"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-white p-3.5 ring-1 ring-slate-200">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700 ring-1 ring-amber-200">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
          {label}
        </div>
        <div className="text-[13.5px] font-medium text-slate-800">{value}</div>
      </div>
    </div>
  );
}

/* ── Channels ───────────────────────────────────────────────────── */
function useChannels() {
  const { whatsappNumber, waLink, telHref, supportPhone, supportEmail } =
    useSiteSettings();
  const phoneDisplay = supportPhone || `+${whatsappNumber}`;
  const emailAddress = supportEmail || "trade@rpgold.in";
  return [
    {
      icon: MessageCircle,
      title: "WhatsApp",
      desc: "Median reply in 4 minutes during desk hours.",
      action: phoneDisplay,
      href: waLink(),
    },
    {
      icon: Phone,
      title: "Phone",
      desc: "Speak to the karta or duty officer directly.",
      action: phoneDisplay,
      href: telHref,
    },
    {
      icon: Mail,
      title: "Email",
      desc: "Best for memos, documents and KYC paperwork.",
      action: emailAddress,
      href: `mailto:${emailAddress}`,
    },
    {
      icon: Train,
      title: "Visit us",
      desc: "Karol Bagh Metro · 4-min walk · free retailer parking.",
      action: "Open in Maps",
      href: "https://maps.google.com/?q=Karol+Bagh+New+Delhi",
    },
  ];
}

function Channels() {
  const CHANNELS = useChannels();
  return (
    <section className="bg-[#faf8f2] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8">
        <SectionHead
          eyebrow="Pick a channel"
          title="Four ways to reach"
          accent="one desk"
          desc="Every channel lands with the same trade desk — choose whatever suits your day."
        />

        <div className="mt-11 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CHANNELS.map((c, i) => {
            const external = c.href.startsWith("http");
            return (
              <motion.a
                key={c.title}
                href={c.href}
                target={external ? "_blank" : undefined}
                rel={external ? "noreferrer" : undefined}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.45, delay: (i % 4) * 0.07 }}
                className="group rounded-2xl bg-white p-6 ring-1 ring-slate-200 transition-all hover:-translate-y-1 hover:ring-amber-300"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700 ring-1 ring-amber-200">
                  <c.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 marcellus text-lg text-slate-900">
                  {c.title}
                </h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-500">
                  {c.desc}
                </p>
                <div className="mt-4 flex items-center gap-1.5 text-[13px] font-semibold text-amber-700">
                  {c.action}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </motion.a>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ── Enquiry form ───────────────────────────────────────────────── */
const NEXT_STEPS = [
  { n: "01", title: "Form reaches the duty officer", sub: "Acknowledged within minutes" },
  { n: "02", title: "Trade desk calls you back", sub: "By the next business day" },
  { n: "03", title: "KYC pack shared", sub: "Approval in under 24 hours" },
];

function EnquiryForm() {
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    business: "",
    contact: "",
    phone: "",
    message: "",
  });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = (e) => {
    e.preventDefault();
    if (!form.business.trim() || !form.phone.trim()) {
      toast.error("Please share your business name and phone number.");
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      toast.success("Enquiry received. Our trade desk will call within 24 hours.");
      setForm({ business: "", contact: "", phone: "", message: "" });
      setSubmitting(false);
    }, 900);
  };

  return (
    <section className="bg-white py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8">
        <SectionHead
          eyebrow="Send an enquiry"
          title="Write to the desk,"
          accent="we write back"
          desc="Share a few details — the same trade desk officer calls you back within one business day."
        />

        <div className="mt-11 grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Form */}
          <motion.form
            onSubmit={onSubmit}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5 }}
            className="rounded-2xl bg-[#faf8f2] p-6 ring-1 ring-slate-200 sm:p-8 lg:col-span-7"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Business name *"
                placeholder="e.g. Lakshmi Jewellers"
                value={form.business}
                onChange={set("business")}
              />
              <Field
                label="Contact person"
                placeholder="e.g. Mr. Sharma"
                value={form.contact}
                onChange={set("contact")}
              />
            </div>
            <div className="mt-4">
              <Field
                label="Phone *"
                type="tel"
                placeholder="+91"
                value={form.phone}
                onChange={set("phone")}
              />
            </div>
            <div className="mt-4">
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                Your message
              </label>
              <textarea
                value={form.message}
                onChange={set("message")}
                rows={4}
                placeholder="Quantity, purity, design reference — anything that helps us respond accurately."
                className="w-full resize-none rounded-xl bg-white px-3.5 py-3 text-[14px] text-slate-800 outline-none ring-1 ring-slate-200 transition-all placeholder:text-slate-400 focus:ring-2 focus:ring-amber-400"
              />
            </div>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-center gap-1.5 text-[12px] text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Used only for trade onboarding.
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 px-7 py-3.5 text-sm font-semibold text-slate-900 shadow-lg shadow-amber-500/25 transition-all hover:shadow-amber-500/45 disabled:opacity-60"
              >
                {submitting ? "Sending…" : "Send enquiry"}
                {!submitting && (
                  <Send className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                )}
              </button>
            </div>
          </motion.form>

          {/* What happens next */}
          <motion.aside
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="rounded-2xl bg-slate-800 p-6 ring-1 ring-slate-200 sm:p-8 lg:col-span-5"
          >
            <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-amber-400">
              What happens next
            </span>
            <h3 className="mt-3 marcellus text-[22px] leading-tight text-white">
              Three steps, on the record
            </h3>
            <ol className="mt-6 space-y-3">
              {NEXT_STEPS.map((s) => (
                <li
                  key={s.n}
                  className="flex items-start gap-3 rounded-xl bg-slate-700/45 p-4 ring-1 ring-white/10"
                >
                  <span className="marcellus flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400 ring-1 ring-amber-400/25">
                    {s.n}
                  </span>
                  <div>
                    <div className="text-[13.5px] font-semibold text-white">
                      {s.title}
                    </div>
                    <div className="mt-0.5 text-[12px] text-white/55">
                      {s.sub}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </motion.aside>
        </div>
      </div>
    </section>
  );
}

function Field({ label, value, onChange, type = "text", placeholder }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete="off"
        className="w-full rounded-xl bg-white px-3.5 py-2.5 text-[14px] text-slate-800 outline-none ring-1 ring-slate-200 transition-all placeholder:text-slate-400 focus:ring-2 focus:ring-amber-400"
      />
    </label>
  );
}

/* ── FAQ ────────────────────────────────────────────────────────── */
const FAQS = [
  {
    q: "Do I need to register before getting trade prices?",
    a: "Yes. Trade rates are shared only with KYC-verified retailers. KYC turnaround is typically under 24 hours from document upload.",
  },
  {
    q: "Can I buy a single piece or only lots?",
    a: "Both. Approved retailers can purchase single SKUs from the live catalogue, raise made-to-order memos, or buy lots — pricing tiers link to your account, not order size.",
  },
  {
    q: "How is the gold rate locked?",
    a: "At memo cut. The desk officer reads out the live IBJA rate at confirmation, you acknowledge, and the rate is locked till dispatch — usually within 48 hours.",
  },
  {
    q: "Where do you ship?",
    a: "Pan-India, fully insured via bullion-grade trade couriers. ETA is T+1 for metros and T+3 elsewhere.",
  },
  {
    q: "Can I visit the workshop?",
    a: "Absolutely. Walk in on any working day, or schedule a guided tour of the casting floor via the trade desk.",
  },
];

function FaqItem({ item, open, onToggle }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
      >
        <span className="text-[14px] font-semibold text-slate-900">
          {item.q}
        </span>
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
            open ? "rotate-45 bg-slate-900 text-white" : "bg-amber-50 text-amber-700"
          }`}
        >
          <Plus className="h-4 w-4" />
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="px-5 pb-5 text-[13px] leading-relaxed text-slate-500">
              {item.a}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FAQ() {
  const [open, setOpen] = useState(0);
  return (
    <section className="bg-[#faf8f2] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[820px] px-5 sm:px-8">
        <SectionHead
          eyebrow="Questions"
          title="Asked &"
          accent="answered"
          desc="Common questions from new retailers — anything else, just message the desk."
        />
        <div className="mt-11 space-y-3">
          {FAQS.map((item, i) => (
            <FaqItem
              key={item.q}
              item={item}
              open={open === i}
              onToggle={() => setOpen(open === i ? -1 : i)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── CTA band ───────────────────────────────────────────────────── */
function CTABand() {
  return (
    <section className="bg-white px-3 py-3 sm:px-4 sm:py-4">
      <div className="relative mx-auto w-full max-w-[1600px] overflow-hidden rounded-2xl bg-slate-800">
        <div className="pointer-events-none absolute inset-3 rounded-xl ring-1 ring-amber-400/20 sm:inset-4" />
        <div className="relative px-6 py-16 text-center sm:px-10 sm:py-20">
          <div className="flex items-center justify-center gap-3">
            <span className="h-px w-8 bg-amber-400/60" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-amber-400">
              Trade Membership
            </span>
            <span className="h-px w-8 bg-amber-400/60" />
          </div>
          <h2 className="mx-auto mt-4 max-w-2xl marcellus text-[28px] leading-tight text-white sm:text-[40px]">
            Apply today, trade tomorrow
          </h2>
          <p className="mx-auto mt-4 max-w-md text-[14px] leading-relaxed text-white/65">
            KYC verified in under 24 hours, first memo cut the same day. No
            application fee, no onboarding charges.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/register"
              className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 px-7 py-3.5 text-sm font-semibold text-slate-900 shadow-lg shadow-amber-500/25 transition-all hover:shadow-amber-500/45 sm:w-auto"
            >
              Start retailer KYC
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              to="/catalogue"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white ring-1 ring-white/25 transition-colors hover:bg-white/10 sm:w-auto"
            >
              Browse catalogue
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
