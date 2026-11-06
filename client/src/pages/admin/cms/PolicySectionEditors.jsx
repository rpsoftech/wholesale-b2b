/**
 * CMS editors for the footer legal pages (Privacy, Terms, Refund, Shipping).
 * All four share this editor set — they only differ in their default copy.
 *
 * Section ids match POLICY_SECTION_META in content/policyContent.js:
 *   intro  — page header (eyebrow, title + accent, intro line, updated date)
 *   body   — the ordered list of policy clauses (heading + paragraphs)
 */
import { TextField, Toggle } from "./CmsFields";
import RichTextField from "./RichTextField";

/** Page header — the big title block at the top of the policy page. */
function IntroEditor({ v, set, disabled }) {
  const live = v.showOnSite !== false;
  return (
    <div className="space-y-4">
      {/* Page-level on/off — hides this policy from the footer when turned off */}
      <div className="flex items-start justify-between gap-3 rounded-xl border border-line bg-ivory/60 px-3.5 py-3">
        <div className="min-w-0">
          <div className="text-[13px] font-semibold text-ink">Show this page on the website</div>
          <p className="mt-0.5 text-[12px] leading-relaxed text-muted-ink">
            {live
              ? "On — the page is live and listed in the website footer."
              : "Off — the footer link is hidden and the page redirects to the home page. Publish to apply."}
          </p>
        </div>
        <Toggle
          label="Show this page on the website"
          checked={live}
          onChange={(x) => set({ showOnSite: x })}
          disabled={disabled}
        />
      </div>
      <TextField
        label="Eyebrow"
        value={v.eyebrow}
        onChange={(x) => set({ eyebrow: x })}
        placeholder="Legal"
        disabled={disabled}
      />
      <div className="grid grid-cols-2 gap-3">
        <TextField
          label="Title"
          value={v.title}
          onChange={(x) => set({ title: x })}
          placeholder="Privacy"
          disabled={disabled}
        />
        <TextField
          label="Highlighted word"
          value={v.accent}
          onChange={(x) => set({ accent: x })}
          placeholder="Policy"
          hint="Shown in gold"
          disabled={disabled}
        />
      </div>
      <TextField
        label="Intro line"
        value={v.desc}
        onChange={(x) => set({ desc: x })}
        placeholder="A short, plain summary of what this page covers."
        multiline
        rows={4}
        disabled={disabled}
      />
      <TextField
        label="Last updated line"
        value={v.updated}
        onChange={(x) => set({ updated: x })}
        placeholder="Last updated 6 November 2026"
        hint="Shown under the title"
        disabled={disabled}
      />
    </div>
  );
}

/**
 * The policy text — a full rich-text editor. Type or paste the policy with
 * headings, bold, bullet lists and links, and it renders exactly the same on
 * the storefront.
 */
function BodyEditor({ v, set, disabled }) {
  return (
    <RichTextField
      label="Policy text"
      hint="Headings, bold, lists & links"
      value={v.html}
      onChange={(html) => set({ html })}
      placeholder="Type or paste the full policy here. Use the toolbar for headings, bold and bullet points."
      disabled={disabled}
    />
  );
}

export const POLICY_SECTION_EDITORS = {
  intro: IntroEditor,
  body: BodyEditor,
};
