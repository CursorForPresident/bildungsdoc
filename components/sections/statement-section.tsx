"use client";

import { EditableImage } from "@/components/cms/editable-image";
import { EditableText } from "@/components/cms/editable-text";
import { Fold } from "@/components/fold";
import { RevealGroup, RevealItem } from "@/components/reveal";
import { statement } from "@/lib/site-content";

export function StatementSection() {
  return (
    <section data-cms-section="statement">
      <div className="section-wrap section-space">
        <RevealGroup>
          <RevealItem index={0}>
            <EditableText
              cmsKey="home.statement.main"
              value="Ein Auslandsaufenthalt ist mehr als eine Reise. Junge Menschen entdecken ihre Stärken, gewinnen Selbstvertrauen und wachsen über sich hinaus."
              label="Statement Haupttext"
              as="p"
              multiline
              className="w-full font-display text-[clamp(1.35rem,3.4vw,2.7rem)] leading-[1.2] tracking-[-0.03em]"
            />
            <EditableText
              cmsKey="home.statement.aside"
              value={statement.aside}
              label="Statement Aside"
              as="p"
              multiline
              className="mt-3 w-full text-base leading-relaxed text-muted-foreground md:mt-5 md:text-lg"
            />
            <Fold title={<EditableText cmsKey="home.statement.familyTitle" value="Für die Familie" label="Statement Familie Titel" as="span" />}>
              <EditableText
                cmsKey="home.statement.family"
                value="Auch die Familie wächst daran. Der Zusammenhalt wird stärker. Gemeinsam finden wir das passende Programm, ganz ohne Entscheidungsdruck."
                label="Statement Familie"
                as="p"
                multiline
                className="max-w-3xl leading-relaxed text-foreground/75"
              />
            </Fold>
          </RevealItem>
        </RevealGroup>
      </div>
      <div className="relative min-h-[18svh] w-full md:min-h-[64svh]">
        <EditableImage
          cmsKey="home.statement.image"
          photo={statement.image}
          label="Statement Bild"
          sizes="100vw"
          className="absolute inset-0"
        />
      </div>
    </section>
  );
}
