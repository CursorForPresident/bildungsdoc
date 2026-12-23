"use client";

import { Pencil, Trash2, Upload, X } from "lucide-react";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useCmsOptional } from "@/components/cms/content-provider";
import { ImageFrameEditor } from "@/components/cms/image-frame-editor";
import { SpacingSlider } from "@/components/cms/spacing-slider";
import { compressionNote, uploadImageFile } from "@/components/cms/upload-file";
import { isAllowedStoredImage } from "@/lib/cms/public-safe";
import {
  FONT_OPTIONS,
  IMAGE_ALIGN_OPTIONS,
  LETTER_SPACING_OPTIONS,
  MAX_WIDTH_OPTIONS,
  SIZE_OPTIONS,
  WEIGHT_OPTIONS,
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
  return value.replace(/<[^>]*>/g, "").replace(/\u0000/g, "");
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
  const titleId = useId();

  const selected = Boolean(cms?.editMode && cms.selectedKey === fieldKey);
  const hidden = Boolean(cms?.isFieldHidden(fieldKey));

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
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  function selectField() {
    cms?.setSelectedKey(fieldKey);
  }

  function openEditor() {
    selectField();
    setDraft(value);
    setStyleDraft(resolveStyle(styleValue, breakpointFromPreview(cms?.preview ?? "off")) ?? {});
    setUploadError("");
    setUploadNote("");
    setOpen(true);
  }

  function apply() {
    const next = kind === "image" ? sanitizeUrl(draft) : sanitizeText(draft);
    if (kind === "image" && draft.trim() && !next) return;
    onChange(next || fallback);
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
      setDraft(uploaded.url);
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
      className={`group/field relative ${className ?? ""} ${
        selected ? "z-30 rounded-[inherit] ring-2 ring-sky-400/80 shadow-[0_0_0_6px_rgba(56,189,248,0.28)]" : ""
      }`}
      data-cms-key={fieldKey}
      onClick={(event) => {
        if (!cms?.editMode) return;
        event.stopPropagation();
        selectField();
      }}
      onDoubleClick={(event) => {
        if (!cms?.editMode) return;
        event.preventDefault();
        event.stopPropagation();
        openEditor();
      }}
    >
      {children}
      <button
        type="button"
        aria-label={`${label} bearbeiten`}
        onClick={(event) => {
          event.stopPropagation();
          openEditor();
        }}
        data-tutorial="field-pencil"
        className={`absolute right-1.5 top-1.5 z-40 inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-white text-foreground opacity-100 shadow-md ${pencilClassName ?? ""}`}
      >
        <Pencil className="h-3.5 w-3.5" strokeWidth={2} />
      </button>
      <button
        type="button"
        aria-label={hidden ? `${label} wiederherstellen` : `${label} löschen`}
        onClick={(event) => {
          event.stopPropagation();
          if (hidden) {
            cms?.restoreField(fieldKey);
            return;
          }
          if (!window.confirm("Dieses Feld löschen? Du kannst es über Rückgängig oder den Papierkorb wiederherstellen.")) return;
          cms?.hideField(fieldKey, label);
        }}
        className="absolute right-12 top-1.5 z-40 inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-white text-foreground opacity-100 shadow-md"
      >
        <Trash2 className="h-3.5 w-3.5" strokeWidth={2} />
      </button>
      <div
        className={`pointer-events-none absolute inset-0 rounded-[inherit] outline outline-1 outline-dashed transition ${
          selected ? "outline-sky-400/80" : "outline-primary/40"
        }`}
      />

      {mounted && open
        ? createPortal(
            <div className="fixed inset-0 z-[160] flex items-end justify-center bg-black/40 p-3 sm:items-center" role="presentation">
              <button type="button" className="absolute inset-0 cursor-default" aria-label="Schließen" onClick={() => setOpen(false)} />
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
                    onClick={() => setOpen(false)}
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
                    <label className="grid gap-2 text-sm">
                      Text
                      {multiline ? (
                        <textarea
                          autoFocus
                          rows={7}
                          value={draft}
                          onChange={(event) => setDraft(event.target.value)}
                          className="rounded-2xl border border-border bg-secondary px-3 py-2 text-sm leading-relaxed"
                        />
                      ) : (
                        <input
                          autoFocus
                          value={draft}
                          onChange={(event) => setDraft(event.target.value)}
                          className="min-h-11 rounded-2xl border border-border bg-secondary px-3 text-sm"
                        />
                      )}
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
                  <button type="button" onClick={() => setOpen(false)} className="rounded-full border border-border px-4 py-2 text-sm">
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
