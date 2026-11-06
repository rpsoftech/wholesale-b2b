import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  Monitor,
  RefreshCw,
  RotateCcw,
  Rocket,
  Save,
  Smartphone,
  Tablet,
  Undo2,
} from "lucide-react";
import { toast } from "sonner";
import { pageContentApi } from "../../../api/pageContent";
import { useAuth } from "../../../context/AuthContext";
import { mergeContent, normalizeSections } from "../../../content/homeContent";
import { CMS_MSG } from "../../../content/HomeContentContext";
import { IconBtn, Toggle } from "./CmsFields";

const DEVICES = {
  desktop: { width: 1440, icon: Monitor, label: "Desktop" },
  tablet: { width: 820, icon: Tablet, label: "Tablet" },
  mobile: { width: 390, icon: Smartphone, label: "Mobile" },
};

const clone = (v) => JSON.parse(JSON.stringify(v));

// API error → toast text. 413 comes from the server's body-size limit.
const errMsg = (err, fallback) =>
  err?.response?.status === 413
    ? "Page content is too large — remove some items and try again"
    : err?.response?.data?.message || fallback;

function build(defaults, meta, raw) {
  const merged = mergeContent(clone(defaults), raw);
  return { ...merged, sections: normalizeSections(merged.sections, meta) };
}

