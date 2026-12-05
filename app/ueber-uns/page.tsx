import type { Metadata } from "next";
import { PageFrame } from "@/components/page-frame";
import { SiteImage } from "@/components/site-image";
import { FlowButton } from "@/components/ui/flow-button";
import { brand, guarantees, statement } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Über uns",
  description: "bildungsdoc academy Dresden, gegründet 2007. Persönliche Auslandsberatung seit 2015.",
};

export default function AboutPage() {
  return (
    <PageFrame>
      <div className="section-wrap py-12 md:py-16">
        <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Über uns</p>
        <h1 className="mt-4 max-w-[16ch] font-display text-[clamp(2.4rem,6vw,4.5rem)] leading-[1.02] tracking-[-0.03em]">
          Junge Menschen stärken. Zukunft gestalten.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-foreground/80">
          bildungsdoc® wurde {brand.founded} in Dresden gegründet und begleitet seit {brand.counselingSince} junge Menschen ab {brand.minAge} Jahren und ihre Eltern. Ziel ist, die Persönlichkeit zu stärken, damit sie einmal selbstbestimmt durchs Leben gehen.
        </p>
      </div>
      <div className="relative min-h-[46svh] md:min-h-[60svh]">
        <SiteImage photo={statement.image} sizes="100vw" className="absolute inset-0" />
      </div>
      <div className="section-wrap grid gap-4 py-12 md:grid-cols-2 md:py-16">
        {guarantees.map((item) => (
          <p key={item} className="rounded-3xl bg-secondary p-6 leading-relaxed">
            {item}
          </p>
        ))}
        <p className="rounded-3xl bg-secondary p-6 leading-relaxed md:col-span-2">
          Inhaber ist {brand.owner}. Das Büro liegt im {brand.address.lines.join(", ")}. Beratung Montag bis Freitag {brand.hours[0].value}, Samstag {brand.hours[1].value}.{" "}
          <a href={brand.filmUrl} className="underline">
            Film auf YouTube
          </a>
          .{" "}
          <a href={brand.catalogUrl} className="underline">
            Katalog
          </a>
          .
        </p>
      </div>
      <div className="section-wrap pb-16">
        <FlowButton href="/beratung" text={brand.ctaShort} className="w-full sm:w-auto" />
      </div>
    </PageFrame>
  );
}
