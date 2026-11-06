import CmsPageEditor from "./cms/CmsPageEditor";
import { POLICY_PAGES, POLICY_SECTION_META } from "../../content/policyContent";
import { POLICY_SECTION_EDITORS } from "./cms/PolicySectionEditors";

/**
 * Admin editor for one footer legal page. The same component serves all four
 * (Privacy, Terms, Refund, Shipping) — the route passes `pageKey`.
 */
export default function PolicyCmsPage({ pageKey }) {
  const page = POLICY_PAGES[pageKey];
  if (!page) return null;
  return (
    <CmsPageEditor
      slug={page.slug}
      pageLabel={page.pageLabel}
      livePath={page.livePath}
      defaults={page.defaults}
      meta={POLICY_SECTION_META}
      editors={POLICY_SECTION_EDITORS}
      editorClassName="lg:w-[600px] xl:w-[680px]"
    />
  );
}
