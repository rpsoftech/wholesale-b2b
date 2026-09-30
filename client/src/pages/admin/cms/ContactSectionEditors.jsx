import { CtaField, IconSelect, ImageField, ListEditor, SelectField, TextField, Toggle } from "./CmsFields";
import { Group, Heading } from "./SectionEditors";
import { CHANNEL_TYPES } from "../../../content/contactContent";

/**
 * Section editors for the Contact page CMS (/admin/contact-cms). Shapes and
 * defaults live in content/contactContent.js. Phone, WhatsApp number, support
 * email and opening hours are not edited here — they come from Site Settings
 * and utils/deskHours.js.
 */

const SettingsNote = ({ children }) => <p className="text-[11.5px] leading-relaxed text-muted-ink">{children}</p>;

function HeroEditor({ v, set, disabled }) {
  return (
    <>
      <Group>
        <ImageField label="Background image" hint="1920×1080 or larger" value={v.image} onChange={(x) => set({ image: x })} disabled={disabled} />
      </Group>
      <Group title="Heading">
        <TextField label="Eyebrow" value={v.eyebrow} onChange={(x) => set({ eyebrow: x })} disabled={disabled} />
        <TextField label="First line" value={v.titleLine1} onChange={(x) => set({ titleLine1: x })} disabled={disabled} />
        <div className="grid grid-cols-2 gap-2">
          <TextField label="Second line" value={v.title} onChange={(x) => set({ title: x })} disabled={disabled} />
          <TextField label="Gold accent" value={v.accent} onChange={(x) => set({ accent: x })} disabled={disabled} />
        </div>
        <TextField label="Description" multiline rows={3} value={v.desc} onChange={(x) => set({ desc: x })} disabled={disabled} />
      </Group>
      <Group title="Buttons">
        <TextField label="WhatsApp button text" hint="Empty hides it" value={v.whatsappLabel} onChange={(x) => set({ whatsappLabel: x })} disabled={disabled} />
        <TextField label="WhatsApp pre-filled message" multiline rows={2} value={v.whatsappMessage} onChange={(x) => set({ whatsappMessage: x })} disabled={disabled} />
        <CtaField label="Second button" value={v.secondaryCta} onChange={(x) => set({ secondaryCta: x })} disabled={disabled} />
      </Group>
      <Group title="Contact card">
        <div className="grid grid-cols-2 gap-2">
          <TextField label="Card eyebrow" value={v.cardEyebrow} onChange={(x) => set({ cardEyebrow: x })} disabled={disabled} />
          <TextField label="Card title" value={v.cardTitle} onChange={(x) => set({ cardTitle: x })} disabled={disabled} />
        </div>
        <SettingsNote>
          Phone and email in the card come from Site Settings; the address from the “Visit the showroom” section.
        </SettingsNote>
      </Group>
    </>
  );
}

function ChannelsEditor({ v, set, disabled }) {
  return (
    <>
      <Group>
        <Heading v={v} set={set} disabled={disabled} />
      </Group>
      <Group title="Cards">
        <ListEditor
          items={v.items}
          onChange={(items) => set({ items })}
          min={1}
          max={6}
          addLabel="Add channel"
          disabled={disabled}
          itemTitle={(c) => c.title}
          newItem={{ type: "link", icon: "message", title: "", desc: "", badge: "", actionLabel: "", link: "" }}
          renderItem={(c, u) => (
            <>
              <SelectField label="Opens" value={c.type} onChange={(x) => u({ type: x })} options={CHANNEL_TYPES} disabled={disabled} />
              {c.type === "link" && (
                <TextField label="Link" value={c.link} onChange={(x) => u({ link: x })} placeholder="https://…" disabled={disabled} />
              )}
              <IconSelect value={c.icon} onChange={(x) => u({ icon: x })} disabled={disabled} />
              <div className="grid grid-cols-2 gap-2">
                <TextField label="Title" value={c.title} onChange={(x) => u({ title: x })} disabled={disabled} />
                <TextField label="Badge" hint="Optional" value={c.badge} onChange={(x) => u({ badge: x })} disabled={disabled} />
              </div>
              <TextField label="Text" multiline rows={2} value={c.desc} onChange={(x) => u({ desc: x })} disabled={disabled} />
              <TextField
                label="Bottom line text"
                hint="Empty = number / email"
                value={c.actionLabel}
                onChange={(x) => u({ actionLabel: x })}
                disabled={disabled}
              />
            </>
          )}
        />
      </Group>
    </>
  );
}

