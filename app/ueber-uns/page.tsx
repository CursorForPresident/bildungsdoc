import type { Metadata } from "next";
import { EditableImage } from "@/components/cms/editable-image";
import { EditableText } from "@/components/cms/editable-text";
import { PageFrame } from "@/components/page-frame";
import { FlowButton } from "@/components/ui/flow-button";
import { brand, guarantees, statement } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Über uns",
  description: "bildungsdoc academy Dresden, gegründet 2007. Persönliche Auslandsberatung seit 2015.",
  alternates: { canonical: "/ueber-uns" },
  openGraph: {
    title: "Über uns",
    description: "bildungsdoc academy Dresden, gegründet 2007. Persönliche Auslandsberatung seit 2015.",
    url: "/ueber-uns",
  },
};

export default function AboutPage() {
  return (
    <PageFrame>
      <div className="section-wrap py-12 md:py-16">
        <EditableText
          cmsKey="about.eyebrow"
          value="Über uns"
          label="Über uns Eyebrow"
          as="p"
          className="text-xs uppercase tracking-[0.18em] text-muted-foreground"
        />
        <EditableText
          cmsKey="about.title"
          value="Junge Menschen stärken. Zukunft gestalten."
          label="Über uns Titel"
          as="h1"
          multiline
          className="mt-4 max-w-[16ch] font-display text-[clamp(2.4rem,6vw,4.5rem)] leading-[1.02] tracking-[-0.03em]"
        />
        <EditableText
          cmsKey="about.lead"
          value={`bildungsdoc® wurde ${brand.founded} in Dresden gegründet und begleitet seit ${brand.counselingSince} junge Menschen ab ${brand.minAge} Jahren und ihre Eltern. Ziel ist, die Persönlichkeit zu stärken, damit sie einmal selbstbestimmt durchs Leben gehen.`}
          label="Über uns Einleitung"
          as="p"
          multiline
          className="mt-6 max-w-2xl text-lg leading-relaxed text-foreground/80"
        />
      </div>
      <div className="relative min-h-[46svh] md:min-h-[60svh]">
        <EditableImage
          cmsKey="about.image"
          photo={statement.image}
          label="Über uns Hauptbild"
          sizes="100vw"
          className="absolute inset-0"
          pencilClassName="top-6 right-4"
        />
      </div>
      <div className="section-wrap grid gap-4 py-12 md:grid-cols-2 md:py-16">
        {guarantees.map((item, index) => (
          <EditableText
            key={item}
            cmsKey={`about.guarantee.${index}`}
            value={item}
            label={`Über uns Punkt ${index + 1}`}
            as="p"
            multiline
            className="rounded-3xl bg-secondary p-6 leading-relaxed"
          />
        ))}
        <EditableText
          cmsKey="about.office"
          value={`Inhaber ist ${brand.owner}. Das Büro liegt im ${brand.address.lines.join(", ")}. Beratung Montag bis Freitag ${brand.hours[0]?.value ?? ""}, Samstag ${brand.hours[1]?.value ?? ""}.`}
          label="Über uns Büro"
          as="p"
          multiline
          className="rounded-3xl bg-secondary p-6 leading-relaxed md:col-span-2"
        />
      </div>
      <div className="section-wrap flex flex-col gap-3 pb-16 sm:flex-row">
        <FlowButton href="/beratung" text={brand.ctaShort} className="w-full sm:w-auto" />
        <a href={brand.filmUrl} className="btn border border-border">
          Film auf YouTube
        </a>
      </div>
    </PageFrame>
  );
}
