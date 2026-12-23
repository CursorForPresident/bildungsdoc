import type { Metadata } from "next";
import Link from "next/link";
import { EditableText } from "@/components/cms/editable-text";
import { PageFrame } from "@/components/page-frame";
import { editorialByHref } from "@/lib/editorial-pages";

export const metadata: Metadata = {
  title: "Podcast",
  description: "Folgen zu Auslandsjahr, High School, Sprachreisen und Lebenswegen.",
  alternates: { canonical: "/podcast" },
  openGraph: {
    title: "Podcast",
    description: "Folgen zu Auslandsjahr, High School, Sprachreisen und Lebenswegen.",
    url: "/podcast",
  },
};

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
          className="mt-4 max-w-[16ch] font-display text-[clamp(2.4rem,6vw,4.4rem)] leading-[1.02] tracking-[-0.03em]"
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
          <a href={page?.listenHref ?? "https://bildungsdoc.podigee.io/"} className="inline-flex min-h-11 items-center rounded-full border border-primary bg-primary px-5 text-sm text-white" rel="noopener noreferrer">
            Folgen anhören
          </a>
        </p>

        <section className="mt-14" aria-label="Episodenreihen">
          <h2 className="font-display text-3xl font-medium tracking-[-0.03em]">Episoden</h2>
          <ul className="mt-6 divide-y divide-border border-y border-border">
            {series.map((href) => {
              const item = editorialByHref(href);
              if (!item) return null;
              return (
                <li key={href} className="py-6">
                  <p className="text-xs tracking-[0.14em] text-muted-foreground">{item.kicker}</p>
                  <h3 className="mt-2 font-display text-2xl font-medium tracking-[-0.03em]">
                    <Link href={href} className="underline-offset-4 hover:underline">
                      {item.title}
                    </Link>
                  </h3>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed sm:text-base">{item.lead}</p>
                  <p className="mt-3">
                    <Link href={href} className="inline-flex min-h-11 items-center text-sm underline">
                      Reihe öffnen
                    </Link>
                  </p>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </PageFrame>
  );
}
