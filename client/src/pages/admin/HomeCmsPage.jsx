import CmsPageEditor from "./cms/CmsPageEditor";
import { DEFAULT_HOME_CONTENT, SECTION_META } from "../../content/homeContent";
import { SECTION_EDITORS } from "./cms/SectionEditors";

export default function HomeCmsPage() {
  return (
    <CmsPageEditor
      slug="home"
      pageLabel="Home page"
      livePath="/"
      defaults={DEFAULT_HOME_CONTENT}
      meta={SECTION_META}
      editors={SECTION_EDITORS}
    />
  );
}
