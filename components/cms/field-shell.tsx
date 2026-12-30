"use client";

import { Pencil, Trash2, Upload, X } from "lucide-react";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useCmsOptional } from "@/components/cms/content-provider";
import { FieldSpaceHandles } from "@/components/cms/field-space-handles";
import { GalleryMediaPicker } from "@/components/cms/gallery-media-picker";
import { ImageFrameEditor } from "@/components/cms/image-frame-editor";
import { ImageResizeHandles } from "@/components/cms/image-resize-handles";
import { SpacingSlider } from "@/components/cms/spacing-slider";
import { compressionNote, uploadImageFile } from "@/components/cms/upload-file";
import { isAllowedStoredImage } from "@/lib/cms/public-safe";
import { richTextHtml, sanitizeRichText, wrapSelection } from "@/lib/cms/rich-text";
import {
  FONT_OPTIONS,
  IMAGE_ALIGN_OPTIONS,
  LETTER_SPACING_OPTIONS,
  MAX_WIDTH_OPTIONS,
  RADIUS_TOKENS,
  SIZE_OPTIONS,
  WEIGHT_OPTIONS,
  imageFrameToCss,
  resolveStyle,
  writeBreakpointStyle,
  type CmsStyle,
} from "@/lib/cms/styles";
import { breakpointFromPreview } from "@/lib/cms/preview-mode";

type Props = {
  label: string;
  fieldKey: string;
  kind: "text" | "image";
  value: string;
  fallback: string;
  multiline?: boolean;
  styleValue?: CmsStyle;
  onChange: (next: string) => void;
  onStyleChange?: (next: CmsStyle | undefined) => void;
  children: React.ReactNode;
  className?: string;
  pencilClassName?: string;
};

function sanitizeText(value: string) {
  return sanitizeRichText(value);
}

function sanitizeUrl(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return isAllowedStoredImage(trimmed) ? trimmed : "";
}

