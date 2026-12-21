"use client";

import { FieldShell } from "@/components/cms/field-shell";
import { useCmsOptional } from "@/components/cms/content-provider";
import { styleToCss } from "@/lib/cms/styles";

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
  const style = styleToCss(cms?.style(cmsKey));
  const title = label || cmsKey.split(".").slice(-1)[0] || "Text";

  if (!cms?.editMode) {
    return (
      <Tag className={className} style={style}>
        {shown}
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
      className={block ? "relative z-10 block w-full" : "relative z-10 inline-block max-w-full align-top"}
    >
      <Tag className={className} style={style}>
        {shown}
      </Tag>
    </FieldShell>
  );
}
