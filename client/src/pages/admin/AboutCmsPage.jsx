import CmsPageEditor from "./cms/CmsPageEditor";
import { ABOUT_SECTION_META, DEFAULT_ABOUT_CONTENT } from "../../content/aboutContent";
import { ABOUT_SECTION_EDITORS } from "./cms/AboutSectionEditors";

export default function AboutCmsPage() {
  return (
    <CmsPageEditor
      slug="about"
      pageLabel="About page"
      livePath="/about"
      defaults={DEFAULT_ABOUT_CONTENT}
      meta={ABOUT_SECTION_META}
      editors={ABOUT_SECTION_EDITORS}
    />
  );
}
