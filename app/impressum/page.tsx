import type { Metadata } from "next";
import { EditableText } from "@/components/cms/editable-text";
import { PageFrame } from "@/components/page-frame";
import { resolvePageMetadata } from "@/lib/page-meta";
import { impressum } from "@/lib/site-content";

export async function generateMetadata(): Promise<Metadata> {
  return resolvePageMetadata("/impressum", "Impressum", "Impressum der bildungsdoc academy Dresden.");
}

export default function ImpressumPage() {
  return (
    <PageFrame>
      <article className="section-wrap max-w-3xl py-12 md:py-16">
        <EditableText cmsKey="impressum.title" value="Impressum" label="Impressum Titel" as="h1" className="font-display text-[clamp(2.4rem,6vw,4rem)] tracking-[-0.03em]" />
        {impressum.blocks.map((block, blockIndex) => (
          <section key={block.title} className="mt-8">
            <EditableText cmsKey={`impressum.${blockIndex}.title`} value={block.title} label={`Impressum Abschnitt ${blockIndex + 1}`} as="h2" className="text-lg font-medium" />
            {block.paragraphs.map((paragraph, index) => (
              <EditableText
                key={`${blockIndex}-${index}`}
                cmsKey={`impressum.${blockIndex}.p.${index}`}
                value={paragraph}
                label={`Impressum ${blockIndex + 1} Absatz ${index + 1}`}
                as="p"
                multiline
                className="mt-2 leading-relaxed text-foreground/80"
              />
            ))}
          </section>
        ))}
        <EditableText
          cmsKey="impressum.note"
          value="Rechtliche Angaben für bildungsdoc® academy Dresden. Die aktuelle Seite ist /impressum."
          label="Impressum Hinweis"
          as="p"
          multiline
          className="mt-8 text-sm text-muted-foreground"
        />
      </article>
    </PageFrame>
  );
}
