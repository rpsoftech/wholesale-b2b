import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { cdnImg } from "../../utils/cdnImage";
import {
  MessageCircle,
  Phone,
  Mail,
  MapPin,
  ArrowRight,
  ArrowUpRight,
  Plus,
  Send,
  Clock,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import HomeLayout from "../../components/home/HomeLayout";
import SectionHead, { Ornament } from "../../components/home/SectionHead";
import { CmsIcon } from "../../components/home/cmsIcons";
import CtaLink from "../../components/home/CtaLink";
import { useSiteSettings } from "../../context/SiteSettingsContext";
import { DESK_HOURS, todayKey, useDeskStatus } from "../../utils/deskHours";
import { PageContentProvider, usePageContent } from "../../content/PageContentContext";
import { CONTACT_SECTION_META, DEFAULT_CONTACT_CONTENT } from "../../content/contactContent";

// Copy, imagery and lists come from the CMS (/admin/contact-cms); defaults in
// content/contactContent.js. Phone / WhatsApp / email come from Site Settings.

const CONTAINER = "mx-auto w-full px-5 sm:px-10 lg:px-15";
const EASE = [0.22, 1, 0.36, 1];

const mapsUrl = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q || "")}`;
const mapEmbed = (q) => `https://maps.google.com/maps?q=${encodeURIComponent(q || "")}&z=15&output=embed`;

/** Contact details come from admin site settings — never hard-coded. */
function useContact() {
  const { waLink, telHref, supportEmail, phoneDisplay } = useSiteSettings();
  return {
    waLink,
    telHref,
    phoneDisplay,
    email: supportEmail || "trade@rpgold.in",
  };
}

const SECTIONS = {
  hero: Hero,
  channels: Channels,
  enquiry: EnquiryForm,
  visit: VisitUs,
  faq: FAQ,
  cta: CTABand,
};

function ContactSections() {
  const { sections } = usePageContent();
  return sections
    .filter((s) => s.enabled !== false && SECTIONS[s.id])
    .map(({ id }) => {
      const Section = SECTIONS[id];
      return (
        <div key={id} data-cms-section={id} className="scroll-mt-16 lg:scroll-mt-[120px]">
          <Section />
        </div>
      );
    });
}

export default function ContactPage() {
  return (
    <PageContentProvider slug="contact" defaults={DEFAULT_CONTACT_CONTENT} meta={CONTACT_SECTION_META}>
      <HomeLayout>
        <ContactSections />
      </HomeLayout>
    </PageContentProvider>
  );
}

/* ── Status pill ────────────────────────────────────────────────── */
function StatusPill({ status, dark = false }) {
  if (status.open) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${
          dark
            ? "bg-emerald-400/15 text-emerald-200 ring-emerald-300/40"
            : "bg-emerald-50 text-emerald-700 ring-emerald-200"
        }`}
      >
        <span className={`blink-dot h-1.5 w-1.5 rounded-full ${dark ? "bg-emerald-400" : "bg-emerald-500"}`} />
        {status.label}
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${
        dark ? "bg-white/10 text-white/70 ring-white/15" : "bg-ivory text-muted-ink ring-line"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dark ? "bg-white/50" : "bg-muted-ink/50"}`} />
      {status.label}
    </span>
  );
}

