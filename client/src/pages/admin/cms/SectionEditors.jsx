import { useEffect, useState } from "react";
import { publicCatalogueApi } from "../../../api/publicCatalogue";
import {
  CtaField,
  FieldLabel,
  IconSelect,
  ImageField,
  ListEditor,
  NumberField,
  SelectField,
  TextField,
  Toggle,
} from "./CmsFields";

/** Eyebrow + two-part serif title + description — shared by most sections. */
export function Heading({ v, set, disabled, withDesc = true }) {
  return (
    <div className="space-y-3">
      <TextField label="Eyebrow" value={v.eyebrow} onChange={(x) => set({ eyebrow: x })} disabled={disabled} />
      <div className="grid grid-cols-2 gap-2">
        <TextField label="Title" value={v.title} onChange={(x) => set({ title: x })} disabled={disabled} />
        <TextField label="Gold accent" value={v.accent} onChange={(x) => set({ accent: x })} disabled={disabled} />
      </div>
      {withDesc && (
        <TextField label="Description" multiline rows={2} value={v.desc} onChange={(x) => set({ desc: x })} disabled={disabled} />
      )}
    </div>
  );
}

export function Group({ title, children }) {
  return (
    <div className="space-y-3 border-t border-line pt-4 first:border-t-0 first:pt-0">
      {title && <div className="text-[12px] font-semibold text-ink">{title}</div>}
      {children}
    </div>
  );
}

function HeroEditor({ v, set, disabled, onFocus }) {
  return (
    <>
      <Group title="Slides">
        <ListEditor
          items={v.slides}
          onChange={(slides) => set({ slides })}
          min={1}
          max={6}
          addLabel="Add slide"
          disabled={disabled}
          itemTitle={(s) => s.tab || s.title}
          onOpenItem={(i) => onFocus?.({ slide: i })}
          newItem={{ image: "", tab: "", eyebrow: "", title: "New slide", accent: "", sub: "", ctaLabel: "", ctaLink: "/catalogue" }}
          renderItem={(s, u) => (
            <>
              <ImageField label="Background image" hint="1920×1080 or larger" value={s.image} onChange={(x) => u({ image: x })} disabled={disabled} />
              <div className="grid grid-cols-2 gap-2">
                <TextField label="Tab label" value={s.tab} onChange={(x) => u({ tab: x })} disabled={disabled} />
                <TextField label="Eyebrow" value={s.eyebrow} onChange={(x) => u({ eyebrow: x })} disabled={disabled} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <TextField label="Title" value={s.title} onChange={(x) => u({ title: x })} disabled={disabled} />
                <TextField label="Gold italic line" value={s.accent} onChange={(x) => u({ accent: x })} disabled={disabled} />
              </div>
              <TextField label="Subtext" multiline rows={2} value={s.sub} onChange={(x) => u({ sub: x })} disabled={disabled} />
              <CtaField
                label="Secondary button"
                value={{ label: s.ctaLabel, link: s.ctaLink }}
                onChange={(c) => u({ ctaLabel: c.label, ctaLink: c.link })}
                disabled={disabled}
              />
            </>
          )}
        />
      </Group>
      <Group title="Shared">
        <CtaField label="Primary button (all slides)" value={v.primaryCta} onChange={(x) => set({ primaryCta: x })} disabled={disabled} />
        <NumberField label="Seconds per slide" min={3} max={20} value={v.autoplaySeconds} onChange={(x) => set({ autoplaySeconds: x })} disabled={disabled} />
        <div className="flex items-center justify-between">
          <FieldLabel>Hallmark badge</FieldLabel>
          <Toggle
            label="Show hallmark badge"
            checked={v.badge?.show !== false}
            onChange={(show) => set({ badge: { ...v.badge, show } })}
            disabled={disabled}
          />
        </div>
        {v.badge?.show !== false && (
          <div className="grid grid-cols-2 gap-2">
            <TextField value={v.badge?.title} placeholder="Badge title" onChange={(x) => set({ badge: { ...v.badge, title: x } })} disabled={disabled} />
            <TextField value={v.badge?.sub} placeholder="Badge line" onChange={(x) => set({ badge: { ...v.badge, sub: x } })} disabled={disabled} />
          </div>
        )}
      </Group>
    </>
  );
}

const iconItemFields = (disabled) => (it, u) => (
  <>
    <IconSelect value={it.icon} onChange={(x) => u({ icon: x })} disabled={disabled} />
    <TextField label="Title" value={it.title} onChange={(x) => u({ title: x })} disabled={disabled} />
    <TextField label="Text" multiline rows={2} value={it.desc} onChange={(x) => u({ desc: x })} disabled={disabled} />
  </>
);

function TrustBarEditor({ v, set, disabled }) {
  return (
    <ListEditor
      items={v.items}
      onChange={(items) => set({ items })}
      max={4}
      addLabel="Add item"
      disabled={disabled}
      itemTitle={(it) => it.title}
      newItem={{ icon: "award", title: "", desc: "" }}
      renderItem={iconItemFields(disabled)}
    />
  );
}

