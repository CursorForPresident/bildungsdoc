"use client";

import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";
import { RevealGroup, RevealItem } from "@/components/reveal";

const facts = [
  { label: "Alter", value: "15–17 Jahre" },
  { label: "Dauer", value: "Term, Semester oder Schuljahr" },
  { label: "Ort", value: "Landesweit wählt die Gastfamilie" },
  { label: "Beratung", value: "Dresden & online, Hotline rund um die Uhr" },
];

export function UsaClassicFacts() {
  const cms = useCmsOptional();
  const visible = facts
    .map((fact, index) => ({ fact, index }))
    .filter(({ index }) => {
      if (cms?.editMode) return true;
      const labelHidden = Boolean(cms?.isFieldHidden(`classic.fact.${index}.label`));
      const valueHidden = Boolean(cms?.isFieldHidden(`classic.fact.${index}.value`));
      return !(labelHidden && valueHidden);
    });

  if (visible.length === 0) return null;

  return (
    <RevealGroup>
      <RevealItem index={0}>
        <ul className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {visible.map(({ fact, index }) => (
            <li key={fact.label} className="rounded-3xl border border-border p-4 shadow-sm">
              <EditableText
                cmsKey={`classic.fact.${index}.label`}
                value={fact.label}
                label={`USA Classic Fakt ${index + 1} Label`}
                as="p"
                className="text-xs tracking-[0.12em] text-muted-foreground"
              />
              <EditableText
                cmsKey={`classic.fact.${index}.value`}
                value={fact.value}
                label={`USA Classic Fakt ${index + 1} Wert`}
                as="p"
                className="mt-2 text-sm font-medium leading-snug"
              />
            </li>
          ))}
        </ul>
      </RevealItem>
    </RevealGroup>
  );
}
