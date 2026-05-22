import { motion } from "framer-motion";
import { Instagram } from "lucide-react";
import SectionHead from "./SectionHead";

const POSTS = [
  "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=500&q=76&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=500&q=76&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=500&q=76&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=500&q=76&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1535632787350-4e68ef0ac584?w=500&q=76&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=500&q=76&auto=format&fit=crop",
];

const HANDLE = "rpgold.wholesale";

export default function HomeInstagram() {
  return (
    <section className="bg-[#faf8f2] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8">
        <SectionHead
          eyebrow="On Instagram"
          title="Follow the"
          accent="RP Gold craft"
          desc="New arrivals, behind-the-bench moments and trade updates — posted every week."
        />

        {/* Post grid */}
        <div className="mt-11 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {POSTS.map((src, i) => (
            <motion.a
              key={src}
              href={`https://instagram.com/${HANDLE}`}
              target="_blank"
              rel="noreferrer"
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4, delay: (i % 6) * 0.06 }}
              className="group relative aspect-square overflow-hidden rounded-xl ring-1 ring-slate-200"
            >
              <img
                src={src}
                alt="RP Gold jewellery"
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-slate-950/0 transition-colors duration-300 group-hover:bg-slate-950/45">
                <Instagram className="h-6 w-6 text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              </div>
            </motion.a>
          ))}
        </div>

        {/* Follow CTA */}
        <div className="mt-9 flex justify-center">
          <a
            href={`https://instagram.com/${HANDLE}`}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex items-center gap-2.5 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 px-7 py-3.5 text-sm font-semibold text-slate-900 shadow-lg shadow-amber-500/25 transition-all hover:shadow-amber-500/45"
          >
            <Instagram className="h-4 w-4" />
            @{HANDLE}
          </a>
        </div>
      </div>
    </section>
  );
}