function CategoriesEditor({ v, set, disabled }) {
  const [cats, setCats] = useState(null);
  useEffect(() => {
    publicCatalogueApi
      .facets()
      .then((d) => setCats(d?.categories || []))
      .catch(() => setCats([]));
  }, []);

  return (
    <>
      <Group>
        <Heading v={v} set={set} disabled={disabled} />
      </Group>
      <Group title="Tile images">
        <p className="-mt-1 text-[12px] text-muted-ink">
          Categories come from the catalogue. Set an image here to use it on the home page only.
        </p>
        {cats === null ? (
          <div className="text-[12px] text-muted-ink">Loading categories…</div>
        ) : cats.length === 0 ? (
          <div className="text-[12px] text-muted-ink">No categories found.</div>
        ) : (
          cats.map((c) => (
            <ImageField
              key={c.slug}
              label={c.name}
              hint={v.images?.[c.slug] ? "Custom" : "Default"}
              value={v.images?.[c.slug] || ""}
              onChange={(url) => {
                const images = { ...(v.images || {}) };
                if (url) images[c.slug] = url;
                else delete images[c.slug];
                set({ images });
              }}
              disabled={disabled}
            />
          ))
        )}
        {cats?.length > 0 && (
          <p className="text-[11px] text-muted-ink/70">
            Leave empty to use the category's own image (or a built-in photo).
          </p>
        )}
      </Group>
    </>
  );
}

function ArrivalsEditor({ v, set, disabled }) {
  return (
    <>
      <Group>
        <Heading v={v} set={set} disabled={disabled} />
      </Group>
      <Group title="Products">
        <div className="grid grid-cols-2 gap-2">
          <SelectField
            label="Show"
            value={v.source}
            onChange={(x) => set({ source: x })}
            disabled={disabled}
            options={[
              { value: "new", label: "New arrivals" },
              { value: "featured", label: "Featured" },
              { value: "bestseller", label: "Bestsellers" },
              { value: "all", label: "Latest (all)" },
            ]}
          />
          <NumberField label="How many" min={4} max={24} value={v.limit} onChange={(x) => set({ limit: x })} disabled={disabled} />
        </div>
        <p className="text-[11px] text-muted-ink/70">Products are pulled live from the catalogue flags set in Products.</p>
      </Group>
    </>
  );
}

function EditorialEditor({ v, set, disabled }) {
  return (
    <>
      <Group>
        <TextField label="Image badge" value={v.badge} onChange={(x) => set({ badge: x })} disabled={disabled} />
        <TextField label="Eyebrow" value={v.eyebrow} onChange={(x) => set({ eyebrow: x })} disabled={disabled} />
        <div className="grid grid-cols-2 gap-2">
          <TextField label="Title" value={v.title} onChange={(x) => set({ title: x })} disabled={disabled} />
          <TextField label="Gold accent" value={v.accent} onChange={(x) => set({ accent: x })} disabled={disabled} />
        </div>
        <TextField label="Body" multiline rows={3} value={v.body} onChange={(x) => set({ body: x })} disabled={disabled} />
      </Group>
      <Group title="Images">
        <ImageField label="Main image" hint="4:5 portrait" value={v.image} onChange={(x) => set({ image: x })} disabled={disabled} />
        <ImageField label="Inset image" hint="Square, optional" value={v.insetImage} onChange={(x) => set({ insetImage: x })} disabled={disabled} />
      </Group>
      <Group title="Highlights">
        <ListEditor
          items={v.items}
          onChange={(items) => set({ items })}
          max={6}
          addLabel="Add highlight"
          disabled={disabled}
          itemTitle={(it) => it.name}
          newItem={{ name: "", note: "" }}
          renderItem={(it, u) => (
            <div className="grid grid-cols-2 gap-2">
              <TextField label="Name" value={it.name} onChange={(x) => u({ name: x })} disabled={disabled} />
              <TextField label="Note" value={it.note} onChange={(x) => u({ note: x })} disabled={disabled} />
            </div>
          )}
        />
      </Group>
      <Group title="Buttons">
        <CtaField label="Primary button" value={v.primaryCta} onChange={(x) => set({ primaryCta: x })} disabled={disabled} />
        <CtaField label="Text link" value={v.secondaryCta} onChange={(x) => set({ secondaryCta: x })} disabled={disabled} />
      </Group>
    </>
  );
}

