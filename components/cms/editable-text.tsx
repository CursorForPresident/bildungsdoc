"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { RichText } from "@/components/cms/rich-text";
import { useCmsOptional } from "@/components/cms/content-provider";
import { useResolvedCmsStyle } from "@/components/cms/use-resolved-style";
import { richTextHtml, sanitizeRichText } from "@/lib/cms/rich-text";
import { hasSpacing, styleToCss } from "@/lib/cms/styles";

const FieldShell = dynamic(() => import("@/components/cms/field-shell").then((mod) => mod.FieldShell), { ssr: false });

type Props = {
  cmsKey: string;
  value: string;
  as?: "p" | "span" | "h1" | "h2" | "h3" | "div" | "li";
  className?: string;
  multiline?: boolean;
  label?: string;
};

const CLAMP_CLASS: Record<string, string> = {
  none: "line-clamp-none",
  "2": "line-clamp-2",
  "3": "line-clamp-3",
  "4": "line-clamp-4",
  "5": "line-clamp-5",
  "6": "line-clamp-6",
};

function clampClass(base: string | undefined, lineClamp: string | undefined) {
  const source = base ?? "";
  if (!lineClamp) return source;
  const stripped = source.replace(/\bline-clamp-(?:none|\d)\b/g, "").replace(/\bmd:line-clamp-(?:none|\d)\b/g, "").trim();
  const next = CLAMP_CLASS[lineClamp];
  return next ? `${stripped} ${next}`.trim() : stripped;
}

export function EditableText({
  cmsKey,
  value,
  as: Tag = "span",
  className,
  multiline = false,
  label,
}: Props) {
  const cms = useCmsOptional();
  const shown = cms?.text(cmsKey, value) ?? value;
  const styleValue = useResolvedCmsStyle(cmsKey);
  const style = styleToCss(styleValue);
  const title = label || cmsKey.split(".").slice(-1)[0] || "Text";
  const spaceAttr = hasSpacing(styleValue) ? { "data-cms-space": "true" } : {};
  const keepBreaks = multiline;
  const resolvedClass = `${clampClass(className, styleValue?.lineClamp)} ${keepBreaks ? "whitespace-pre-wrap" : ""}`.trim();

  const editRef = useRef<HTMLElement | null>(null);
  const html = richTextHtml(shown) || value;

  useEffect(() => {
    const node = editRef.current;
    if (!node || document.activeElement === node) return;
    if (node.innerHTML !== html) node.innerHTML = html;
  }, [html]);

  const hidden = Boolean(cms?.isFieldHidden(cmsKey));
  if (hidden && !cms?.editMode) return null;

  if (!cms?.editMode) {
    return (
      <Tag className={`${resolvedClass} ${Tag === "span" ? "" : "w-full min-w-0"}`.trim()} style={style} {...spaceAttr}>
        <RichText value={shown} />
      </Tag>
    );
  }

  const block = Tag === "p" || Tag === "h1" || Tag === "h2" || Tag === "h3" || Tag === "div" || Tag === "li";

  return (
    <FieldShell
      label={title}
      fieldKey={cmsKey}
      kind="text"
      value={shown}
      fallback={value}
      multiline={multiline || shown.length > 80}
      styleValue={cms.style(cmsKey)}
      onChange={(next) => cms.setText(cmsKey, next)}
      onStyleChange={(next) => cms.setStyle(cmsKey, next)}
      className={`${block ? "relative z-10 block w-full min-w-0" : "relative z-10 inline-block max-w-full align-top"} ${hidden ? "opacity-40" : ""}`}
    >
      <Tag
        ref={editRef as never}
        className={resolvedClass}
        style={style}
        {...spaceAttr}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-label={title}
        data-cms-editable={cmsKey}
        onBlur={(event) => {
          const next = sanitizeRichText(event.currentTarget.innerHTML || "");
          if (next !== shown) cms.setText(cmsKey, next);
        }}
        onKeyDown={(event) => {
          if (!multiline && event.key === "Enter") {
            event.preventDefault();
            (event.currentTarget as HTMLElement).blur();
          }
        }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </FieldShell>
  );
}
