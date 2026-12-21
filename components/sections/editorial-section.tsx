"use client";

import { EditableText } from "@/components/cms/editable-text";
import { RevealGroup, RevealItem } from "@/components/reveal";
import { facts, guarantees } from "@/lib/site-content";

export function EditorialSection() {
  return (
    <section>
      <RevealGroup className="grid border-y border-border md:grid-cols-2 lg:grid-cols-4">
        {facts.map((fact, index) => (
          <RevealItem
            key={fact.label}
            index={index}
            className="border-b border-border px-6 py-8 last:border-b-0 md:border-r md:px-8 lg:border-b-0 lg:py-12"
          >
            <EditableText
              cmsKey={`facts.${index}.label`}
              value={fact.label}
              label={`Fakt ${index + 1} Label`}
              as="p"
              className="text-xs uppercase tracking-[0.16em] text-muted-foreground"
            />
            <EditableText
              cmsKey={`facts.${index}.value`}
              value={fact.value}
              label={`Fakt ${index + 1} Wert`}
              as="p"
              className="mt-3 font-display text-[clamp(1.8rem,4vw,2.8rem)] leading-none tracking-[-0.03em]"
            />
          </RevealItem>
        ))}
      </RevealGroup>
      <div className="section-wrap section-space">
        <RevealGroup className="grid gap-4 md:grid-cols-2">
          {guarantees.map((item, index) => (
            <RevealItem key={item} index={index} className="h-full">
              <EditableText
                cmsKey={`guarantees.${index}`}
                value={item}
                label={`Garantie ${index + 1}`}
                as="p"
                multiline
                className="h-full rounded-3xl border border-border px-6 py-5 text-base leading-relaxed"
              />
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
