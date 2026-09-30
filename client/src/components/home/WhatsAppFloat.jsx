import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, X } from "lucide-react";
import { useSiteSettings } from "../../context/SiteSettingsContext";

export default function WhatsAppFloat({
  defaultMessage = "Hello RP Gold, I'd like to know more about your wholesale catalogue.",
}) {
  const { waLink } = useSiteSettings();
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const href = waLink(defaultMessage);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.8 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="wa-float fixed z-30 bottom-5 right-5"
        >
          {/* Panel is absolutely placed above the button so opening it never moves the icon */}
          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity: 0, y: 12, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.95 }}
                transition={{ duration: 0.25 }}
                className="absolute bottom-full right-0 mb-3 w-72 max-w-[calc(100vw-2.5rem)] origin-bottom-right rounded-xl bg-white/95 backdrop-blur-xl ring-1 ring-emerald-200 shadow-2xl shadow-emerald-500/25 p-4 overflow-hidden"
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-400 via-emerald-500 to-emerald-400" />
                <div className="flex items-start gap-3">
                  <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-md">
                    <span className="absolute inset-0 rounded-full bg-emerald-500 pulse-ring" />
                    <MessageCircle className="relative h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-ink">
                      RP Gold Sales Desk
                    </div>
                    <div className="text-[11px] text-emerald-600 font-medium inline-flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 blink-dot" />
                      Online · replies in minutes
                    </div>
                  </div>
                  <button
                    onClick={() => setOpen(false)}
                    className="text-muted-ink/70 hover:text-ink"
                    aria-label="Close"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-3 text-[13px] text-muted-ink leading-relaxed">
                  Hi there! Send us a message on WhatsApp and our team will
                  reply right away.
                </p>
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 group relative flex items-center justify-center gap-2 w-full rounded-xl bg-emerald-500 hover:bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition-colors overflow-hidden"
                >
                  <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                  <MessageCircle className="relative h-4 w-4" />
                  <span className="relative">Start Chat</span>
                </a>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-2xl shadow-emerald-500/40 transition-all hover:scale-110"
            aria-label="Open WhatsApp chat"
          >
            <span className="absolute inset-0 rounded-full bg-emerald-500 pulse-ring" />
            <span className="absolute inset-0 rounded-full bg-emerald-500 pulse-ring" style={{ animationDelay: "0.8s" }} />
            <MessageCircle className="relative h-6 w-6" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
