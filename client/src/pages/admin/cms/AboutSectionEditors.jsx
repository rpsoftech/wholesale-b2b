import { CtaField, IconSelect, ImageField, ListEditor, NumberField, TextField } from "./CmsFields";
import { Group, Heading } from "./SectionEditors";

/**
 * Section editors for the About page CMS (/admin/about-cms). Each receives
 * { v: section content, set(patch), disabled } — see content/aboutContent.js
 * for the shape and defaults.
 */

const iconItem = (disabled, fields) => (it, u) => (
  <>
    <IconSelect value={it.icon} onChange={(x) => u({ icon: x })} disabled={disabled} />
    {fields(it, u)}
  </>
);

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
        <TextField label="Description" multiline rows={4} value={v.desc} onChange={(x) => set({ desc: x })} disabled={disabled} />
      </Group>
      <Group title="Buttons">
        <CtaField label="Primary button" value={v.primaryCta} onChange={(x) => set({ primaryCta: x })} disabled={disabled} />
        <CtaField label="Secondary button" value={v.secondaryCta} onChange={(x) => set({ secondaryCta: x })} disabled={disabled} />
      </Group>
      <Group title="Fact bar">
        <ListEditor
          items={v.facts}
          onChange={(facts) => set({ facts })}
          max={4}
          addLabel="Add fact"
          disabled={disabled}
          itemTitle={(f) => [f.value, f.label].filter(Boolean).join(" · ")}
          newItem={{ icon: "award", value: "", label: "" }}
          renderItem={iconItem(disabled, (f, u) => (
            <div className="grid grid-cols-2 gap-2">
              <TextField label="Value" value={f.value} onChange={(x) => u({ value: x })} disabled={disabled} />
              <TextField label="Label" value={f.label} onChange={(x) => u({ label: x })} disabled={disabled} />
            </div>
          ))}
        />
      </Group>
    </>
  );
}

function StoryEditor({ v, set, disabled }) {
  const seal = v.seal || {};
  return (
    <>
      <Group title="Statement">
        <TextField label="Eyebrow" value={v.eyebrow} onChange={(x) => set({ eyebrow: x })} disabled={disabled} />
        <TextField label="Opening words" value={v.title} onChange={(x) => set({ title: x })} disabled={disabled} />
        <TextField label="Gold accent" value={v.accent} onChange={(x) => set({ accent: x })} disabled={disabled} />
        <TextField label="Rest of the statement" multiline rows={3} value={v.rest} onChange={(x) => set({ rest: x })} disabled={disabled} />
      </Group>
      <Group title="Photos">
        <ImageField label="Main photo" hint="4:5 portrait" value={v.image} onChange={(x) => set({ image: x })} disabled={disabled} />
        <ImageField label="Inset photo" hint="Square, optional" value={v.insetImage} onChange={(x) => set({ insetImage: x })} disabled={disabled} />
      </Group>
      <Group title="Round seal">
        <div className="grid grid-cols-3 gap-2">
          <TextField label="Top" value={seal.top} onChange={(x) => set({ seal: { ...seal, top: x } })} disabled={disabled} />
          <TextField label="Big text" value={seal.value} onChange={(x) => set({ seal: { ...seal, value: x } })} disabled={disabled} />
          <TextField label="Bottom" value={seal.bottom} onChange={(x) => set({ seal: { ...seal, bottom: x } })} disabled={disabled} />
        </div>
      </Group>
      <Group title="Signatures">
        <ListEditor
          items={v.items}
          onChange={(items) => set({ items })}
          max={5}
          addLabel="Add point"
          disabled={disabled}
          itemTitle={(it) => it.title}
          newItem={{ icon: "badge-check", title: "", body: "" }}
          renderItem={iconItem(disabled, (it, u) => (
            <>
              <TextField label="Title" value={it.title} onChange={(x) => u({ title: x })} disabled={disabled} />
              <TextField label="Text" multiline rows={2} value={it.body} onChange={(x) => u({ body: x })} disabled={disabled} />
            </>
          ))}
        />
      </Group>
    </>
  );
}

