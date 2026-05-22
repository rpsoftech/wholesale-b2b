import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import SectionHead from "./SectionHead";
import { previewImageFor } from "../catalogue/_data";

const COLLECTIONS = [
  {
    title: "Bridal Heritage",
    blurb: "Heavy Polki & Temple sets",
    image: previewImageFor("necklaces"),
    to: "/collections",
  },
  {
    title: "The Antique Vault",
    blurb: "Old-world finish, modern wear",
    image: previewImageFor("bangles"),
    to: "/collections",
  },
  {
    title: "Diamond Atelier",
    blurb: "18K casting, brilliant cut",
    image: previewImageFor("rings"),
    to: "/collections",
  },
];

export default function HomeCollections() {
  return (
    <section className="bg-[#faf8f2] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8">
        <SectionHead
          eyebrow="Curated"
          title="Signature"
          accent="collections"
          desc="Hand-picked editorials, refreshed each season for our retail partners."
        />

        <div className="mt-11 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {COLLECTIONS.map((c, i) => (
            <motion.div
              key={c.title}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              <Link
                to={c.to}
                className="group relative block overflow-hidden rounded-2xl ring-1 ring-slate-200"
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-slate-100">
                  {c.image && (
                    <img
                      src={c.image}
                      alt={c.title}
                      loading="lazy" decoding="async"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-slate-950/35" />
                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <div className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-amber-300">
                      {c.blurb}
                    </div>
                    <h3 className="mt-1.5 marcellus text-2xl text-white">
                      {c.title}
                    </h3>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-semibold text-white">
                      Explore collection
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
