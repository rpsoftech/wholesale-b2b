import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, MessageCircle } from "lucide-react";
import SectionHead from "./SectionHead";
import { useSiteSettings } from "../../context/SiteSettingsContext";
import { useHomeContent } from "../../content/HomeContentContext";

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
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <p className="max-w-2xl pb-6 pr-12 text-[14px] leading-relaxed text-muted-ink">{item.a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function HomeFAQ() {
  const [open, setOpen] = useState(0);
  const { waLink } = useSiteSettings();
  const f = useHomeContent().faq;
  const FAQS = f.items || [];

  return (
    <section className="bg-ivory py-16 sm:py-20 lg:py-24">
      <div className="mx-auto grid w-full gap-12 px-5 sm:px-10 lg:px-15 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="lg:sticky lg:top-40 lg:self-start">
          <SectionHead
            align="left"
            eyebrow={f.eyebrow}
            title={f.title}
            accent={f.accent}
            desc={f.desc}
          />
          <div className="mt-8 rounded-xl border border-line bg-white p-6">
            <div className="text-[15px] font-medium text-ink">{f.helpTitle}</div>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-ink">
              {f.helpText}
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <a
                href={waLink(f.whatsappMessage)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-ink-soft"
              >
                <MessageCircle className="h-4 w-4 text-gold-bright" />
                Chat with us
              </a>
              <Link
                to="/contact"
                className="inline-flex items-center rounded-full border border-line px-5 py-2.5 text-[13px] font-medium text-ink transition-colors hover:border-gold hover:text-gold"
              >
                Contact page
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t border-line">
          {FAQS.map((item, i) => (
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