function timeAgo(iso) {
  if (!iso) return null;
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} hr ago`;
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

// ─── Live preview ─────────────────────────────────────────────────────────────
function PreviewFrame({ content, device, focusSection, reloadKey, previewPath, pageLabel }) {
  const iframeRef = useRef(null);
  const boxRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [box, setBox] = useState({ w: 0, h: 0 });

  // The iframe announces itself once the home page has mounted.
  useEffect(() => {
    const onMsg = (e) => {
      if (e.origin !== window.location.origin) return;
      if (e.source !== iframeRef.current?.contentWindow) return;
      if (e.data?.type === CMS_MSG.READY) setReady(true);
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, []);

  useEffect(() => setReady(false), [reloadKey]);

  const post = useCallback((msg) => {
    iframeRef.current?.contentWindow?.postMessage(msg, window.location.origin);
  }, []);

  // Push content (debounced) whenever it changes or the frame (re)connects.
  useEffect(() => {
    if (!ready) return;
    const id = setTimeout(() => post({ type: CMS_MSG.CONTENT, content }), 150);
    return () => clearTimeout(id);
  }, [content, ready, post]);

  useEffect(() => {
    if (ready && focusSection) post({ type: CMS_MSG.SCROLL, section: focusSection.id, slide: focusSection.slide });
  }, [focusSection, ready, post]);

  // Fit the device width into the pane.
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setBox({ w: width, h: height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const deviceW = DEVICES[device].width;
  const scale = box.w ? Math.min(1, (box.w - 2) / deviceW) : 1;
  const frameH = box.h ? box.h / scale : 800;

  return (
    // Absolutely positioned so it always gets a real height — a percentage height
    // collapses to 0 inside the min-height-only card on small screens.
    <div ref={boxRef} className="absolute inset-3 overflow-hidden">
      <div
        className="absolute left-1/2 top-0 origin-top overflow-hidden rounded-lg border border-line bg-white shadow-[0_20px_50px_-30px_rgba(27,22,17,0.45)]"
        style={{ width: deviceW, height: frameH, transform: `translateX(-50%) scale(${scale})` }}
      >
        <iframe
          key={reloadKey}
          ref={iframeRef}
          title={`${pageLabel} preview`}
          src={`${previewPath}${previewPath.includes("?") ? "&" : "?"}cmsPreview=1`}
          className="h-full w-full border-0"
        />
      </div>
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center bg-ivory/70 backdrop-blur-[1px]">
          <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[12.5px] text-muted-ink shadow-sm ring-1 ring-line">
            <Loader2 className="h-4 w-4 animate-spin text-gold" /> Loading preview…
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Editor ───────────────────────────────────────────────────────────────────
/**
 * Draft → preview → publish editor for one CMS-managed storefront page.
 *
 *   slug        PageContent slug (must be in the server's EDITABLE_PAGES)
 *   pageLabel   "Home page" / "About page"
 *   livePath    storefront URL, also used for the preview iframe
 *   defaults    built-in content (rendered until something is published)
 *   meta        { sectionId: { label } } in default order
 *   editors     { sectionId: Editor } — Editor({ v, set, disabled, onFocus })
 */
export default function CmsPageEditor({ slug, pageLabel, livePath, defaults, meta, editors, editorClassName = "lg:w-[420px]" }) {
  const { hasPermission } = useAuth();
  const canEdit = hasPermission("CONTENT_UPDATE");

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [content, setContent] = useState(() => build(defaults, meta, null));
  const [savedJson, setSavedJson] = useState(null); // last saved draft
  const [pageMeta, setPageMeta] = useState({});
  const [openId, setOpenId] = useState(() => Object.keys(meta)[0] || null);
  const [focusSection, setFocusSection] = useState(null);
  const [device, setDevice] = useState("desktop");
  const [busy, setBusy] = useState(null); // "save" | "publish" | "discard"
  const [reloadKey, setReloadKey] = useState(0);
  const [mobileView, setMobileView] = useState("edit"); // < lg: edit | preview

  const applyServer = useCallback((d) => {
    const next = build(defaults, meta, d?.draft ?? d?.published ?? null);
    setContent(next);
    setSavedJson(JSON.stringify(next));
    setPageMeta(d || {});
  }, [defaults, meta]);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      applyServer(await pageContentApi.getAdmin(slug));
    } catch (err) {
      setLoadError(errMsg(err, "Could not load page content"));
    } finally {
      setLoading(false);
    }
  }, [applyServer, slug]);

  useEffect(() => {
    load();
  }, [load]);

  const dirty = savedJson !== null && JSON.stringify(content) !== savedJson;

  // Warn before leaving with unsaved edits.
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const setSection = (id, patch) =>
    setContent((c) => ({ ...c, [id]: { ...c[id], ...patch } }));

  const setSections = (sections) => setContent((c) => ({ ...c, sections }));

  const moveSection = (i, dir) => {
    const list = [...content.sections];
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    setSections(list);
  };

  const toggleSection = (i, enabled) =>
    setSections(content.sections.map((s, j) => (j === i ? { ...s, enabled } : s)));

  const resetSection = (id) => {
    if (!window.confirm(`Reset "${meta[id].label}" to the default content?`)) return;
    setContent((c) => ({ ...c, [id]: clone(defaults[id]) }));
  };

  const openSection = (id) => {
    setOpenId((cur) => (cur === id ? null : id));
    // New object each click so re-clicking a section scrolls the preview again.
    setFocusSection({ id });
  };

  const saveDraft = useCallback(async () => {
    if (!canEdit || busy) return;
    setBusy("save");
    try {
      applyServer(await pageContentApi.saveDraft(slug, content));
      toast.success("Draft saved");
    } catch (err) {
      toast.error(errMsg(err, "Could not save draft"));
    } finally {
      setBusy(null);
    }
  }, [applyServer, busy, canEdit, content, slug]);

  const publish = async () => {
    if (!canEdit || busy) return;
    if (!window.confirm(`Publish these changes to the live ${pageLabel.toLowerCase()}?`)) return;
    setBusy("publish");
    try {
      applyServer(await pageContentApi.publish(slug, content));
      toast.success(`Published — the live ${pageLabel.toLowerCase()} is updated`);
    } catch (err) {
      toast.error(errMsg(err, "Could not publish"));
    } finally {
      setBusy(null);
    }
  };

  const discard = async () => {
    if (!canEdit || busy) return;
    if (!window.confirm("Discard all draft changes and go back to the published version?")) return;
    setBusy("discard");
    try {
      applyServer(await pageContentApi.discard(slug));
      toast.success("Draft discarded");
    } catch (err) {
      toast.error(errMsg(err, "Could not discard"));
    } finally {
      setBusy(null);
    }
  };

  // ⌘S / Ctrl+S saves the draft.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveDraft();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [saveDraft]);

  const status = useMemo(() => {
    if (dirty) return { label: "Unsaved changes", cls: "border-gold-bright text-gold bg-champagne" };
    if (pageMeta.hasUnpublishedChanges) return { label: "Draft · not published", cls: "border-gold-pale text-gold bg-white" };
    if (pageMeta.publishedAt) return { label: "Live", cls: "border-emerald-300 text-emerald-700 bg-emerald-50" };
    return { label: "Using default content", cls: "border-line text-muted-ink bg-white" };
  }, [dirty, pageMeta]);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center gap-2 text-sm text-muted-ink">
        <Loader2 className="h-4 w-4 animate-spin text-gold" /> Loading {pageLabel.toLowerCase()} content…
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="admin-card mx-auto mt-10 max-w-md rounded-xl p-6 text-center">
        <div className="text-sm font-semibold text-ink">{loadError}</div>
        <button onClick={load} className="admin-cta mt-4 rounded-xl px-4 py-2.5 text-sm font-medium">
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 lg:h-[calc(100vh-9rem)]">
      {/* Header */}
      <div className="admin-card flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-[15px] font-semibold text-ink">{pageLabel}</h2>
            <span className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${status.cls}`}>
              {status.label}
            </span>
          </div>
          <div className="mt-0.5 text-[12px] text-muted-ink">
            {pageMeta.publishedAt
              ? `Last published ${timeAgo(pageMeta.publishedAt)}${pageMeta.updatedBy ? ` · edited by ${pageMeta.updatedBy}` : ""}`
              : "Nothing published yet — the site shows the built-in content."}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={livePath}
            target="_blank"
            rel="noreferrer"
            className="admin-glass hidden items-center gap-1.5 rounded-xl px-3 py-2 text-[12.5px] font-medium text-ink/80 hover:bg-ivory sm:inline-flex"
          >
            <ExternalLink className="h-3.5 w-3.5" /> View live
          </a>
          {canEdit && (
            <>
              {(pageMeta.hasUnpublishedChanges || dirty) && pageMeta.publishedAt && (
                <button
                  type="button"
                  onClick={discard}
                  disabled={!!busy}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-[12.5px] font-medium text-muted-ink hover:text-red-600 disabled:opacity-50"
                >
                  {busy === "discard" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Undo2 className="h-3.5 w-3.5" />}
                  Discard
                </button>
              )}
              <button
                type="button"
                onClick={saveDraft}
                disabled={!!busy || !dirty}
                title="Save draft (⌘S)"
                className="admin-glass inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[12.5px] font-medium text-ink/80 hover:bg-ivory disabled:opacity-50"
              >
                {busy === "save" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                Save draft
              </button>
              <button
                type="button"
                onClick={publish}
                disabled={!!busy || (!dirty && !pageMeta.hasUnpublishedChanges && !!pageMeta.publishedAt)}
                className="admin-cta inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[12.5px] font-medium"
              >
                {busy === "publish" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Rocket className="h-3.5 w-3.5" />}
                Publish
              </button>
            </>
          )}
        </div>
      </div>

      {/* Mobile switch */}
      <div className="admin-glass flex rounded-xl p-1 lg:hidden">
        {["edit", "preview"].map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setMobileView(v)}
            className={`flex-1 rounded-lg py-2 text-[13px] font-medium capitalize ${
              mobileView === v ? "admin-active text-ink" : "text-muted-ink"
            }`}
          >
            {v}
          </button>
        ))}
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-4 lg:flex-row">
        {/* Editor */}
        <div
          className={`min-h-0 ${editorClassName} lg:shrink-0 lg:overflow-y-auto lg:pr-1 no-scrollbar ${
            mobileView === "edit" ? "" : "hidden lg:block"
          }`}
        >
          {!canEdit && (
            <div className="mb-3 rounded-xl border border-gold-pale bg-champagne px-4 py-3 text-[12.5px] text-ink/80">
              You can view this page, but editing needs the <b>Edit & publish page content</b> permission.
            </div>
          )}
          <div className="space-y-2.5">
            {content.sections.map((s, i) => {
              const Editor = editors[s.id];
              const open = openId === s.id;
              const on = s.enabled !== false;
              return (
                <div key={s.id} className={`admin-card overflow-hidden rounded-xl ${on ? "" : "opacity-70"}`}>
                  <div className="flex items-center gap-2 py-1.5 pl-2 pr-2">
                    <div className="flex flex-col">
                      <IconBtn label="Move section up" onClick={() => moveSection(i, -1)} disabled={!canEdit || i === 0}>
                        <ArrowUp className="h-3.5 w-3.5" />
                      </IconBtn>
                      <IconBtn
                        label="Move section down"
                        onClick={() => moveSection(i, 1)}
                        disabled={!canEdit || i === content.sections.length - 1}
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </IconBtn>
                    </div>
                    <button
                      type="button"
                      onClick={() => openSection(s.id)}
                      className="flex min-w-0 flex-1 items-center gap-2.5 py-2 text-left"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-champagne text-[11px] font-semibold text-gold">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[13.5px] font-semibold text-ink">
                          {meta[s.id]?.label || s.id}
                        </span>
                        <span className="flex items-center gap-1 text-[11px] text-muted-ink/80">
                          {on ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                          {on ? "Visible" : "Hidden"}
                        </span>
                      </span>
                      <ChevronDown
                        className={`ml-auto h-4 w-4 shrink-0 text-muted-ink/60 transition-transform ${open ? "rotate-180" : ""}`}
                      />
                    </button>
                    <Toggle
                      label={`Show ${meta[s.id]?.label || s.id}`}
                      checked={on}
                      onChange={(v) => toggleSection(i, v)}
                      disabled={!canEdit}
                    />
                  </div>
                  {open && Editor && (
                    <div className="space-y-4 border-t border-line px-4 pb-4 pt-4">
                      <Editor
                        v={content[s.id]}
                        set={(patch) => setSection(s.id, patch)}
                        disabled={!canEdit}
                        onFocus={(extra) => setFocusSection({ id: s.id, ...extra })}
                      />
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => resetSection(s.id)}
                          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted-ink hover:text-gold"
                        >
                          <RotateCcw className="h-3.5 w-3.5" /> Reset section to default
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Preview */}
        <div
          className={`admin-card flex min-h-[70vh] flex-1 flex-col overflow-hidden rounded-xl lg:min-h-0 ${
            mobileView === "preview" ? "" : "hidden lg:flex"
          }`}
        >
          <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-2">
            <div className="flex items-center gap-1">
              {Object.entries(DEVICES).map(([key, d]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setDevice(key)}
                  title={`${d.label} · ${d.width}px`}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] font-medium transition-colors ${
                    device === key ? "admin-active text-ink" : "text-muted-ink hover:text-ink"
                  }`}
                >
                  <d.icon className="h-3.5 w-3.5" />
                  <span className="hidden xl:inline">{d.label}</span>
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 text-[11.5px] text-muted-ink">
              <span className="hidden items-center gap-1.5 sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Live preview · draft
              </span>
              <IconBtn label="Reload preview" onClick={() => setReloadKey((k) => k + 1)}>
                <RefreshCw className="h-3.5 w-3.5" />
              </IconBtn>
            </div>
          </div>
          <div className="relative min-h-0 flex-1 bg-ivory">
            <PreviewFrame
              content={content}
              device={device}
              focusSection={focusSection}
              reloadKey={reloadKey}
              previewPath={livePath}
              pageLabel={pageLabel}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
