"use client";

import { EditableText } from "@/components/cms/editable-text";
import { RevealGroup, RevealItem } from "@/components/reveal";
import { facts, guarantees } from "@/lib/site-content";

export function EditorialSection() {
  return (
    <section>
      <RevealGroup className="grid grid-cols-2 border-y border-border md:grid-cols-2 lg:grid-cols-4">
        {facts.map((fact, index) => (
          <RevealItem
            key={fact.label}
            index={index}
            className="border-b border-border px-4 py-4 last:border-b-0 md:border-r md:px-8 md:py-8 lg:border-b-0 lg:py-12"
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
              className="mt-1 font-display text-[clamp(1.35rem,4vw,2.8rem)] leading-none tracking-[-0.03em] md:mt-3"
            />
          </RevealItem>
        ))}
      </RevealGroup>
      <div className="section-wrap section-space">
        <RevealGroup className="grid gap-2 md:grid-cols-2 md:gap-4">
          {guarantees.map((item, index) => (
            <RevealItem key={item} index={index} className={`h-full ${index >= 2 ? "max-md:hidden" : ""}`}>
              <EditableText
                cmsKey={`guarantees.${index}`}
                value={item}
                label={`Garantie ${index + 1}`}
                as="p"
                multiline
                className="h-full rounded-2xl border border-border px-4 py-3 text-sm leading-relaxed md:rounded-3xl md:px-6 md:py-5 md:text-base"
              />
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
