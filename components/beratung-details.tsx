"use client";

import { EditableCta } from "@/components/cms/editable-cta";
import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";
import { brand } from "@/lib/site-content";

export function BeratungDetails() {
  const cms = useCmsOptional();
  const phone = cms?.text("beratung.phone", brand.phoneDisplay) ?? brand.phoneDisplay;
  const email = cms?.text("beratung.email", brand.email) ?? brand.email;

  return (
    <div className="mt-6 flex flex-col items-start gap-2 text-base leading-relaxed">
      {brand.address.lines.map((line, index) => (
        <EditableText key={line} cmsKey={`beratung.address.${index}`} value={line} label={`Beratung Adresse ${index + 1}`} as="p" />
      ))}
      <EditableCta cmsKey="beratung.phone" href={brand.phoneHref} label={phone} className="inline-flex min-h-11 items-center underline" />
      <EditableCta cmsKey="beratung.email" href={`mailto:${email}`} label={email} className="inline-flex min-h-11 items-center underline" />
      {brand.hours.map((slot, index) => (
        <p key={slot.label}>
          <EditableText cmsKey={`beratung.hours.${index}.label`} value={slot.label} label={`Beratung Zeit ${index + 1} Label`} as="span" />
          {": "}
          <EditableText cmsKey={`beratung.hours.${index}.value`} value={slot.value} label={`Beratung Zeit ${index + 1} Wert`} as="span" />
        </p>
      ))}
      <EditableText
        cmsKey="beratung.callback"
        value="Sollten Sie innerhalb von zwei Werktagen keinen Rückruf erhalten, melden Sie sich bitte kurz telefonisch."
        label="Beratung Rückruf"
        as="p"
        multiline
        className="text-sm text-muted-foreground"
      />
    </div>
  );
}
