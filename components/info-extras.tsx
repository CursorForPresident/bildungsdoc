"use client";

import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";

export function InfoExtras({ prefix, slots = 2 }: { prefix: string; slots?: number }) {
  const cms = useCmsOptional();
  const indexes = Array.from({ length: Math.max(0, slots) }, (_, index) => index);
  return (
    <div className="mt-10 grid gap-4 md:grid-cols-2">
      {indexes.map((index) => {
        const key = `${prefix}.extra.${index}`;
        const shown = cms?.text(key, "") ?? "";
        if (!cms?.editMode && !shown.trim()) return null;
        return (
          <EditableText
            key={key}
            cmsKey={key}
            value=""
            label={`Freies Textfeld ${index + 1}`}
            as="p"
            multiline
            className="min-h-16 rounded-3xl border border-border p-5 text-sm leading-relaxed"
          />
        );
      })}
    </div>
  );
}