export function FieldShell({
  label,
  fieldKey,
  kind,
  value,
  fallback,
  multiline = false,
  styleValue,
  onChange,
  onStyleChange,
  children,
  className,
  pencilClassName,
}: Props) {
  const cms = useCmsOptional();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const [editorMode, setEditorMode] = useState<"visual" | "code">("visual");
  const [styleDraft, setStyleDraft] = useState<CmsStyle>(styleValue ?? {});
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploadNote, setUploadNote] = useState("");
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const fileRef = useRef<HTMLInputElement>(null);
  const textRef = useRef<HTMLTextAreaElement | HTMLInputElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const openedImageRef = useRef(value);
  const [hovered, setHovered] = useState(false);
  const titleId = useId();

  const selected = Boolean(cms?.editMode && cms.selectedKey === fieldKey);
  const hidden = Boolean(cms?.isFieldHidden(fieldKey));
  const chromeVisible = selected || hovered;
  const resolvedFieldStyle = resolveStyle(styleValue, breakpointFromPreview(cms?.preview ?? "off"));
  const frameStyle = {
    ...(kind === "image" ? imageFrameToCss(resolvedFieldStyle) : {}),
    marginTop: resolvedFieldStyle?.marginTop,
    marginBottom: resolvedFieldStyle?.marginBottom,
  };

  useEffect(() => {
    const openDemo = (event: Event) => {
      if ((event as CustomEvent<string>).detail !== fieldKey) return;
      setDraft(value);
      setStyleDraft(resolveStyle(styleValue, breakpointFromPreview(cms?.preview ?? "off")) ?? {});
      setUploadError("");
      setUploadNote("");
      setOpen(true);
    };
    const closeDemo = () => setOpen(false);
    window.addEventListener("bd-cms-demo-open", openDemo);
    window.addEventListener("bd-cms-demo-close", closeDemo);
    return () => {
      window.removeEventListener("bd-cms-demo-open", openDemo);
      window.removeEventListener("bd-cms-demo-close", closeDemo);
    };
  }, [fieldKey, styleValue, value]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (kind === "image" && value !== openedImageRef.current) onChange(openedImageRef.current);
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [kind, onChange, open, value]);

  useEffect(() => {
    if (!open || kind !== "text" || editorMode !== "visual") return;
    const node = visualRef.current;
    if (!node || document.activeElement === node) return;
    const html = richTextHtml(draft) || draft;
    if (node.innerHTML !== html) node.innerHTML = html;
  }, [draft, editorMode, kind, open]);

  function selectField() {
    cms?.setSelectedKey(fieldKey);
  }

  function openEditor() {
    selectField();
    openedImageRef.current = value;
    setDraft(value);
    setStyleDraft(resolveStyle(styleValue, breakpointFromPreview(cms?.preview ?? "off")) ?? {});
    setUploadError("");
    setUploadNote("");
    setOpen(true);
  }

  function applyImageSrc(url: string) {
    const next = sanitizeUrl(url);
    if (!next) return false;
    setDraft(next);
    onChange(next);
    return true;
  }

  function cancelEditor() {
    if (kind === "image" && value !== openedImageRef.current) onChange(openedImageRef.current);
    setOpen(false);
  }

  function currentDraft() {
    if (kind === "text" && editorMode === "visual" && visualRef.current) {
      return sanitizeText(visualRef.current.innerHTML || "") || draft;
    }
    return draft;
  }

  function applyMarkup(before: string, after: string) {
    if (editorMode === "visual") {
      const node = visualRef.current;
      const selection = window.getSelection();
      if (!node || !selection || selection.rangeCount === 0 || selection.isCollapsed || !node.contains(selection.anchorNode)) {
        cms?.setToast("Bitte zuerst Text markieren.");
        return;
      }
      const range = selection.getRangeAt(0);
      const wrapper = document.createElement(before.startsWith("<a ") ? "a" : "strong");
      if (wrapper instanceof HTMLAnchorElement) {
        const href = before.match(/href="([^"]+)"/)?.[1] || "";
        wrapper.href = href;
        if (href.startsWith("https:")) wrapper.rel = "noopener noreferrer";
      }
      wrapper.appendChild(range.extractContents());
      range.insertNode(wrapper);
      const next = sanitizeText(node.innerHTML || "");
      node.innerHTML = richTextHtml(next);
      setDraft(next);
      return;
    }
    const field = textRef.current;
    if (!field) return;
    const start = field.selectionStart ?? 0;
    const end = field.selectionEnd ?? 0;
    if (start === end) {
      cms?.setToast("Bitte zuerst Text markieren.");
      return;
    }
    setDraft(wrapSelection(draft, start, end, before, after));
  }

  function apply() {
    const source = currentDraft();
    const next = kind === "image" ? sanitizeUrl(source) : sanitizeText(source);
    if (kind === "image" && source.trim() && !next) return;
    onChange(kind === "image" ? next || fallback : next);
    if (onStyleChange) {
      const breakpoint = breakpointFromPreview(cms?.preview ?? "off");
      const nextStyle = writeBreakpointStyle(styleValue, breakpoint, styleDraft);
      onStyleChange(Object.keys(nextStyle).length > 0 ? nextStyle : undefined);
    }
    setOpen(false);
  }

  function reset() {
    onChange(fallback);
    setDraft(fallback);
    setStyleDraft({});
    onStyleChange?.(undefined);
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setUploadError("");
    setUploadNote("");
    try {
      const uploaded = await uploadImageFile(file);
      if (!applyImageSrc(uploaded.url)) {
        setUploadError("Dieses Bild kann nicht gespeichert werden.");
        return;
      }
      setUploadNote(`${compressionNote(uploaded)} Bild ist übernommen.`);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Upload fehlgeschlagen.");
    } finally {
      setUploading(false);
    }
  }

  const focusX = Number(styleDraft.focusX ?? "50");
  const focusY = Number(styleDraft.focusY ?? "50");
  const scale = Number(styleDraft.scale ?? "1");

  return (
    <div
      ref={shellRef}
      className={`group/field relative ${className ?? ""} ${
        selected ? "z-30 rounded-[inherit] ring-2 ring-foreground/40 shadow-[0_0_0_4px_rgba(10,10,10,0.08)]" : ""
      }`}
      data-cms-key={fieldKey}
      data-cms-kind={kind}
      style={frameStyle}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={() => setHovered(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHovered(false);
      }}
      onClick={(event) => {
        if (!cms?.editMode || cms.commentMode) return;
        event.stopPropagation();
        selectField();
      }}
      onDoubleClick={(event) => {
        if (!cms?.editMode || cms.commentMode) return;
        event.preventDefault();
        event.stopPropagation();
        openEditor();
      }}
    >
      {children}
      <span
        role="button"
        tabIndex={0}
        aria-label={`${label} bearbeiten`}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          openEditor();
        }}
        onKeyDown={(event) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          event.stopPropagation();
          openEditor();
        }}
        data-tutorial="field-pencil"
        data-cms-pencil
        data-cms-selected={selected ? "true" : undefined}
        className={`absolute right-1.5 top-1.5 z-40 inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-white text-foreground shadow-md transition-opacity ${
          chromeVisible ? "opacity-100" : "pointer-events-none opacity-0"
        } ${pencilClassName ?? ""}`}
      >
        <Pencil className="h-3.5 w-3.5" strokeWidth={2} />
      </span>
      <span
        role="button"
        tabIndex={0}
        aria-label={hidden ? `${label} wiederherstellen` : `${label} löschen`}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          if (hidden) {
            cms?.restoreField(fieldKey);
            return;
          }
          if (!window.confirm("Dieses Feld löschen? Du kannst es über Rückgängig oder den Papierkorb wiederherstellen.")) return;
          cms?.hideField(fieldKey, label);
        }}
        onKeyDown={(event) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          event.stopPropagation();
          if (hidden) {
            cms?.restoreField(fieldKey);
            return;
          }
          if (!window.confirm("Dieses Feld löschen? Du kannst es über Rückgängig oder den Papierkorb wiederherstellen.")) return;
          cms?.hideField(fieldKey, label);
        }}
        data-cms-pencil
        data-cms-selected={selected ? "true" : undefined}
        className={`absolute right-12 top-1.5 z-40 inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-white text-foreground shadow-md transition-opacity ${
          chromeVisible ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <Trash2 className="h-3.5 w-3.5" strokeWidth={2} />
      </span>
      <div
        className={`pointer-events-none absolute inset-0 rounded-[inherit] outline outline-1 outline-dashed transition ${
          selected ? "outline-foreground/50" : chromeVisible ? "outline-foreground/25" : "outline-transparent"
        }`}
      />
      {kind === "image" ? (
        <ImageResizeHandles
          visible={selected}
          style={styleValue}
          onLive={(next) => {
            const node = shellRef.current;
            if (!node) return;
            node.style.width = next.width;
            node.style.height = next.height;
            node.style.maxWidth = "100%";
          }}
          onCommit={(next) => {
            const breakpoint = breakpointFromPreview(cms?.preview ?? "off");
            onStyleChange?.(writeBreakpointStyle(styleValue, breakpoint, next));
          }}
        />
      ) : null}
      <FieldSpaceHandles
        visible={selected}
        style={styleValue}
        onCommit={(next) => {
          const breakpoint = breakpointFromPreview(cms?.preview ?? "off");
          onStyleChange?.(writeBreakpointStyle(styleValue, breakpoint, next));
        }}
      />

      {mounted && open
        ? createPortal(
            <div className="fixed inset-0 z-[160] flex items-end justify-center bg-black/40 p-3 sm:items-center" role="presentation">
              <button type="button" className="absolute inset-0 cursor-default" aria-label="Schließen" onClick={cancelEditor} />
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                className="relative z-[1] max-h-[90svh] w-full max-w-xl overflow-y-auto rounded-3xl border border-border bg-background p-5 shadow-xl"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs tracking-[0.14em] text-muted-foreground">BAUSTEIN</p>
                    <h2 id={titleId} className="mt-1 font-display text-2xl font-medium tracking-[-0.03em]">
                      {label}
                    </h2>
                    <p className="mt-1 font-mono text-[11px] text-muted-foreground">{fieldKey}</p>
                  </div>
                  <button
                    type="button"
                    onClick={cancelEditor}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border"
                    aria-label="Dialog schließen"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {kind === "image" ? (
                  <div className="mt-5 grid gap-4">
                    <div
                      onDragOver={(event) => event.preventDefault()}
                      onDrop={(event) => {
                        event.preventDefault();
                        void onFile(event.dataTransfer.files?.[0]);
                      }}
                      className="rounded-3xl border border-dashed border-border p-4"
                    >
                      <input
                        ref={fileRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(event) => void onFile(event.target.files?.[0])}
                      />
                      <button
                        type="button"
                        disabled={uploading}
                        onClick={() => fileRef.current?.click()}
                        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-sm disabled:opacity-50"
                      >
                        <Upload className="h-4 w-4" />
                        {uploading ? "Wird verkleinert …" : "Bilddatei wählen"}
                      </button>
                      <p className="mt-2 text-xs text-muted-foreground">
                        JPG, PNG oder WebP hier ablegen oder auswählen. Das Bild wird auf höchstens 1600 Pixel verkleinert.
                      </p>
                      <div className="mt-3">
                        <GalleryMediaPicker
                          onPick={(item) => {
                            if (!applyImageSrc(item.url)) {
                              setUploadError("Dieses Bild kann nicht gespeichert werden.");
                              return;
                            }
                            if (item.alt) cms?.setText(`${fieldKey}.alt`, item.alt);
                          }}
                        />
                      </div>
                      {uploadNote ? <p className="mt-2 text-sm">{uploadNote}</p> : null}
                      {uploadError ? <p className="mt-2 text-sm text-red-700">{uploadError}</p> : null}
                      <label className="mt-4 grid gap-1 text-xs">
                        Alt-Text
                        <input
                          value={cms?.text(`${fieldKey}.alt`, "") ?? ""}
                          onChange={(event) => cms?.setText(`${fieldKey}.alt`, event.target.value)}
                          className="min-h-10 rounded-xl border border-border bg-secondary px-3 text-sm"
                          maxLength={180}
                        />
                      </label>
                      {draft ? <img src={draft} alt="" className="mt-3 max-h-48 w-full rounded-2xl object-cover" /> : null}
                    </div>
                    {cms?.simpleMode ? null : <SpacingSlider value={styleDraft} onChange={setStyleDraft} />}
                    {draft && !cms?.simpleMode ? <ImageFrameEditor src={draft} style={styleDraft} onChange={setStyleDraft} /> : null}

                    <div className="rounded-3xl border border-border p-4">
                      <p className="text-xs tracking-[0.14em] text-muted-foreground">AUSRICHTEN & ZUSCHNEIDEN</p>
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <label className="grid gap-1 text-xs">
                          Ausrichtung
                          <select
                            value={styleDraft.objectPosition ?? "50% 50%"}
                            onChange={(event) => {
                              const value = event.target.value;
                              const [x = "50", y = "50"] = value.replace(/%/g, "").split(/\s+/);
                              setStyleDraft((prev) => ({
                                ...prev,
                                objectPosition: value,
                                focusX: x,
                                focusY: y,
                              }));
                            }}
                            className="min-h-10 rounded-xl border border-border bg-secondary px-2 text-sm"
                          >
                            {IMAGE_ALIGN_OPTIONS.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="grid gap-1 text-xs">
                          Einpassung
                          <select
                            value={styleDraft.objectFit ?? "cover"}
                            onChange={(event) =>
                              setStyleDraft((prev) => ({
                                ...prev,
                                objectFit: event.target.value as CmsStyle["objectFit"],
                              }))
                            }
                            className="min-h-10 rounded-xl border border-border bg-secondary px-2 text-sm"
                          >
                            <option value="cover">Füllen (Zuschnitt)</option>
                            <option value="contain">Ganz zeigen</option>
                          </select>
                        </label>
                        <label className="grid gap-1 text-xs sm:col-span-2">
                          Zoom / Zuschnitt {scale.toFixed(2)}×
                          <input
                            type="range"
                            min={1}
                            max={2.5}
                            step={0.05}
                            value={scale}
                            onChange={(event) =>
                              setStyleDraft((prev) => ({ ...prev, scale: event.target.value }))
                            }
                            className="w-full"
                          />
                        </label>
                        <label className="grid gap-1 text-xs">
                          Fokus X {focusX}%
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={focusX}
                            onChange={(event) =>
                              setStyleDraft((prev) => ({ ...prev, focusX: event.target.value }))
                            }
                            className="w-full"
                          />
                        </label>
                        <label className="grid gap-1 text-xs">
                          Fokus Y {focusY}%
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={focusY}
                            onChange={(event) =>
                              setStyleDraft((prev) => ({ ...prev, focusY: event.target.value }))
                            }
                            className="w-full"
                          />
                        </label>
                        <label className="grid gap-1 text-xs sm:col-span-2">
                          Deckkraft {Number(styleDraft.opacity ?? "1").toFixed(2)}
                          <input
                            type="range"
                            min={0.2}
                            max={1}
                            step={0.05}
                            value={Number(styleDraft.opacity ?? "1")}
                            onChange={(event) =>
                              setStyleDraft((prev) => ({ ...prev, opacity: event.target.value }))
                            }
                            className="w-full"
                          />
                        </label>
                      </div>
                      {draft ? (
                        <div className="relative mt-4 aspect-video overflow-hidden rounded-2xl border border-border bg-secondary">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={draft}
                            alt=""
                            className="h-full w-full"
                            style={{
                              objectFit: styleDraft.objectFit || "cover",
                              objectPosition: styleDraft.objectPosition || `${focusX}% ${focusY}%`,
                              transform: scale > 1 ? `scale(${scale})` : undefined,
                              transformOrigin: `${focusX}% ${focusY}%`,
                            }}
                          />
                        </div>
                      ) : null}
                    </div>
                  </div>
                ) : (
                  <div className="mt-5 grid gap-4">
                    <div className="grid gap-2 text-sm">
                      <span>Text</span>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          className={`rounded-full border px-3 py-1 text-sm ${editorMode === "visual" ? "border-primary bg-primary text-white" : "border-border"}`}
                          onClick={() => {
                            setDraft(currentDraft());
                            setEditorMode("visual");
                          }}
                        >
                          Visual
                        </button>
                        <button
                          type="button"
                          className={`rounded-full border px-3 py-1 text-sm ${editorMode === "code" ? "border-primary bg-primary text-white" : "border-border"}`}
                          onClick={() => {
                            setDraft(currentDraft());
                            setEditorMode("code");
                          }}
                        >
                          Code
                        </button>
                        <button
                          type="button"
                          className="rounded-full border border-border px-3 py-1 text-sm"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => applyMarkup("<strong>", "</strong>")}
                        >
                          Fett
                        </button>
                        <button
                          type="button"
                          className="rounded-full border border-border px-3 py-1 text-sm"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => {
                            const selection = window.getSelection();
                            const saved = selection && selection.rangeCount > 0 ? selection.getRangeAt(0).cloneRange() : null;
                            const href = window.prompt("Linkziel, intern mit / oder extern mit https://", "/kontakt");
                            if (!href) return;
                            const safe = sanitizeRichText(`<a href="${href}">x</a>`);
                            const match = safe.match(/href="([^"]+)"/);
                            if (!match?.[1]) {
                              cms?.setToast("Dieses Linkziel ist nicht erlaubt.");
                              return;
                            }
                            if (saved && selection) {
                              selection.removeAllRanges();
                              selection.addRange(saved);
                            }
                            applyMarkup(`<a href="${match[1]}">`, "</a>");
                          }}
                        >
                          Link einfügen
                        </button>
                      </div>
                      {editorMode === "visual" ? (
                        <div
                          ref={visualRef}
                          className="min-h-28 cursor-text select-text rounded-2xl border border-border bg-secondary px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap outline-none focus:ring-2 focus:ring-foreground"
                          contentEditable
                          suppressContentEditableWarning
                          role="textbox"
                          aria-label="Visual"
                          aria-multiline="true"
                          tabIndex={0}
                          onInput={(event) => setDraft(event.currentTarget.innerHTML || "")}
                          onBlur={(event) => setDraft(sanitizeRichText(event.currentTarget.innerHTML || "") || draft)}
                        />
                      ) : multiline ? (
                        <textarea
                          ref={textRef as React.RefObject<HTMLTextAreaElement>}
                          autoFocus
                          rows={7}
                          value={draft}
                          onChange={(event) => setDraft(event.target.value)}
                          className="rounded-2xl border border-border bg-secondary px-3 py-2 text-sm leading-relaxed"
                        />
                      ) : (
                        <input
                          ref={textRef as React.RefObject<HTMLInputElement>}
                          autoFocus
                          value={draft}
                          onChange={(event) => setDraft(event.target.value)}
                          className="min-h-11 rounded-2xl border border-border bg-secondary px-3 text-sm"
                        />
                      )}
                    </div>
                    <label className="grid gap-1 text-xs">
                      Sichtbare Zeilen
                      <select
                        value={styleDraft.lineClamp ?? ""}
                        onChange={(event) =>
                          setStyleDraft((prev) => ({ ...prev, lineClamp: event.target.value || undefined }))
                        }
                        className="min-h-10 rounded-xl border border-border bg-secondary px-2 text-sm"
                      >
                        <option value="">Standard der Karte</option>
                        <option value="2">2 Zeilen</option>
                        <option value="3">3 Zeilen</option>
                        <option value="4">4 Zeilen</option>
                        <option value="5">5 Zeilen</option>
                        <option value="6">6 Zeilen</option>
                        <option value="none">Alle Zeilen</option>
                      </select>
                    </label>

                    {cms?.simpleMode ? null : (
                    <div className="rounded-3xl border border-border p-4">
                      <p className="text-xs tracking-[0.14em] text-muted-foreground">TYPOGRAFIE</p>
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <label className="grid gap-1 text-xs">
                          Schriftart
                          <select
                            value={styleDraft.fontFamily ?? ""}
                            onChange={(event) =>
                              setStyleDraft((prev) => ({ ...prev, fontFamily: event.target.value || undefined }))
                            }
                            className="min-h-10 rounded-xl border border-border bg-secondary px-2 text-sm"
                          >
                            {FONT_OPTIONS.map((option) => (
                              <option key={option.label} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="grid gap-1 text-xs">
                          Größe
                          <select
                            value={styleDraft.fontSize ?? ""}
                            onChange={(event) =>
                              setStyleDraft((prev) => ({ ...prev, fontSize: event.target.value || undefined }))
                            }
                            className="min-h-10 rounded-xl border border-border bg-secondary px-2 text-sm"
                          >
                            {SIZE_OPTIONS.map((option) => (
                              <option key={option.label} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="grid gap-1 text-xs">
                          Gewicht
                          <select
                            value={styleDraft.fontWeight ?? ""}
                            onChange={(event) =>
                              setStyleDraft((prev) => ({ ...prev, fontWeight: event.target.value || undefined }))
                            }
                            className="min-h-10 rounded-xl border border-border bg-secondary px-2 text-sm"
                          >
                            {WEIGHT_OPTIONS.map((option) => (
                              <option key={option.label} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="grid gap-1 text-xs">
                          Ausrichtung
                          <select
                            value={styleDraft.textAlign ?? ""}
                            onChange={(event) =>
                              setStyleDraft((prev) => ({
                                ...prev,
                                textAlign: (event.target.value || undefined) as CmsStyle["textAlign"],
                              }))
                            }
                            className="min-h-10 rounded-xl border border-border bg-secondary px-2 text-sm"
                          >
                            <option value="">Standard</option>
                            <option value="left">Links</option>
                            <option value="center">Mitte</option>
                            <option value="right">Rechts</option>
                            <option value="justify">Zeile füllen</option>
                          </select>
                        </label>
                        <label className="grid gap-1 text-xs">
                          Farbe
                          <input
                            type="color"
                            value={/^#[0-9a-fA-F]{6}$/.test(styleDraft.color ?? "") ? styleDraft.color : "#111111"}
                            onChange={(event) => setStyleDraft((prev) => ({ ...prev, color: event.target.value }))}
                            className="h-10 w-full rounded-xl border border-border bg-secondary px-2"
                          />
                        </label>
                        <label className="grid gap-1 text-xs">
                          Eckenradius
                          <select
                            value={styleDraft.borderRadius ?? ""}
                            onChange={(event) =>
                              setStyleDraft((prev) => ({ ...prev, borderRadius: event.target.value || undefined }))
                            }
                            className="min-h-10 rounded-xl border border-border bg-secondary px-2 text-sm"
                          >
                            <option value="">Standard</option>
                            {RADIUS_TOKENS.map((radius) => (
                              <option key={radius} value={radius}>
                                {radius}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="grid gap-1 text-xs">
                          Zeilenhöhe
                          <input
                            value={styleDraft.lineHeight ?? ""}
                            placeholder="z. B. 1.4"
                            onChange={(event) =>
                              setStyleDraft((prev) => ({ ...prev, lineHeight: event.target.value || undefined }))
                            }
                            className="min-h-10 rounded-xl border border-border bg-secondary px-2 text-sm"
                          />
                        </label>
                        <label className="grid gap-1 text-xs">
                          Buchstabenabstand
                          <select
                            value={styleDraft.letterSpacing ?? ""}
                            onChange={(event) =>
                              setStyleDraft((prev) => ({
                                ...prev,
                                letterSpacing: event.target.value || undefined,
                              }))
                            }
                            className="min-h-10 rounded-xl border border-border bg-secondary px-2 text-sm"
                          >
                            {LETTER_SPACING_OPTIONS.map((option) => (
                              <option key={option.label} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="grid gap-1 text-xs">
                          Schreibweise
                          <select
                            value={styleDraft.textTransform ?? ""}
                            onChange={(event) =>
                              setStyleDraft((prev) => ({
                                ...prev,
                                textTransform: (event.target.value || undefined) as CmsStyle["textTransform"],
                              }))
                            }
                            className="min-h-10 rounded-xl border border-border bg-secondary px-2 text-sm"
                          >
                            <option value="">Standard</option>
                            <option value="none">Normal</option>
                            <option value="uppercase">GROSS</option>
                            <option value="lowercase">klein</option>
                          </select>
                        </label>
                        <label className="grid gap-1 text-xs">
                          Max. Breite
                          <select
                            value={styleDraft.maxWidth ?? ""}
                            onChange={(event) =>
                              setStyleDraft((prev) => ({
                                ...prev,
                                maxWidth: event.target.value || undefined,
                              }))
                            }
                            className="min-h-10 rounded-xl border border-border bg-secondary px-2 text-sm"
                          >
                            {MAX_WIDTH_OPTIONS.map((option) => (
                              <option key={option.label} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="grid gap-1 text-xs sm:col-span-2">
                          Deckkraft {Number(styleDraft.opacity ?? "1").toFixed(2)}
                          <input
                            type="range"
                            min={0.2}
                            max={1}
                            step={0.05}
                            value={Number(styleDraft.opacity ?? "1")}
                            onChange={(event) =>
                              setStyleDraft((prev) => ({ ...prev, opacity: event.target.value }))
                            }
                            className="w-full"
                          />
                        </label>
                      </div>
                      <p
                        className="mt-4 rounded-2xl bg-secondary px-3 py-3 text-sm"
                        style={{
                          fontFamily: styleDraft.fontFamily,
                          fontSize: styleDraft.fontSize || "1rem",
                          fontWeight: styleDraft.fontWeight,
                          lineHeight: styleDraft.lineHeight,
                          letterSpacing: styleDraft.letterSpacing,
                          color: styleDraft.color,
                          textAlign: styleDraft.textAlign,
                          textTransform: styleDraft.textTransform,
                          maxWidth: styleDraft.maxWidth,
                          opacity: styleDraft.opacity,
                        }}
                      >
                        {draft || "Vorschau"}
                      </p>
                    </div>
                    )}
                    {cms?.simpleMode ? null : <SpacingSlider value={styleDraft} onChange={setStyleDraft} />}
                    {cms?.simpleMode ? null : (
                    <label className="grid gap-1 text-xs">
                      Design-Farbe
                      <select
                        value={styleDraft.color ?? ""}
                        onChange={(event) => setStyleDraft((prev) => ({ ...prev, color: event.target.value || undefined }))}
                        className="min-h-10 rounded-xl border border-border bg-secondary px-2 text-sm"
                      >
                        <option value="">Standard</option>
                        {(cms?.studio.tokens.colors ?? []).map((color) => (
                          <option key={color} value={color}>
                            {color}
                          </option>
                        ))}
                      </select>
                    </label>
                    )}
                  </div>
                )}

                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={apply}
                    className="rounded-full border border-primary bg-primary px-4 py-2 text-sm text-white"
                  >
                    Übernehmen
                  </button>
                  <button type="button" onClick={reset} className="rounded-full border border-border px-4 py-2 text-sm">
                    Zurücksetzen
                  </button>
                  <button type="button" onClick={cancelEditor} className="rounded-full border border-border px-4 py-2 text-sm">
                    Abbrechen
                  </button>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