function EnquiryEditor({ v, set, disabled }) {
  return (
    <>
      <Group>
        <Heading v={v} set={set} disabled={disabled} />
      </Group>
      <Group title="Form">
        <TextField label="Submit button" value={v.submitLabel} onChange={(x) => set({ submitLabel: x })} disabled={disabled} />
        <TextField label="Note under the form" multiline rows={2} value={v.note} onChange={(x) => set({ note: x })} disabled={disabled} />
        <TextField
          label="First line of the WhatsApp message"
          multiline
          rows={2}
          value={v.greeting}
          onChange={(x) => set({ greeting: x })}
          disabled={disabled}
        />
        <SettingsNote>The form opens WhatsApp (site number) with the retailer's details filled in below this line.</SettingsNote>
      </Group>
      <Group title="“What happens next” panel">
        <ImageField label="Photo" value={v.image} onChange={(x) => set({ image: x })} disabled={disabled} />
        <TextField label="Eyebrow" value={v.stepsEyebrow} onChange={(x) => set({ stepsEyebrow: x })} disabled={disabled} />
        <div className="grid grid-cols-2 gap-2">
          <TextField label="Title" value={v.stepsTitle} onChange={(x) => set({ stepsTitle: x })} disabled={disabled} />
          <TextField label="Gold accent" value={v.stepsAccent} onChange={(x) => set({ stepsAccent: x })} disabled={disabled} />
        </div>
        <ListEditor
          items={v.steps}
          onChange={(steps) => set({ steps })}
          max={5}
          addLabel="Add step"
          disabled={disabled}
          itemTitle={(s) => s.title}
          newItem={{ title: "", sub: "" }}
          renderItem={(s, u) => (
            <>
              <TextField label="Step" value={s.title} onChange={(x) => u({ title: x })} disabled={disabled} />
              <TextField label="Small line" value={s.sub} onChange={(x) => u({ sub: x })} disabled={disabled} />
            </>
          )}
        />
      </Group>
    </>
  );
}

function VisitEditor({ v, set, disabled }) {
  return (
    <>
      <Group>
        <Heading v={v} set={set} disabled={disabled} />
      </Group>
      <Group title="Address">
        <TextField label="Place name" value={v.placeName} onChange={(x) => set({ placeName: x })} disabled={disabled} />
        <TextField label="Address line 1" value={v.addressLine1} onChange={(x) => set({ addressLine1: x })} disabled={disabled} />
        <TextField label="Address line 2" value={v.addressLine2} onChange={(x) => set({ addressLine2: x })} disabled={disabled} />
        <TextField
          label="Google Maps search"
          hint="Used for directions + the map"
          value={v.mapQuery}
          onChange={(x) => set({ mapQuery: x })}
          disabled={disabled}
        />
        <div className="flex items-center justify-between rounded-lg border border-line bg-white px-3 py-2.5">
          <span className="text-[13px] text-ink/80">Show the map</span>
          <Toggle checked={v.showMap !== false} onChange={(x) => set({ showMap: x })} label="Show the map" disabled={disabled} />
        </div>
        <SettingsNote>Opening hours are shared with the About page and set in code (utils/deskHours.js).</SettingsNote>
      </Group>
      <Group title="Good to know">
        <ListEditor
          items={v.perks}
          onChange={(perks) => set({ perks })}
          max={6}
          addLabel="Add line"
          disabled={disabled}
          itemTitle={(p) => p.label}
          newItem={{ icon: "sparkles", label: "" }}
          renderItem={(p, u) => (
            <>
              <IconSelect value={p.icon} onChange={(x) => u({ icon: x })} disabled={disabled} />
              <TextField label="Text" value={p.label} onChange={(x) => u({ label: x })} disabled={disabled} />
            </>
          )}
        />
      </Group>
    </>
  );
}

function FaqEditor({ v, set, disabled }) {
  return (
    <>
      <Group>
        <Heading v={v} set={set} disabled={disabled} />
      </Group>
      <Group title="Questions">
        <ListEditor
          items={v.items}
          onChange={(items) => set({ items })}
          max={20}
          addLabel="Add question"
          disabled={disabled}
          itemTitle={(q) => q.q}
          newItem={{ q: "", a: "" }}
          renderItem={(q, u) => (
            <>
              <TextField label="Question" value={q.q} onChange={(x) => u({ q: x })} disabled={disabled} />
              <TextField label="Answer" multiline rows={3} value={q.a} onChange={(x) => u({ a: x })} disabled={disabled} />
            </>
          )}
        />
      </Group>
      <Group title="Help box">
        <TextField label="Title" hint="Empty hides the box" value={v.helpTitle} onChange={(x) => set({ helpTitle: x })} disabled={disabled} />
        <TextField label="Text" multiline rows={2} value={v.helpText} onChange={(x) => set({ helpText: x })} disabled={disabled} />
        <TextField label="WhatsApp button" value={v.helpButton} onChange={(x) => set({ helpButton: x })} disabled={disabled} />
      </Group>
    </>
  );
}

function CtaEditor({ v, set, disabled }) {
  return (
    <>
      <Group>
        <Heading v={v} set={set} disabled={disabled} />
      </Group>
      <Group title="Buttons">
        <CtaField label="Primary button" value={v.primaryCta} onChange={(x) => set({ primaryCta: x })} disabled={disabled} />
        <CtaField label="Secondary button" value={v.secondaryCta} onChange={(x) => set({ secondaryCta: x })} disabled={disabled} />
      </Group>
    </>
  );
}

export const CONTACT_SECTION_EDITORS = {
  hero: HeroEditor,
  channels: ChannelsEditor,
  enquiry: EnquiryEditor,
  visit: VisitEditor,
  faq: FaqEditor,
  cta: CtaEditor,
};
