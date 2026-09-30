import { useHomeContent } from "../../content/HomeContentContext";
import { CmsIcon } from "./cmsIcons";

export default function HomeTrustBar() {
  const ITEMS = useHomeContent().trustBar.items || [];
  if (!ITEMS.length) return null;
  return (
    <section className="bg-ink text-white">
      <div className="mx-auto grid w-full grid-cols-2 gap-y-6 px-5 sm:px-10 lg:px-15 py-7 lg:grid-cols-4 lg:py-8">
        {ITEMS.map((it, i) => (
          <div
            key={i}
            className={`flex items-center gap-3.5 lg:justify-center ${
              i > 0 ? "lg:border-l lg:border-white/10" : ""
            }`}
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold-bright/40 text-gold-bright">
              <CmsIcon name={it.icon} className="h-[18px] w-[18px]" strokeWidth={1.6} />
            </span>
            <div className="min-w-0 leading-tight">
              <div className="text-[13.5px] font-medium">{it.title}</div>
              <div className="mt-1 text-[12px] text-white/55">{it.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
