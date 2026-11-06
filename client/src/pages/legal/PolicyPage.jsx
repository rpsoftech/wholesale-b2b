import { Link, Navigate } from "react-router-dom";
import { ChevronRight, MessageSquare, Phone, Mail, EyeOff } from "lucide-react";
import HomeLayout from "../../components/home/HomeLayout";
import { useSiteSettings } from "../../context/SiteSettingsContext";
import { PageContentProvider, usePageContent } from "../../content/PageContentContext";
import { isCmsPreview } from "../../content/HomeContentContext";
import { POLICY_PAGES, POLICY_SECTION_META } from "../../content/policyContent";
import { sanitizeHtml } from "../../utils/sanitizeHtml";

// All copy comes from the CMS (/admin/<slug>-cms); the defaults in
// content/policyContent.js render until an admin publishes something.

const CONTAINER = "mx-auto w-full max-w-3xl px-5 sm:px-8";

function PolicyHeader({ navLabel }) {
  const { intro } = usePageContent();
  return (
    <section data-cms-section="intro" className="scroll-mt-24 bg-ink text-white">
      <div className={`${CONTAINER} py-14 lg:py-20`}>
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[12px] text-white/50">
          <Link to="/" className="transition-colors hover:text-gold-bright">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-white/70">{navLabel}</span>
        </nav>

        {intro.eyebrow && (
          <div className="mt-6 text-[11px] font-medium uppercase tracking-[0.28em] text-gold-bright">
            {intro.eyebrow}
          </div>
        )}
        <h1 className="mt-3 text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl">
          {intro.title} <span className="text-gold-bright">{intro.accent}</span>
        </h1>
        {intro.desc && (
          <p className="mt-5 max-w-2xl text-[14.5px] leading-relaxed text-white/70">{intro.desc}</p>
        )}
        {intro.updated && (
          <p className="mt-6 text-[12px] uppercase tracking-[0.18em] text-white/40">{intro.updated}</p>
        )}
      </div>
    </section>
  );
}

function PolicyBody() {
  const { body } = usePageContent();
  const html = sanitizeHtml(body?.html);
  return (
    <section data-cms-section="body" className="scroll-mt-24 bg-white">
      <div className={`${CONTAINER} py-14 lg:py-20`}>
        <div className="policy-prose" dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    </section>
  );
}

/** "Questions? reach the trade desk" footer — reads Site Settings, not CMS. */
function PolicyHelp() {
  const { telHref, supportEmail, phoneDisplay, waLink } = useSiteSettings();
  const email = supportEmail || "trade@rpgold.com";
  const whatsappHref = waLink("Hi RP Gold, I have a question about your policies.");
  return (
    <section className="border-t border-line bg-ivory">
      <div className={`${CONTAINER} py-12 text-center`}>
        <h3 className="text-lg font-semibold text-ink">Still have a question?</h3>
        <p className="mx-auto mt-2 max-w-md text-[14px] leading-relaxed text-muted-ink">
          Our trade desk is happy to walk you through any of this. Reach us whichever way suits you.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {whatsappHref && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-ink-soft"
            >
              <MessageSquare className="h-4 w-4" /> Chat with the desk
            </a>
          )}
          <a
            href={telHref}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-2.5 text-[13px] font-medium text-ink/80 transition-colors hover:border-gold-pale hover:text-gold"
          >
            <Phone className="h-4 w-4 text-gold" /> {phoneDisplay}
          </a>
          <a
            href={`mailto:${email}`}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-2.5 text-[13px] font-medium text-ink/80 transition-colors hover:border-gold-pale hover:text-gold"
          >
            <Mail className="h-4 w-4 text-gold" /> {email}
          </a>
        </div>
      </div>
    </section>
  );
}

/**
 * Gate the page on its "Show on website" flag. A turned-off page redirects to
 * the home page on the live site; inside the CMS preview it still renders (with
 * a notice) so an admin can keep editing it.
 */
function PolicyGate({ navLabel }) {
  const { intro } = usePageContent();
  const off = intro?.showOnSite === false;
  const preview = isCmsPreview();

  if (off && !preview) return <Navigate to="/" replace />;

  return (
    <HomeLayout>
      {off && preview && (
        <div className="flex items-center justify-center gap-2 bg-ink px-4 py-2.5 text-center text-[12.5px] font-medium text-gold-bright">
          <EyeOff className="h-3.5 w-3.5" />
          This page is turned off — it is hidden from the website footer.
        </div>
      )}
      <PolicyHeader navLabel={navLabel} />
      <PolicyBody />
      <PolicyHelp />
    </HomeLayout>
  );
}

/**
 * One storefront route serves all four footer legal pages. The route passes
 * `pageKey` ("privacy" | "terms" | "refund" | "shipping").
 */
export default function PolicyPage({ pageKey }) {
  const page = POLICY_PAGES[pageKey];
  if (!page) return null;
  return (
    <PageContentProvider slug={page.slug} defaults={page.defaults} meta={POLICY_SECTION_META}>
      <PolicyGate navLabel={page.navLabel} />
    </PageContentProvider>
  );
}
