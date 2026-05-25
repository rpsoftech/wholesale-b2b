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
import { RPGoldMark, GoldWordmark } from "../brand/Brand";
import { useSiteSettings } from "../../context/SiteSettingsContext";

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
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", to: "/privacy" },
      { label: "Terms of Service", to: "/terms" },
      { label: "Refund Policy", to: "/refund" },
      { label: "Shipping Policy", to: "/shipping" },
    ],
  },
];

export default function HomeFooter() {
  const { telHref, supportPhone, supportEmail, businessName, whatsappNumber } = useSiteSettings();
  const displayPhone = supportPhone || `+${whatsappNumber}`;
  return (
    <footer className="bg-[#faf8f2] text-slate-600">
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8 2xl:px-12">
        {/* Trust strip */}
        <div className="grid grid-cols-2 gap-4 border-b border-slate-200 py-7 sm:grid-cols-4">
          {TRUST.map((t) => (
            <div key={t.label} className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-amber-700 ring-1 ring-slate-200">
                <t.icon className="h-4 w-4" />
              </span>
              <span className="text-[12.5px] font-medium text-slate-700">
                {t.label}
              </span>
            </div>
          ))}
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 py-14 md:grid-cols-12 lg:py-16">
          {/* Brand */}
          <div className="col-span-2 md:col-span-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <RPGoldMark size={42} />
              <div className="leading-tight">
                <GoldWordmark size="text-xl" />
                <div className="mt-0.5 text-[9.5px] uppercase tracking-[0.28em] text-slate-400">
                  Bullion · Jewellery · Wholesale
                </div>
              </div>
            </Link>
            <p className="mt-5 max-w-xs text-[13.5px] leading-relaxed text-slate-500">
              India's trade-only catalogue platform for wholesale jewellers.
              KYC-verified retailers, transparent pricing and every gram
              certified — crafted by our karigars since 1998.
            </p>
            <div className="mt-6 flex items-center gap-2.5">
              {[
                { icon: Instagram, href: "https://instagram.com" },
                { icon: Facebook, href: "https://facebook.com" },
                { icon: Linkedin, href: "https://linkedin.com" },
              ].map((s, i) => (
                <a
                  key={i}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-400 ring-1 ring-slate-200 transition-colors hover:bg-amber-50 hover:text-amber-700 hover:ring-amber-300"
                >
                  <s.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {COLUMNS.map((col) => (
            <div key={col.title} className="md:col-span-2">
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-700">
                {col.title}
              </h4>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-[13.5px] text-slate-500 transition-colors hover:text-amber-700"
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
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-700">
              Reach Us
            </h4>
            <ul className="mt-4 space-y-3.5">
              <li className="flex gap-2.5 text-[13px] text-slate-500">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <span>
                  402, Gold Centre, Manek Chowk,
                  <br />
                  Ahmedabad – 380001, Gujarat
                </span>
              </li>
              <li>
                <a
                  href={telHref}
                  className="flex items-center gap-2.5 text-[13px] text-slate-500 transition-colors hover:text-amber-700"
                >
                  <Phone className="h-4 w-4 shrink-0 text-amber-600" />
                  {displayPhone}
                </a>
              </li>
              <li>
                <a
                  href="mailto:trade@rpgold.com"
                  className="flex items-center gap-2.5 text-[13px] text-slate-500 transition-colors hover:text-amber-700"
                >
                  <Mail className="h-4 w-4 shrink-0 text-amber-600" />
                  trade@rpgold.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 py-6 text-[11.5px] text-slate-400 sm:flex-row">
          <div>© 2026 RP Gold Jewellers Pvt Ltd. All rights reserved.</div>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <span>GSTIN · 24AABCRP1234R1Z2</span>
            <span className="hidden h-3 w-px bg-slate-300 sm:inline-block" />
            <span>BIS Licence · HM/AHM/0124</span>
          </div>
        </div>

        {/* Developer credit */}
        <div className="border-t border-slate-200 py-3.5 text-center text-[11px] text-slate-400">
          Developed By{" "}
          <span className="font-medium text-slate-500">
            Wire Wings Pvt Ltd.
          </span>
        </div>
      </div>
    </footer>
  );
}
