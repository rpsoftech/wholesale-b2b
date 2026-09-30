import { Link } from "react-router-dom";
import CmsLink from "./CmsLink";
import { useHomeContent } from "../../content/HomeContentContext";
import { motion } from "framer-motion";
import { ArrowRight, MessageCircle } from "lucide-react";
import { useSiteSettings } from "../../context/SiteSettingsContext";
import { Ornament } from "./SectionHead";

export default function HomeJoinCTA() {
  const { waLink } = useSiteSettings();
  const c = useHomeContent().cta;

  return (
    <section className="bg-white px-5 py-16 sm:px-10 lg:px-15 sm:py-20">
      <div className="relative mx-auto w-full overflow-hidden rounded-xl bg-ink">
        {/* Gold glow + inset frame */}
        <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/30 blur-3xl" />
        <div className="pointer-events-none absolute inset-3 rounded-lg border border-gold-bright/20 sm:inset-4" />

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55 }}
          className="relative mx-auto max-w-3xl px-6 py-16 text-center sm:py-20 lg:py-24"
        >
          <div className="text-[11px] font-medium uppercase tracking-[0.32em] text-gold-bright">
            {c.eyebrow}
          </div>
          <h2 className="mt-4 marcellus text-[30px] leading-[1.15] text-white sm:text-[44px]">
            {c.title}{" "}
            {c.accent && <span className="text-gold-bright">{c.accent}</span>}
          </h2>
          <Ornament dark className="mt-6" />
          <p className="mx-auto mt-6 max-w-md text-[15px] leading-relaxed text-white/65">
            {c.body}
          </p>

          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <CmsLink
              to={c.primaryCta?.link || "/register"}
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-b from-gold-bright to-gold px-8 py-4 text-sm font-semibold text-ink shadow-lg shadow-gold/25 transition-shadow hover:shadow-gold/45"
            >
              {c.primaryCta?.label || "Register as retailer"}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </CmsLink>
            <a
              href={waLink(c.whatsappMessage)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 px-8 py-4 text-sm font-medium text-white transition-colors hover:bg-white/10"
            >
              <MessageCircle className="h-4 w-4" />
              {c.secondaryLabel || "Talk to the trade desk"}
            </a>
          </div>
          <p className="mt-6 text-[12.5px] text-white/45">
            Already a partner?{" "}
            <Link to="/login" className="text-gold-bright underline-offset-4 hover:underline">
              Sign in
            </Link>
          </p>
        </motion.div>
      </div>
    </section>
  );
}
