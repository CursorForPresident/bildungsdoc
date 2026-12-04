import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { PageFrame } from "@/components/page-frame";
import { SiteImage } from "@/components/site-image";
import { brand } from "@/lib/site-content";
import { photos } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Beratung",
  description: "Kostenfreien Beratungstermin bei bildungsdoc im Büro Dresden oder online anfragen.",
};

export default function BeratungPage() {
  return (
    <PageFrame>
      <div className="section-wrap grid gap-10 py-12 md:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-start">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Kontakt</p>
          <h1 className="mt-4 font-display text-[clamp(2.4rem,6vw,4.5rem)] leading-[1.02] tracking-[-0.03em]">
            Beratung – Ausland, Persönlichkeit, Zukunft
          </h1>
          <p className="mt-4 text-lg font-medium">Kostenfreie Beratungen nur mit Terminvereinbarung.</p>
          <div className="relative mt-8 aspect-[4/3] overflow-hidden rounded-3xl">
            <SiteImage photo={photos.counseling} sizes="(max-width: 1024px) 100vw, 50vw" />
          </div>
          <div className="mt-6 space-y-2 text-base leading-relaxed">
            {brand.address.lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
            <p>
              <a href={brand.phoneHref} className="inline-flex min-h-11 items-center underline">
                {brand.phoneDisplay}
              </a>
            </p>
            <p>
              <a href={`mailto:${brand.email}`} className="inline-flex min-h-11 items-center underline">
                {brand.email}
              </a>
            </p>
            {brand.hours.map((slot) => (
              <p key={slot.label}>
                {slot.label}: {slot.value}
              </p>
            ))}
            <p className="text-sm text-muted-foreground">
              Sollten Sie innerhalb von zwei Werktagen keinen Rückruf erhalten, melden Sie sich bitte kurz telefonisch.
            </p>
          </div>
        </div>
        <div className="rounded-3xl bg-secondary/60 p-4 min-[390px]:p-6 md:p-8">
          <h2 className="text-xl font-medium">Kostenfreien Beratungstermin anfragen</h2>
          <div className="mt-6">
            <ContactForm />
          </div>
        </div>
      </div>
    </PageFrame>
  );
}
