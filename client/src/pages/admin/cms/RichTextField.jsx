import { useCallback, useEffect, useRef, useState } from "react";
import {
  Bold,
  Italic,
  Underline,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Link2,
  Quote,
  Eraser,
} from "lucide-react";
import { FieldLabel } from "./CmsFields";
import { sanitizeHtml } from "../../../utils/sanitizeHtml";

/**
 * Lightweight WYSIWYG editor — type or paste the policy and it shows with the
 * same headings, bold, bullets and links the storefront renders. Produces
 * clean HTML (pasted content is sanitized on the way in; the storefront
 * sanitizes again on render). No external editor framework.
 *
 *   <RichTextField label="Policy text" value={html} onChange={setHtml} />
 */
export default function RichTextField({ label, value, onChange, hint, placeholder, disabled }) {
  const ref = useRef(null);
  const [active, setActive] = useState({});

  // Push the incoming value into the DOM only when it differs from what the
  // editor already shows — otherwise setting innerHTML on every keystroke would
  // reset the caret to the start.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const incoming = sanitizeHtml(value);
    if (el.innerHTML !== incoming) el.innerHTML = incoming;
  }, [value]);

  const emit = useCallback(() => {
    if (ref.current) onChange(ref.current.innerHTML);
  }, [onChange]);

  const refreshActive = useCallback(() => {
    if (disabled) return;
    try {
      setActive({
        bold: document.queryCommandState("bold"),
        italic: document.queryCommandState("italic"),
        underline: document.queryCommandState("underline"),
        ul: document.queryCommandState("insertUnorderedList"),
        ol: document.queryCommandState("insertOrderedList"),
      });
    } catch {
      /* queryCommandState can throw when focus is elsewhere — ignore */
    }
  }, [disabled]);

  const exec = (command, arg) => {
    if (disabled) return;
    ref.current?.focus();
    document.execCommand(command, false, arg);
    emit();
    refreshActive();
  };

  // Toggle a block between a heading/quote and a normal paragraph.
  const toggleBlock = (tag) => {
    if (disabled) return;
    ref.current?.focus();
    const isOn = document.queryCommandValue("formatBlock")?.toLowerCase() === tag.toLowerCase();
    document.execCommand("formatBlock", false, isOn ? "P" : tag);
    emit();
  };

  const addLink = () => {
    if (disabled) return;
    const url = window.prompt("Link address", "https://");
    if (!url) return;
    exec("createLink", url);
  };

  // Clean pasted content (strip Word/Docs styling) before it enters the editor.
  const onPaste = (e) => {
    if (disabled) return;
    e.preventDefault();
    const html = e.clipboardData.getData("text/html");
    const text = e.clipboardData.getData("text/plain");
    const clean = html ? sanitizeHtml(html) : (text || "").replace(/\n/g, "<br>");
    document.execCommand("insertHTML", false, clean);
    emit();
  };

  const Btn = ({ cmd, arg, block, onClick, icon: Icon, title, on }) => (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={!!on}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()} // keep the selection in the editor
      onClick={onClick ? onClick : block ? () => toggleBlock(block) : () => exec(cmd, arg)}
      className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors disabled:opacity-40 ${
        on ? "bg-champagne text-gold" : "text-muted-ink hover:bg-champagne hover:text-gold"
      }`}
    >
      <Icon className="h-4 w-4" strokeWidth={1.8} />
    </button>
  );

  return (
    <div>
      {label && <FieldLabel hint={hint}>{label}</FieldLabel>}
      <div className="overflow-hidden rounded-xl border border-line bg-white focus-within:ring-2 focus-within:ring-gold/20">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-0.5 border-b border-line bg-ivory/70 px-1.5 py-1">
          <Btn icon={Bold} title="Bold" cmd="bold" on={active.bold} />
          <Btn icon={Italic} title="Italic" cmd="italic" on={active.italic} />
          <Btn icon={Underline} title="Underline" cmd="underline" on={active.underline} />
          <span className="mx-1 h-5 w-px bg-line" />
          <Btn icon={Heading2} title="Heading" block="H2" />
          <Btn icon={Heading3} title="Sub-heading" block="H3" />
          <span className="mx-1 h-5 w-px bg-line" />
          <Btn icon={List} title="Bullet list" cmd="insertUnorderedList" on={active.ul} />
          <Btn icon={ListOrdered} title="Numbered list" cmd="insertOrderedList" on={active.ol} />
          <Btn icon={Quote} title="Quote" block="BLOCKQUOTE" />
          <span className="mx-1 h-5 w-px bg-line" />
          <Btn icon={Link2} title="Add link" onClick={addLink} />
          <Btn icon={Eraser} title="Clear formatting" onClick={() => exec("removeFormat")} />
        </div>

        {/* Editable area */}
        <div
          ref={ref}
          contentEditable={!disabled}
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          data-placeholder={placeholder || "Type or paste the policy here…"}
          onInput={emit}
          onBlur={emit}
          onPaste={onPaste}
          onKeyUp={refreshActive}
          onMouseUp={refreshActive}
          className="policy-prose min-h-[260px] max-h-[520px] overflow-y-auto px-4 py-3.5 text-[14px] leading-relaxed text-ink/80 outline-none"
        />
      </div>
    </div>
  );
}
