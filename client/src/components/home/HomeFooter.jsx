import { Link } from "react-router-dom";
import {
  MapPin,
  Phone,
  Mail,
  Instagram,
  Facebook,
  Linkedin,
  Award,
  ShieldCheck,
  Truck,
  Store,
} from "lucide-react";
import { useEffect, useState } from "react";
import { RPGoldMark, GoldWordmark } from "../brand/Brand";
import { useSiteSettings } from "../../context/SiteSettingsContext";
import { pageContentApi } from "../../api/pageContent";

// Footer legal links keyed by slug — order follows the server's LEGAL_PAGES.
const LEGAL_LINKS = {
  privacy: { label: "Privacy Policy", to: "/privacy" },
  terms: { label: "Terms of Service", to: "/terms" },
  refund: { label: "Refund Policy", to: "/refund" },
  shipping: { label: "Shipping Policy", to: "/shipping" },
};
const LEGAL_CACHE_KEY = "rp-legal-nav";

const TRUST = [
  { icon: Award, label: "BIS Hallmarked" },
  { icon: ShieldCheck, label: "HUID Tagged" },
  { icon: Truck, label: "Insured Pan-India Dispatch" },
  { icon: Store, label: "Trade-only Platform" },
];

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { label: "Home", to: "/" },
      { label: "Catalogue", to: "/catalogue" },
      { label: "Collections", to: "/collections" },
      { label: "About Us", to: "/about" },
      { label: "Contact", to: "/contact" },
    ],
  },
  {
    title: "Retailers",
    links: [
      { label: "Register as Retailer", to: "/register" },
      { label: "Sign in", to: "/login" },
      { label: "KYC Process", to: "/kyc" },
      { label: "Trade Enquiries", to: "/contact" },
    ],
  },
];

// Legal links are added in the component — their visibility is CMS-controlled.

// Default: show all legal links (so they never flash away) until the server
// says which are active. A cached answer avoids the flash on repeat visits.
const readLegalCache = () => {
  try {
    return JSON.parse(localStorage.getItem(LEGAL_CACHE_KEY) || "null");
  } catch {
    return null;
  }
};

export default function HomeFooter() {
  const { telHref, supportEmail, phoneDisplay } = useSiteSettings();
  const email = supportEmail || "trade@rpgold.com";

  const [legalSlugs, setLegalSlugs] = useState(() => readLegalCache());
  useEffect(() => {
    let active = true;
    pageContentApi
      .getLegalNav()
      .then((rows) => {
        const slugs = (rows || []).map((r) => r.slug);
        try {
          localStorage.setItem(LEGAL_CACHE_KEY, JSON.stringify(slugs));
        } catch {
          /* storage unavailable — fine */
        }
        if (active) setLegalSlugs(slugs);
      })
      .catch(() => {}); // API down — fall back to showing all
    return () => {
      active = false;
    };
  }, []);

  // Unknown (first load, no cache) → show all; otherwise show only active ones.
  const legalLinks = (legalSlugs ?? Object.keys(LEGAL_LINKS))
    .map((slug) => LEGAL_LINKS[slug])
    .filter(Boolean);

  const columns = [...COLUMNS, { title: "Legal", links: legalLinks }].filter(
    (col) => col.links.length > 0,
  );

  return (
    <footer className="bg-ink text-white/60">
      <div className="mx-auto w-full px-5 sm:px-10 lg:px-15">
        {/* Trust strip */}
        <div className="grid grid-cols-2 gap-5 border-b border-white/10 py-8 sm:grid-cols-4">
          {TRUST.map((t) => (
            <div key={t.label} className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold-bright/35 text-gold-bright">
                <t.icon className="h-4 w-4" strokeWidth={1.6} />
              </span>
              <span className="text-[13px] text-white/80">{t.label}</span>
            </div>
          ))}
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 py-14 md:grid-cols-12 lg:py-16">
          {/* Brand */}
          <div className="col-span-2 md:col-span-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <RPGoldMark size={44} />
              <div className="leading-tight">
                <GoldWordmark size="text-xl" />
                <div className="mt-0.5 text-[9.5px] uppercase tracking-[0.28em] text-white/40">
                  Bullion · Jewellery · Wholesale
                </div>
              </div>
            </Link>
            <p className="mt-5 max-w-xs text-[13.5px] leading-relaxed">
              India&rsquo;s trade-only catalogue for wholesale jewellery.
              KYC-verified retailers, transparent pricing and every gram
              certified — crafted by our karigars since 1998.
            </p>
            <div className="mt-6 flex items-center gap-2.5">
              {[
                { icon: Instagram, href: "https://instagram.com", label: "Instagram" },
                { icon: Facebook, href: "https://facebook.com", label: "Facebook" },
                { icon: Linkedin, href: "https://linkedin.com", label: "LinkedIn" },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/60 transition-colors hover:border-gold-bright hover:text-gold-bright"
                >
                  <s.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {columns.map((col) => (
            <div key={col.title} className="md:col-span-2">
              <h4 className="text-[11px] font-medium uppercase tracking-[0.24em] text-gold-bright">
                {col.title}
              </h4>
              <ul className="mt-5 space-y-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-[13.5px] transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Contact */}
          <div className="col-span-2 md:col-span-2">
            <h4 className="text-[11px] font-medium uppercase tracking-[0.24em] text-gold-bright">
              Reach us
            </h4>
            <ul className="mt-5 space-y-4">
              <li className="flex gap-2.5 text-[13px]">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-bright" />
                <span>
                  402, Gold Centre, Manek Chowk,
                  <br />
                  Ahmedabad – 380001, Gujarat
                </span>
              </li>
              <li>
                <a
                  href={telHref}
                  className="flex items-center gap-2.5 text-[13px] transition-colors hover:text-white"
                >
                  <Phone className="h-4 w-4 shrink-0 text-gold-bright" />
                  {phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${email}`}
                  className="flex min-w-0 items-center gap-2.5 text-[13px] transition-colors hover:text-white"
                >
                  <Mail className="h-4 w-4 shrink-0 text-gold-bright" />
                  <span className="truncate">{email}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-white/10 py-6 text-[11.5px] text-white/40 sm:flex-row">
          <div>© {new Date().getFullYear()} RP Gold Jewellers Pvt Ltd. All rights reserved.</div>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <span>GSTIN · 24AABCRP1234R1Z2</span>
            <span className="hidden h-3 w-px bg-white/20 sm:inline-block" />
            <span>BIS Licence · HM/AHM/0124</span>
            <span className="hidden h-3 w-px bg-white/20 sm:inline-block" />
            <span>
              Developed by <span className="text-white/60">Wire Wings Pvt Ltd.</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