function PillarsEditor({ v, set, disabled }) {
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
          addLabel="Add card"
          disabled={disabled}
          itemTitle={(it) => it.title}
          newItem={{ icon: "gem", title: "", sub: "", body: "", features: [], image: "" }}
          renderItem={iconItem(disabled, (it, u) => (
            <>
              <ImageField label="Photo" hint="4:3" value={it.image} onChange={(x) => u({ image: x })} disabled={disabled} />
              <div className="grid grid-cols-2 gap-2">
                <TextField label="Title" value={it.title} onChange={(x) => u({ title: x })} disabled={disabled} />
                <TextField label="Small line" value={it.sub} onChange={(x) => u({ sub: x })} disabled={disabled} />
              </div>
              <TextField label="Text" multiline rows={3} value={it.body} onChange={(x) => u({ body: x })} disabled={disabled} />
              <TextField
                label="Checklist"
                hint="One per line"
                multiline
                rows={3}
                value={(it.features || []).join("\n")}
                onChange={(x) => u({ features: x.split("\n").map((l) => l.trim()).filter(Boolean) })}
                disabled={disabled}
              />
            </>
          ))}
        />
      </Group>
    </>
  );
}

function ProvenanceEditor({ v, set, disabled }) {
  return (
    <>
      <Group>
        <Heading v={v} set={set} disabled={disabled} />
      </Group>
      <Group title="Steps">
        <ListEditor
          items={v.steps}
          onChange={(steps) => set({ steps })}
          min={1}
          max={9}
          addLabel="Add step"
          disabled={disabled}
          itemTitle={(s) => [s.label, s.title].filter(Boolean).join(" · ")}
          newItem={{ icon: "badge-check", label: "", title: "", body: "" }}
          renderItem={iconItem(disabled, (s, u) => (
            <>
              <div className="grid grid-cols-2 gap-2">
                <TextField label="Step label" value={s.label} onChange={(x) => u({ label: x })} disabled={disabled} />
                <TextField label="Title" value={s.title} onChange={(x) => u({ title: x })} disabled={disabled} />
              </div>
              <TextField label="Text" multiline rows={3} value={s.body} onChange={(x) => u({ body: x })} disabled={disabled} />
            </>
          ))}
        />
      </Group>
    </>
  );
}

function NumbersEditor({ v, set, disabled }) {
  return (
    <>
      <Group>
        <Heading v={v} set={set} disabled={disabled} />
      </Group>
      <Group title="Figures">
        <ListEditor
          items={v.stats}
          onChange={(stats) => set({ stats })}
          min={1}
          max={8}
          addLabel="Add figure"
          disabled={disabled}
          itemTitle={(s) => `${s.prefix || ""}${s.value ?? ""}${s.suffix || ""} ${s.label || ""}`.trim()}
          newItem={{ icon: "award", value: 0, prefix: "", suffix: "", label: "", sub: "" }}
          renderItem={iconItem(disabled, (s, u) => (
            <>
              <div className="grid grid-cols-3 gap-2">
                <TextField label="Before" value={s.prefix} onChange={(x) => u({ prefix: x })} disabled={disabled} />
                <NumberField label="Number" value={s.value} onChange={(x) => u({ value: x })} disabled={disabled} />
                <TextField label="After" value={s.suffix} onChange={(x) => u({ suffix: x })} disabled={disabled} />
              </div>
              <TextField label="Label" value={s.label} onChange={(x) => u({ label: x })} disabled={disabled} />
              <TextField label="Small note" value={s.sub} onChange={(x) => u({ sub: x })} disabled={disabled} />
            </>
          ))}
        />
      </Group>
    </>
  );
}

