import CmsPageEditor from "./cms/CmsPageEditor";
import { CONTACT_SECTION_META, DEFAULT_CONTACT_CONTENT } from "../../content/contactContent";
import { CONTACT_SECTION_EDITORS } from "./cms/ContactSectionEditors";

export default function ContactCmsPage() {
  return (
    <CmsPageEditor
      slug="contact"
      pageLabel="Contact page"
      livePath="/contact"
      defaults={DEFAULT_CONTACT_CONTENT}
      meta={CONTACT_SECTION_META}
      editors={CONTACT_SECTION_EDITORS}
    />
  );
}