/* ── Hero ───────────────────────────────────────────────────────── */
function Hero() {
  const status = useDeskStatus();
  const { waLink, telHref, phoneDisplay, email } = useContact();
  const { hero: h, visit } = usePageContent();

  const rows = [
    { icon: Phone, label: "Trade line", value: phoneDisplay, href: telHref },
    { icon: Mail, label: "Email", value: email, href: `mailto:${email}` },
    {
      icon: MapPin,
      label: "Showroom",
      value: [visit.addressLine1, visit.addressLine2].filter(Boolean).join(", "),
      href: mapsUrl(visit.mapQuery),
      external: true,
    },
  ].filter((r) => r.value);

  return (
    <section className="relative overflow-hidden bg-ink text-white">
      {h.image && <motion.img
        key={h.image}
        src={cdnImg(h.image, 1600)}
        alt=""
        decoding="async"
        fetchPriority="high"
        initial={{ scale: 1.08 }}
        animate={{ scale: 1 }}
        transition={{ duration: 7, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 h-full w-full object-cover"
      />}
      <div className="absolute inset-0 bg-gradient-to-r from-ink/95 via-ink/80 to-ink/40" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-ink/30" />

      <div className={`relative ${CONTAINER} py-10 lg:py-14`}>
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[12px] text-white/50">
          <Link to="/" className="transition-colors hover:text-gold-bright">
            Home
          </Link>
          <ChevronRight className="h-3 w-3 text-white/30" />
          <span className="text-white/80">Contact</span>
        </nav>

        <div className="grid items-center gap-12 py-12 lg:grid-cols-12 lg:gap-16 lg:py-16">
          {/* Copy */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: EASE }}
            className="min-w-0 lg:col-span-7"
          >
            {h.eyebrow && (
              <div className="flex items-center gap-3">
                <span className="h-px w-10 bg-gold-bright" />
                <span className="text-[11px] font-medium uppercase tracking-[0.32em] text-gold-bright sm:text-[12px]">
                  {h.eyebrow}
                </span>
              </div>
            )}
            <h1 className="mt-6 marcellus text-[38px] leading-[1.06] sm:text-[52px] lg:text-[62px]">
              {h.titleLine1}
              {h.titleLine1 && <br />}
              {h.title} {h.accent && <span className="italic text-gold-bright">{h.accent}</span>}
            </h1>
            {h.desc && (
              <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-white/75 sm:text-base">{h.desc}</p>
            )}
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              {h.whatsappLabel && (
                <a
                  href={waLink(h.whatsappMessage)}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-b from-gold-bright to-gold px-7 py-3.5 text-sm font-semibold text-ink shadow-lg shadow-black/20 transition-shadow hover:shadow-gold/40"
                >
                  <MessageCircle className="h-4 w-4" />
                  {h.whatsappLabel}
                </a>
              )}
              <CtaLink
                cta={h.secondaryCta}
                className="group inline-flex items-center justify-center gap-2 rounded-full border border-white/30 px-7 py-3.5 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/10"
              >
                {h.secondaryCta?.label}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </CtaLink>
            </div>
          </motion.div>

          {/* Desk card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25, ease: EASE }}
            className="min-w-0 lg:col-span-5"
          >
            <div className="rounded-[28px] bg-white p-6 text-ink shadow-[0_30px_60px_-25px_rgba(0,0,0,0.6)] sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-[10.5px] font-medium uppercase tracking-[0.28em] text-gold">
                    {h.cardEyebrow}
                  </div>
                  <div className="mt-1 marcellus text-[22px] leading-tight">{h.cardTitle}</div>
                </div>
                <StatusPill status={status} />
              </div>

              <ul className="mt-6 divide-y divide-line border-y border-line">
                {rows.map((r) => (
                  <li key={r.label}>
                    <a
                      href={r.href}
                      target={r.external ? "_blank" : undefined}
                      rel={r.external ? "noreferrer" : undefined}
                      className="group flex items-center gap-4 py-4"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/40 text-gold transition-colors group-hover:bg-ink group-hover:text-gold-bright">
                        <r.icon className="h-4 w-4" strokeWidth={1.7} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-muted-ink">
                          {r.label}
                        </div>
                        <div className="truncate text-[14px] font-medium text-ink transition-colors group-hover:text-gold">
                          {r.value}
                        </div>
                      </div>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-ink/50 transition-colors group-hover:text-gold" />
                    </a>
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex items-start gap-3 rounded-2xl bg-ivory p-4">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <div className="text-[12.5px] leading-relaxed text-muted-ink">
                  <span className="font-medium text-ink">Mon – Fri</span> 11 AM – 7:30 PM ·{" "}
                  <span className="font-medium text-ink">Sat</span> 11 AM – 6 PM ·{" "}
                  <span className="font-medium text-ink">Sun</span> by appointment
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ── Channels ───────────────────────────────────────────────────── */
function Channels() {
  const { waLink, telHref, phoneDisplay, email } = useContact();
  const { channels: ch, visit } = usePageContent();
  // Resolve each card's link + action text from its type (live settings).
  const resolve = (c) => {
    switch (c.type) {
      case "whatsapp":
        return { href: waLink(), action: c.actionLabel || phoneDisplay };
      case "phone":
        return { href: telHref, action: c.actionLabel || phoneDisplay };
      case "email":
        return { href: `mailto:${email}`, action: c.actionLabel || email };
      case "maps":
        return { href: mapsUrl(visit.mapQuery), action: c.actionLabel || "Open in Maps" };
      default:
        return { href: c.link || "#", action: c.actionLabel || c.link || "" };
    }
  };
  const channels = (ch.items || []).map((c) => ({ ...c, ...resolve(c) }));

  return (
    <section className="bg-white py-16 sm:py-20 lg:py-24">
      <div className={CONTAINER}>
        <SectionHead eyebrow={ch.eyebrow} title={ch.title} accent={ch.accent} desc={ch.desc} />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {channels.map((c, i) => {
            const external = c.href.startsWith("http");
            return (
              <motion.a
                key={i}
                href={c.href}
                target={external ? "_blank" : undefined}
                rel={external ? "noreferrer" : undefined}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.45, delay: i * 0.07 }}
                className="group relative flex flex-col rounded-2xl border border-line bg-ivory p-7 transition-all duration-300 hover:-translate-y-1 hover:border-gold/60 hover:bg-white hover:shadow-[0_24px_48px_-24px_rgba(27,22,17,0.35)]"
              >
                {c.badge && (
                  <span className="absolute right-5 top-5 rounded-full bg-ink px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-gold-bright">
                    {c.badge}
                  </span>
                )}
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-ink text-gold-bright transition-colors group-hover:bg-gold group-hover:text-white">
                  <CmsIcon name={c.icon} className="h-5 w-5" strokeWidth={1.7} />
                </span>
                <h3 className="mt-6 marcellus text-[22px] text-ink">{c.title}</h3>
                <p className="mt-2 mb-6 text-[13.5px] leading-relaxed text-muted-ink">{c.desc}</p>
                <div className="mt-auto flex min-w-0 items-center justify-between gap-2 border-t border-line pt-4 text-[13.5px] font-medium text-ink transition-colors group-hover:text-gold">
                  <span className="truncate">{c.action}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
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
const EMPTY_FORM = { business: "", contact: "", phone: "", city: "", message: "" };

function EnquiryForm() {
  const { waLink } = useContact();
  const e = usePageContent().enquiry;
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  // There is no public lead endpoint — the enquiry is handed to the trade
  // desk's WhatsApp with every field pre-filled, so nothing is silently lost.
  const onSubmit = (ev) => {
    ev.preventDefault();
    const next = {};
    if (!form.business.trim()) next.business = "Please enter your business name.";
    const digits = form.phone.replace(/\D/g, "");
    if (digits.length < 10) next.phone = "Please enter a valid 10-digit phone number.";
    setErrors(next);
    if (Object.keys(next).length) {
      toast.error("Please fill in the highlighted fields.");
      return;
    }

    const details = [
      `Business: ${form.business.trim()}`,
      form.contact.trim() && `Contact person: ${form.contact.trim()}`,
      `Phone: ${form.phone.trim()}`,
      form.city.trim() && `City: ${form.city.trim()}`,
    ].filter(Boolean);
    const text = [
      e.greeting || "Hello RP Gold trade desk, I'd like to open a trade enquiry.",
      details.join("\n"),
      form.message.trim() && `Message: ${form.message.trim()}`,
    ]
      .filter(Boolean)
      .join("\n\n");

    window.open(waLink(text), "_blank", "noreferrer");
    toast.success("WhatsApp opened with your details — just press send.");
    setForm(EMPTY_FORM);
  };

  return (
    <section className="bg-ivory py-16 sm:py-20 lg:py-24">
      <div className={`${CONTAINER} grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10`}>
        {/* Form */}
        <motion.form
          noValidate
          onSubmit={onSubmit}
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, ease: EASE }}
          className="rounded-[28px] border border-line bg-white p-6 shadow-[0_24px_60px_-30px_rgba(27,22,17,0.25)] sm:p-10 lg:col-span-7"
        >
          <SectionHead align="left" eyebrow={e.eyebrow} title={e.title} accent={e.accent} desc={e.desc} />

          <div className="mt-9 grid gap-5 sm:grid-cols-2">
            <Field
              label="Business name"
              required
              placeholder="e.g. Lakshmi Jewellers"
              value={form.business}
              onChange={set("business")}
              error={errors.business}
              autoComplete="organization"
            />
            <Field
              label="Contact person"
              placeholder="e.g. Mr. Sharma"
              value={form.contact}
              onChange={set("contact")}
              autoComplete="name"
            />
            <Field
              label="Phone"
              required
              type="tel"
              inputMode="tel"
              placeholder="+91 98765 43210"
              value={form.phone}
              onChange={set("phone")}
              error={errors.phone}
              autoComplete="tel"
            />
            <Field
              label="City"
              placeholder="e.g. Jaipur"
              value={form.city}
              onChange={set("city")}
              autoComplete="address-level2"
            />
          </div>
          <label className="mt-5 block">
            <span className="mb-2 block text-[11px] font-medium uppercase tracking-[0.2em] text-muted-ink">
              Your message
            </span>
            <textarea
              value={form.message}
              onChange={set("message")}
              rows={4}
              placeholder="Quantity, purity, design reference — anything that helps us respond accurately."
              className="w-full resize-none rounded-xl border border-line bg-white px-4 py-3 text-[14px] text-ink outline-none transition-all placeholder:text-muted-ink/60 focus:border-gold focus:ring-2 focus:ring-gold/20"
            />
          </label>

          <div className="mt-7 flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-start gap-2 text-[12.5px] leading-relaxed text-muted-ink">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <span className="max-w-xs">{e.note}</span>
            </p>
            <button
              type="submit"
              className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-7 py-3.5 text-sm font-medium text-white transition-colors hover:bg-ink-soft"
            >
              {e.submitLabel || "Send enquiry"}
              <Send className="h-4 w-4 text-gold-bright transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </motion.form>

        {/* What happens next */}
        <motion.aside
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, delay: 0.1, ease: EASE }}
          className="flex flex-col overflow-hidden rounded-[28px] bg-ink text-white lg:col-span-5"
        >
          <div className="relative aspect-[16/9] overflow-hidden lg:aspect-auto lg:flex-1">
            {e.image && (
              <img src={cdnImg(e.image, 700)} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
          </div>
          <div className="relative p-7 sm:p-9">
            <span className="text-[11px] font-medium uppercase tracking-[0.32em] text-gold-bright">
              {e.stepsEyebrow}
            </span>
            <h3 className="mt-3 marcellus text-[26px] leading-tight">
              {e.stepsTitle} {e.stepsAccent && <span className="italic text-gold-bright">{e.stepsAccent}</span>}
            </h3>
            <ol className="relative mt-7 space-y-6">
              <span aria-hidden className="absolute bottom-3 left-[17px] top-3 w-px bg-white/15" />
              {(e.steps || []).map((s, i) => (
                <li key={i} className="relative flex items-start gap-4">
                  <span className="marcellus relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold-bright/40 bg-ink text-[13px] text-gold-bright">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="pt-1">
                    <div className="text-[14.5px] font-medium">{s.title}</div>
                    <div className="mt-0.5 text-[12.5px] text-white/55">{s.sub}</div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </motion.aside>
      </div>
    </section>
  );
}

function Field({ label, required, error, value, onChange, type = "text", placeholder, ...rest }) {
  return (
    <label className="block">
      <span className="mb-2 block text-[11px] font-medium uppercase tracking-[0.2em] text-muted-ink">
        {label}
        {required && <span className="text-gold"> *</span>}
      </span>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        className={`w-full rounded-xl border bg-white px-4 py-3 text-[14px] text-ink outline-none transition-all placeholder:text-muted-ink/60 focus:ring-2 ${
          error
            ? "border-rose-300 focus:border-rose-400 focus:ring-rose-100"
            : "border-line focus:border-gold focus:ring-gold/20"
        }`}
        {...rest}
      />
      {error && <span className="mt-1.5 block text-[12px] text-rose-600">{error}</span>}
    </label>
  );
}

/* ── Visit us ───────────────────────────────────────────────────── */
function VisitUs() {
  const status = useDeskStatus();
  const today = todayKey();
  const v = usePageContent().visit;

  return (
    <section className="bg-white py-16 sm:py-20 lg:py-24">
      <div className={`${CONTAINER} grid items-stretch gap-10 lg:grid-cols-12 lg:gap-14`}>
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, ease: EASE }}
          className="lg:col-span-5"
        >
          <SectionHead align="left" eyebrow={v.eyebrow} title={v.title} accent={v.accent} desc={v.desc} />

          <div className="mt-8 flex gap-4 border-t border-line pt-6">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/40 text-gold">
              <MapPin className="h-[18px] w-[18px]" strokeWidth={1.7} />
            </span>
            <div className="min-w-0">
              <div className="marcellus text-[19px] text-ink">{v.placeName}</div>
              <div className="mt-1 text-[14px] leading-relaxed text-muted-ink">
                {v.addressLine1}
                {v.addressLine2 && <br />}
                {v.addressLine2}
              </div>
              <a
                href={mapsUrl(v.mapQuery)}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 text-[13px] font-medium text-gold underline-offset-4 hover:underline"
              >
                Get directions
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-line bg-ivory p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-gold">
                <Clock className="h-3.5 w-3.5" />
                Opening hours
              </div>
              <StatusPill status={status} />
            </div>
            <ul className="mt-4 divide-y divide-line">
              {DESK_HOURS.map((h) => {
                const isToday = h.key === today;
                return (
                  <li
                    key={h.key}
                    className={`flex items-center justify-between gap-3 py-2.5 text-[13.5px] ${
                      isToday ? "font-medium text-ink" : "text-muted-ink"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {h.day}
                      {isToday && (
                        <span className="rounded-full bg-ink px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-gold-bright">
                          Today
                        </span>
                      )}
                    </span>
                    <span className={h.open == null ? "text-gold" : "marcellus text-ink"}>{h.time}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          <ul className="mt-6 grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {(v.perks || []).map((f, i) => (
              <li key={i} className="flex items-center gap-2.5 text-[13px] text-ink/80">
                <CmsIcon name={f.icon} className="h-4 w-4 shrink-0 text-gold" strokeWidth={1.7} />
                {f.label}
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Map */}
        {v.showMap !== false && <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, delay: 0.1, ease: EASE }}
          className="relative min-h-[360px] overflow-hidden rounded-[28px] border border-line bg-champagne lg:col-span-7"
        >
          <iframe
            title="RP Gold showroom on Google Maps"
            src={mapEmbed(v.mapQuery)}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 h-full w-full border-0 grayscale-[35%] sepia-[15%]"
          />
          <a
            href={mapsUrl(v.mapQuery)}
            target="_blank"
            rel="noreferrer"
            className="absolute bottom-5 left-5 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-[13px] font-medium text-white shadow-lg transition-colors hover:bg-ink-soft"
          >
            <MapPin className="h-4 w-4 text-gold-bright" />
            Open in Google Maps
          </a>
        </motion.div>}
      </div>
    </section>
  );
}

/* ── FAQ ────────────────────────────────────────────────────────── */
function FaqItem({ item, open, onToggle }) {
  return (
    <div className="border-b border-line">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-6 py-5 text-left"
      >
        <span className={`text-[15.5px] font-medium transition-colors ${open ? "text-gold" : "text-ink"}`}>
          {item.q}
        </span>
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
            open ? "rotate-45 border-ink bg-ink text-white" : "border-line text-ink"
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
            transition={{ duration: 0.28, ease: EASE }}
            className="overflow-hidden"
          >
            <p className="max-w-2xl pb-6 pr-12 text-[14px] leading-relaxed text-muted-ink">{item.a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FAQ() {
  const [open, setOpen] = useState(0);
  const { waLink } = useContact();
  const f = usePageContent().faq;

  return (
    <section className="bg-ivory py-16 sm:py-20 lg:py-24">
      <div className={`${CONTAINER} grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20`}>
        <div className="lg:sticky lg:top-40 lg:self-start">
          <SectionHead align="left" eyebrow={f.eyebrow} title={f.title} accent={f.accent} desc={f.desc} />
          {f.helpTitle && <div className="mt-8 rounded-2xl border border-line bg-white p-6">
            <div className="text-[15px] font-medium text-ink">{f.helpTitle}</div>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-ink">{f.helpText}</p>
            <a
              href={waLink("Hello RP Gold, I have a question.")}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-ink-soft"
            >
              <MessageCircle className="h-4 w-4 text-gold-bright" />
              {f.helpButton || "Chat with us"}
            </a>
          </div>}
        </div>

        <div className="border-t border-line">
          {(f.items || []).map((item, i) => (
            <FaqItem
              key={i}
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
  const c = usePageContent().cta;
  return (
    <section className="bg-white px-5 py-16 sm:px-10 sm:py-20 lg:px-15">
      <div className="relative mx-auto w-full overflow-hidden rounded-[28px] bg-ink">
        <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-[640px] max-w-full -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/30 blur-3xl" />
        <div className="pointer-events-none absolute inset-3 rounded-[22px] border border-gold-bright/20 sm:inset-4" />
        <div className="relative mx-auto max-w-3xl px-6 py-16 text-center sm:py-20 lg:py-24">
          {c.eyebrow && (
            <div className="text-[11px] font-medium uppercase tracking-[0.32em] text-gold-bright">{c.eyebrow}</div>
          )}
          <h2 className="mt-4 marcellus text-[30px] leading-[1.15] text-white sm:text-[44px]">
            {c.title} {c.accent && <span className="text-gold-bright">{c.accent}</span>}
          </h2>
          <Ornament dark className="mt-6" />
          {c.desc && <p className="mx-auto mt-6 max-w-md text-[15px] leading-relaxed text-white/65">{c.desc}</p>}
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <CtaLink
              cta={c.primaryCta}
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-b from-gold-bright to-gold px-8 py-4 text-sm font-semibold text-ink shadow-lg shadow-gold/25 transition-shadow hover:shadow-gold/45"
            >
              {c.primaryCta?.label}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </CtaLink>
            <CtaLink
              cta={c.secondaryCta}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 px-8 py-4 text-sm font-medium text-white transition-colors hover:bg-white/10"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