function PromiseEditor({ v, set, disabled }) {
  const card = v.card || {};
  return (
    <>
      <Group>
        <Heading v={v} set={set} disabled={disabled} />
      </Group>
      <Group title="Photo">
        <ImageField label="Photo" hint="4:5 portrait" value={v.image} onChange={(x) => set({ image: x })} disabled={disabled} />
        <div className="grid grid-cols-2 gap-2">
          <TextField label="Card eyebrow" value={card.eyebrow} onChange={(x) => set({ card: { ...card, eyebrow: x } })} disabled={disabled} />
          <TextField label="Card text" value={card.text} onChange={(x) => set({ card: { ...card, text: x } })} disabled={disabled} />
        </div>
      </Group>
      <Group title="Promises">
        <ListEditor
          items={v.items}
          onChange={(items) => set({ items })}
          max={8}
          addLabel="Add promise"
          disabled={disabled}
          itemTitle={(it) => it.title}
          newItem={{ icon: "badge-check", title: "", body: "" }}
          renderItem={iconItem(disabled, (it, u) => (
            <>
              <TextField label="Title" value={it.title} onChange={(x) => u({ title: x })} disabled={disabled} />
              <TextField label="Text" multiline rows={2} value={it.body} onChange={(x) => u({ body: x })} disabled={disabled} />
            </>
          ))}
        />
      </Group>
      <Group title="Buttons">
        <CtaField label="Primary button" value={v.primaryCta} onChange={(x) => set({ primaryCta: x })} disabled={disabled} />
        <CtaField label="Secondary button" value={v.secondaryCta} onChange={(x) => set({ secondaryCta: x })} disabled={disabled} />
      </Group>
    </>
  );
}

function HallmarksEditor({ v, set, disabled }) {
  return (
    <>
      <Group>
        <Heading v={v} set={set} disabled={disabled} withDesc={false} />
      </Group>
      <Group title="Badges">
        <ListEditor
          items={v.items}
          onChange={(items) => set({ items })}
          max={8}
          addLabel="Add badge"
          disabled={disabled}
          itemTitle={(it) => it.label}
          newItem={{ icon: "badge-check", label: "", sub: "" }}
          renderItem={iconItem(disabled, (it, u) => (
            <div className="grid grid-cols-2 gap-2">
              <TextField label="Label" value={it.label} onChange={(x) => u({ label: x })} disabled={disabled} />
              <TextField label="Small note" value={it.sub} onChange={(x) => u({ sub: x })} disabled={disabled} />
            </div>
          ))}
        />
      </Group>
    </>
  );
}

function ShowroomEditor({ v, set, disabled }) {
  return (
    <>
      <Group>
        <TextField label="Eyebrow" value={v.eyebrow} onChange={(x) => set({ eyebrow: x })} disabled={disabled} />
        <div className="grid grid-cols-2 gap-2">
          <TextField label="Title" value={v.title} onChange={(x) => set({ title: x })} disabled={disabled} />
          <TextField label="Gold accent" value={v.accent} onChange={(x) => set({ accent: x })} disabled={disabled} />
        </div>
        <TextField label="Description" multiline rows={3} value={v.desc} onChange={(x) => set({ desc: x })} disabled={disabled} />
        <ImageField label="Photo" value={v.image} onChange={(x) => set({ image: x })} disabled={disabled} />
      </Group>
      <Group title="Contact">
        <TextField label="Address line 1" value={v.addressLine1} onChange={(x) => set({ addressLine1: x })} disabled={disabled} />
        <TextField label="Address line 2" value={v.addressLine2} onChange={(x) => set({ addressLine2: x })} disabled={disabled} />
        <TextField label="Email" value={v.email} onChange={(x) => set({ email: x })} disabled={disabled} />
        <p className="text-[11.5px] text-muted-ink">
          Phone number and WhatsApp come from Site Settings; opening hours are shared with the Contact page.
        </p>
        <TextField label="Tea note" multiline rows={2} value={v.teaNote} onChange={(x) => set({ teaNote: x })} disabled={disabled} />
      </Group>
      <Group title="Buttons">
        <CtaField label="Primary button" value={v.primaryCta} onChange={(x) => set({ primaryCta: x })} disabled={disabled} />
        <TextField label="WhatsApp button text" hint="Empty hides it" value={v.whatsappLabel} onChange={(x) => set({ whatsappLabel: x })} disabled={disabled} />
      </Group>
    </>
  );
}

export const ABOUT_SECTION_EDITORS = {
  hero: HeroEditor,
  story: StoryEditor,
  pillars: PillarsEditor,
  provenance: ProvenanceEditor,
  numbers: NumbersEditor,
  promise: PromiseEditor,
  hallmarks: HallmarksEditor,
  showroom: ShowroomEditor,
};
