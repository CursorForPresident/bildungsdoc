import type { Metadata } from "next";
import { EditableCta } from "@/components/cms/editable-cta";
import { EditableImage } from "@/components/cms/editable-image";
import { EditableText } from "@/components/cms/editable-text";
import { InfoExtras } from "@/components/info-extras";
import { PageFrame } from "@/components/page-frame";
import { brand, guarantees, statement } from "@/lib/site-content";

export async function generateMetadata(): Promise<Metadata> {
  const { resolvePageMetadata } = await import("@/lib/page-meta");
  return resolvePageMetadata(
    "/ueber-uns",
    "Über uns",
    "bildungsdoc academy Dresden, gegründet 2007. Persönliche Auslandsberatung seit 2015.",
  );
}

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
          className="mt-4 w-full font-display text-[clamp(2.4rem,6vw,4.5rem)] leading-[1.02] tracking-[-0.03em]"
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
      <div className="section-wrap">
        <InfoExtras prefix="about" />
      </div>
      <div className="section-wrap flex flex-col gap-3 pb-16 sm:flex-row">
        <EditableCta cmsKey="about.cta" href="/beratung" label={brand.ctaShort} className="btn btn-solid inline-flex w-full sm:w-auto" />
        <EditableCta cmsKey="about.film" href={brand.filmUrl} label="Film auf YouTube" external className="btn border border-border" />
      </div>
    </PageFrame>
  );
}
