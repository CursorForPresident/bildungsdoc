import type { Metadata } from "next";
import { PageFrame } from "@/components/page-frame";
import { impressum } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Impressum",
  description: "Impressum der bildungsdoc academy Dresden.",
};

export default function ImpressumPage() {
  return (
    <PageFrame>
      <article className="section-wrap max-w-3xl py-12 md:py-16">
        <h1 className="font-display text-[clamp(2.4rem,6vw,4rem)] tracking-[-0.03em]">Impressum</h1>
        {impressum.blocks.map((block) => (
          <section key={block.title} className="mt-8">
            <h2 className="text-lg font-medium">{block.title}</h2>
            {block.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 48)} className="mt-2 leading-relaxed text-foreground/80">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
        <p className="mt-8 text-sm">
          Wortlaut angelehnt an{" "}
          <a href={impressum.sourceUrl} className="underline">
            {impressum.sourceUrl}
          </a>
        </p>
      </article>
    </PageFrame>
  );
}
