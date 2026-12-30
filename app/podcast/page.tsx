import type { Metadata } from "next";
import { EditableCta } from "@/components/cms/editable-cta";
import { EditableText } from "@/components/cms/editable-text";
import { InfoExtras } from "@/components/info-extras";
import { PageFrame } from "@/components/page-frame";
import { editorialByHref } from "@/lib/editorial-pages";

export async function generateMetadata(): Promise<Metadata> {
  const { resolvePageMetadata } = await import("@/lib/page-meta");
  return resolvePageMetadata("/podcast", "Podcast", "Folgen zu Auslandsjahr, High School, Sprachreisen und Lebenswegen.");
}

const series = [
  "/podcast-auslandsjahr-nach-der-schule",
  "/podcast-high-school-year",
  "/podcast-sprachreisen",
  "/podcast-lebenswege-mit-auslandsjahren",
] as const;

export default function PodcastPage() {
  const page = editorialByHref("/podcast");
  return (
    <PageFrame>
      <div className="section-wrap py-12 md:py-16">
        <EditableText cmsKey="podcast.kicker" value={page?.kicker ?? "Hören"} label="Podcast Kicker" as="p" className="text-xs uppercase tracking-[0.18em] text-muted-foreground" />
        <EditableText
          cmsKey="podcast.title"
          value={page?.title ?? "Podcast"}
          label="Podcast Titel"
          as="h1"
          className="mt-4 w-full font-display text-[clamp(2.4rem,6vw,4.4rem)] leading-[1.02] tracking-[-0.03em]"
        />
        <EditableText
          cmsKey="podcast.lead"
          value={page?.lead ?? ""}
          label="Podcast Lead"
          as="p"
          multiline
          className="mt-5 max-w-2xl text-base leading-relaxed sm:text-lg"
        />
        {page?.paragraphs.map((paragraph, index) => (
          <EditableText
            key={paragraph.slice(0, 24)}
            cmsKey={`podcast.p.${index}`}
            value={paragraph}
            label={`Podcast Absatz ${index + 1}`}
            as="p"
            multiline
            className="mt-4 max-w-2xl text-base leading-relaxed"
          />
        ))}
        <p className="mt-6">
          <EditableCta cmsKey="podcast.listen" href={page?.listenHref ?? "https://bildungsdoc.podigee.io/"} label="Folgen anhören" external className="inline-flex min-h-11 items-center rounded-full border border-primary bg-primary px-5 text-sm text-white" />
        </p>

        <section className="mt-14" aria-label="Episodenreihen">
          <EditableText cmsKey="podcast.seriesTitle" value="Episoden" label="Podcast Episoden Titel" as="h2" className="font-display text-3xl font-medium tracking-[-0.03em]" />
          <ul className="mt-6 divide-y divide-border border-y border-border">
            {series.map((href, index) => {
              const item = editorialByHref(href);
              if (!item) return null;
              return (
                <li key={href} className="py-6">
                  <EditableText cmsKey={`podcast.series.${index}.kicker`} value={item.kicker} label={`Podcast Reihe ${index + 1} Kicker`} as="p" className="text-xs tracking-[0.14em] text-muted-foreground" />
                  <h3 className="mt-2 font-display text-2xl font-medium tracking-[-0.03em]">
                    <EditableCta cmsKey={`podcast.series.${index}.title`} href={href} label={item.title} className="underline-offset-4 hover:underline" />
                  </h3>
                  <EditableText cmsKey={`podcast.series.${index}.lead`} value={item.lead} label={`Podcast Reihe ${index + 1} Text`} as="p" multiline className="mt-3 max-w-2xl text-sm leading-relaxed sm:text-base" />
                  <p className="mt-3">
                    <EditableCta cmsKey={`podcast.series.${index}.open`} href={href} label="Reihe öffnen" className="inline-flex min-h-11 items-center text-sm underline" />
                  </p>
                </li>
              );
            })}
          </ul>
        </section>
        <InfoExtras prefix="podcast" />
      </div>
    </PageFrame>
  );
}