function WhyUsEditor({ v, set, disabled }) {
  return (
    <>
      <Group>
        <Heading v={v} set={set} disabled={disabled} />
      </Group>
      <Group title="Numbers">
        <ListEditor
          items={v.facts}
          onChange={(facts) => set({ facts })}
          max={4}
          addLabel="Add number"
          disabled={disabled}
          itemTitle={(f) => [f.value, f.label].filter(Boolean).join(" · ")}
          newItem={{ value: "", label: "" }}
          renderItem={(f, u) => (
            <div className="grid grid-cols-2 gap-2">
              <TextField label="Value" value={f.value} onChange={(x) => u({ value: x })} disabled={disabled} />
              <TextField label="Label" value={f.label} onChange={(x) => u({ label: x })} disabled={disabled} />
            </div>
          )}
        />
      </Group>
      <Group title="Value cards">
        <ListEditor
          items={v.values}
          onChange={(values) => set({ values })}
          max={6}
          addLabel="Add card"
          disabled={disabled}
          itemTitle={(it) => it.title}
          newItem={{ icon: "award", title: "", desc: "" }}
          renderItem={iconItemFields(disabled)}
        />
      </Group>
    </>
  );
}

function ProcessEditor({ v, set, disabled }) {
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
          max={4}
          addLabel="Add step"
          disabled={disabled}
          itemTitle={(it) => it.title}
          newItem={{ icon: "layout-grid", title: "", desc: "" }}
          renderItem={iconItemFields(disabled)}
        />
      </Group>
      <Group title="Button">
        <CtaField label="Button" value={v.cta} onChange={(x) => set({ cta: x })} disabled={disabled} />
        <TextField label="Small note" value={v.note} onChange={(x) => set({ note: x })} disabled={disabled} />
      </Group>
    </>
  );
}

function TestimonialsEditor({ v, set, disabled }) {
  return (
    <>
      <Group>
        <Heading v={v} set={set} disabled={disabled} withDesc={false} />
        <div className="grid grid-cols-[90px_1fr] gap-2">
          <TextField label="Rating" value={v.rating} onChange={(x) => set({ rating: x })} disabled={disabled} />
          <TextField label="Rating note" value={v.ratingNote} onChange={(x) => set({ ratingNote: x })} disabled={disabled} />
        </div>
      </Group>
      <Group title="Reviews">
        <ListEditor
          items={v.reviews}
          onChange={(reviews) => set({ reviews })}
          max={12}
          addLabel="Add review"
          disabled={disabled}
          itemTitle={(r) => r.name}
          newItem={{ quote: "", name: "", business: "", city: "" }}
          renderItem={(r, u) => (
            <>
              <TextField label="Quote" multiline rows={3} value={r.quote} onChange={(x) => u({ quote: x })} disabled={disabled} />
              <TextField label="Name" value={r.name} onChange={(x) => u({ name: x })} disabled={disabled} />
              <div className="grid grid-cols-2 gap-2">
                <TextField label="Business" value={r.business} onChange={(x) => u({ business: x })} disabled={disabled} />
                <TextField label="City" value={r.city} onChange={(x) => u({ city: x })} disabled={disabled} />
              </div>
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
      <Group title="Help card">
        <TextField label="Title" value={v.helpTitle} onChange={(x) => set({ helpTitle: x })} disabled={disabled} />
        <TextField label="Text" multiline rows={2} value={v.helpText} onChange={(x) => set({ helpText: x })} disabled={disabled} />
        <TextField label="WhatsApp pre-filled message" value={v.whatsappMessage} onChange={(x) => set({ whatsappMessage: x })} disabled={disabled} />
      </Group>
    </>
  );
}

function CtaEditor({ v, set, disabled }) {
  return (
    <>
      <Group>
        <TextField label="Eyebrow" value={v.eyebrow} onChange={(x) => set({ eyebrow: x })} disabled={disabled} />
        <div className="grid grid-cols-2 gap-2">
          <TextField label="Title" value={v.title} onChange={(x) => set({ title: x })} disabled={disabled} />
          <TextField label="Gold accent" value={v.accent} onChange={(x) => set({ accent: x })} disabled={disabled} />
        </div>
        <TextField label="Body" multiline rows={2} value={v.body} onChange={(x) => set({ body: x })} disabled={disabled} />
      </Group>
      <Group title="Buttons">
        <CtaField label="Primary button" value={v.primaryCta} onChange={(x) => set({ primaryCta: x })} disabled={disabled} />
        <TextField label="WhatsApp button text" value={v.secondaryLabel} onChange={(x) => set({ secondaryLabel: x })} disabled={disabled} />
        <TextField label="WhatsApp pre-filled message" value={v.whatsappMessage} onChange={(x) => set({ whatsappMessage: x })} disabled={disabled} />
      </Group>
    </>
  );
}

export const SECTION_EDITORS = {
  hero: HeroEditor,
  trustBar: TrustBarEditor,
  categories: CategoriesEditor,
  arrivals: ArrivalsEditor,
  editorial: EditorialEditor,
  whyUs: WhyUsEditor,
  process: ProcessEditor,
  testimonials: TestimonialsEditor,
  faq: FaqEditor,
  cta: CtaEditor,
};
