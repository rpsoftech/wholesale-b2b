import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, MessageCircle, UserPlus, BadgeCheck, Gem } from "lucide-react";
import { useSiteSettings } from "../../context/SiteSettingsContext";

const STEPS = [
  {
    n: "01",
    icon: UserPlus,
    title: "Register",
    desc: "Create your trade profile in minutes.",
  },
  {
    n: "02",
    icon: BadgeCheck,
    title: "24-hour KYC",
    desc: "A quick, document-light verification.",
  },
  {
    n: "03",
    icon: Gem,
    title: "Start sourcing",
    desc: "Live trade pricing & full catalogue.",
  },
];

export default function HomeJoinCTA() {
  const { waLink } = useSiteSettings();
  const navigate = useNavigate();

  return (
    <section className="bg-white px-3 py-3 sm:px-4 sm:py-4">
      <div className="relative mx-auto w-full max-w-[1600px] overflow-hidden rounded-2xl bg-slate-800">
        {/* Inset gold frame */}
        <div className="pointer-events-none absolute inset-3 rounded-xl ring-1 ring-amber-400/20 sm:inset-4" />

        <div className="relative px-6 py-16 sm:px-10 sm:py-20 lg:py-24">
          {/* Heading block */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5 }}
            className="mx-auto max-w-2xl text-center"
          >
            <div className="flex items-center justify-center gap-3">
              <span className="h-px w-8 bg-amber-400/60" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-amber-400">
                Trade Membership
              </span>
              <span className="h-px w-8 bg-amber-400/60" />
            </div>
            <h2 className="mt-4 marcellus text-[28px] leading-tight text-white sm:text-[40px]">
              Open your retail account today
            </h2>
            <p className="mx-auto mt-4 max-w-md text-[14px] leading-relaxed text-white/65">
              Register, complete a 24-hour KYC, and unlock the full wholesale
              catalogue with live trade pricing and a dedicated WhatsApp desk.
            </p>
          </motion.div>

          {/* Steps */}
          <div className="mx-auto mt-11 grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
            {STEPS.map((s, i) => (
              <motion.div
                key={s.n}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: i * 0.08 }}
                className="rounded-xl bg-slate-700/45 p-5 text-left ring-1 ring-white/10"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400 ring-1 ring-amber-400/25">
                    <s.icon className="h-[18px] w-[18px]" />
                  </span>
                  <span className="marcellus text-lg text-white/25">{s.n}</span>
                </div>
                <h3 className="mt-3.5 marcellus text-[17px] text-white">
                  {s.title}
                </h3>
                <p className="mt-1 text-[12.5px] leading-relaxed text-white/55">
                  {s.desc}
                </p>
              </motion.div>
            ))}
          </div>

          {/* CTAs */}
          <div className="mt-11 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => navigate("/register")}
              className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 px-7 py-3.5 text-sm font-semibold text-slate-900 shadow-lg shadow-amber-500/25 transition-all hover:shadow-amber-500/45 sm:w-auto"
            >
              Register as Retailer
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
            <a
              href={waLink()}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white ring-1 ring-white/25 transition-colors hover:bg-white/10 sm:w-auto"
            >
              <MessageCircle className="h-4 w-4 text-emerald-400" />
              Talk to the trade desk
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
