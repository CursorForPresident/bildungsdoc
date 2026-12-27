"use client";

import dynamic from "next/dynamic";
import { useCmsOptional } from "@/components/cms/content-provider";
import { useResolvedCmsStyle } from "@/components/cms/use-resolved-style";
import { hasSpacing, styleToCss } from "@/lib/cms/styles";
import { collapseSoftBreaks } from "@/lib/cms/public-safe";

const FieldShell = dynamic(() => import("@/components/cms/field-shell").then((mod) => mod.FieldShell), { ssr: false });

type Props = {
  cmsKey: string;
  value: string;
  as?: "p" | "span" | "h1" | "h2" | "h3" | "div" | "li";
  className?: string;
  multiline?: boolean;
  label?: string;
};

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

  const hidden = Boolean(cms?.isFieldHidden(cmsKey));
  if (hidden && !cms?.editMode) return null;

  if (!cms?.editMode) {
    return (
      <Tag className={className} style={style} {...spaceAttr}>
        {collapseSoftBreaks(shown)}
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
      className={`${block ? "relative z-10 block w-full" : "relative z-10 inline-block max-w-full align-top"} ${hidden ? "opacity-40" : ""}`}
    >
      <Tag
        className={className}
        style={style}
        {...spaceAttr}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-label={title}
        onBlur={(event) => {
          const next = (event.currentTarget.textContent || "").replace(/<[^>]*>/g, "").trim();
          if (next !== shown) cms.setText(cmsKey, next || value);
        }}
        onKeyDown={(event) => {
          if (!multiline && event.key === "Enter") {
            event.preventDefault();
            (event.currentTarget as HTMLElement).blur();
          }
        }}
      >
        {shown}
      </Tag>
    </FieldShell>
  );
}
