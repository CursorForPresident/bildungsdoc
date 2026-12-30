"use client";

import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";

export function SkipLink() {
  const cms = useCmsOptional();
  const label = cms?.text("a11y.skip", "Zum Inhalt") ?? "Zum Inhalt";
  if (cms?.editMode) {
    return (
      <div className="sr-only focus-within:not-sr-only focus-within:fixed focus-within:left-4 focus-within:top-4 focus-within:z-[80] focus-within:bg-background focus-within:px-4 focus-within:py-3">
        <EditableText cmsKey="a11y.skip" value="Zum Inhalt" label="Sprunglink" as="span" />
      </div>
    );
  }
  return (
    <a
      href="#inhalt"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:bg-background focus:px-4 focus:py-3"
    >
      {label}
    </a>
  );
}
