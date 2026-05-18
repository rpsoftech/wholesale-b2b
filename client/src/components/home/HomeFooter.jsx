import { Link, useNavigate } from "react-router-dom";
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  ArrowRight,
  Instagram,
  Facebook,
  Linkedin,
} from "lucide-react";
import { RPGoldMark, GoldWordmark } from "../brand/Brand";

const QUICK_LINKS = [
  { label: "Home", to: "/" },
  { label: "Catalogue", to: "/catalogue" },
  { label: "Collections", to: "/collections" },
  { label: "About Us", to: "/about" },
  { label: "Contact", to: "/contact" },
];

const RETAILER_LINKS = [
  { label: "Register as Retailer", to: "/register" },
  { label: "Sign in", to: "/login" },
  { label: "KYC Process", to: "/kyc" },
  { label: "FAQ", to: "/faq" },
];

const POLICY_LINKS = [
  { label: "Privacy Policy", to: "/privacy" },
  { label: "Terms of Service", to: "/terms" },
  { label: "Refund Policy", to: "/refund" },
  { label: "Shipping", to: "/shipping" },
];

export default function HomeFooter() {
  const navigate = useNavigate();

  return (
    <footer className="relative pt-20 pb-8 overflow-hidden section-perf">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 h-[28rem] w-[80%] rounded-full bg-sky-200/30 blur-3xl" />
      </div>

      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8 2xl:px-12">
        <div className="relative rounded-3xl glass-premium gold-edge p-6 sm:p-10 lg:p-12 mb-12 overflow-hidden">
          <div className="absolute -top-20 -right-20 h-60 w-60 rounded-full bg-amber-300/30 blur-3xl" />
          <div className="absolute -bottom-16 -left-16 h-52 w-52 rounded-full bg-sky-300/25 blur-3xl" />

          <div className="relative grid md:grid-cols-2 gap-6 items-center">
            <div>
              <h3 className="marcellus text-2xl sm:text-3xl text-slate-800 leading-tight">
                Ready to unlock the full catalogue?
              </h3>
              <p className="mt-2 text-sm sm:text-base text-slate-600">
                Free registration, 24-hour KYC review, and a personal account
                manager once you're approved.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 md:justify-end">
              <button
                type="button"
                onClick={() => navigate("/register")}
                className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 via-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 px-5 py-3 text-sm font-medium text-white shadow-lg shadow-amber-500/30 transition-all"
              >
                Register as Retailer
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
              <a
                href="https://wa.me/919999999999"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-white/80 ring-1 ring-emerald-300 hover:ring-emerald-400 px-5 py-3 text-sm font-medium text-emerald-700 transition-all hover:bg-white"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Us
              </a>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-12 gap-8 lg:gap-10 mb-10">
          <div className="col-span-2 md:col-span-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <RPGoldMark size={44} />
              <div className="leading-tight">
                <GoldWordmark size="text-xl" />
                <div className="text-[10px] uppercase tracking-[0.28em] text-slate-500 mt-0.5">
                  Bullion · Jewellery · Wholesale
                </div>
              </div>
            </Link>

            <p className="mt-4 text-sm text-slate-600 max-w-xs leading-relaxed">
              India's trusted B2B catalogue platform for wholesale jewellers.
              KYC-verified retailers only. Every gram BIS hallmarked.
            </p>

            <div className="mt-5 flex items-center gap-2">
              <SocialIcon icon={Instagram} href="https://instagram.com" />
              <SocialIcon icon={Facebook} href="https://facebook.com" />
              <SocialIcon icon={Linkedin} href="https://linkedin.com" />
            </div>
          </div>

          <div className="md:col-span-2">
            <FooterColumnTitle>Explore</FooterColumnTitle>
            <ul className="space-y-2">
              {QUICK_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-slate-600 hover:text-amber-700 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <FooterColumnTitle>Retailers</FooterColumnTitle>
            <ul className="space-y-2">
              {RETAILER_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-slate-600 hover:text-amber-700 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <FooterColumnTitle>Legal</FooterColumnTitle>
            <ul className="space-y-2">
              {POLICY_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-slate-600 hover:text-amber-700 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 md:col-span-2">
            <FooterColumnTitle>Reach Us</FooterColumnTitle>
            <ul className="space-y-3">
              <li className="flex gap-2.5 text-sm text-slate-600">
                <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
                <span>
                  402, Gold Centre, Manek Chowk,
                  <br />
                  Ahmedabad – 380001, Gujarat
                </span>
              </li>
              <li>
                <a
                  href="tel:+919999999999"
                  className="flex items-center gap-2.5 text-sm text-slate-600 hover:text-amber-700"
                >
                  <Phone className="h-4 w-4 text-amber-600" />
                  +91 99999 99999
                </a>
              </li>
              <li>
                <a
                  href="mailto:trade@rpgold.com"
                  className="flex items-center gap-2.5 text-sm text-slate-600 hover:text-amber-700"
                >
                  <Mail className="h-4 w-4 text-amber-600" />
                  trade@rpgold.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-amber-200/60 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-slate-500">
          <div>© 2026 RP Gold Jewellers Pvt Ltd. All rights reserved.</div>
          <div className="flex items-center gap-4">
            <span>GSTIN · 24AABCRP1234R1Z2</span>
            <span className="hidden sm:inline">·</span>
            <span>BIS Hallmark Licence · HM/AHM/0124</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumnTitle({ children }) {
  return (
    <h4 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-700 mb-3">
      {children}
    </h4>
  );
}

function SocialIcon({ icon: Icon, href }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/70 ring-1 ring-amber-200 text-amber-700 hover:bg-white hover:ring-amber-400 transition-all"
    >
      <Icon className="h-4 w-4" />
    </a>
  );
}
