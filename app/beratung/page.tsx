import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import { EditableImage } from "@/components/cms/editable-image";
import { EditableText } from "@/components/cms/editable-text";
import { PageFrame } from "@/components/page-frame";
import { editorialMenu } from "@/lib/editorial-pages";
import { publicPageMetadata } from "@/lib/page-meta";
import { brand } from "@/lib/site-content";
import { photos } from "@/lib/photos";

export const metadata: Metadata = publicPageMetadata(
  "Beratung",
  "Kostenfreien Beratungstermin bei bildungsdoc im Büro Dresden oder online anfragen.",
  "/beratung",
);

export default function BeratungPage() {
  return (
    <PageFrame>
      <div className="section-wrap grid gap-10 py-12 md:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-start">
        <div>
          <EditableText cmsKey="beratung.eyebrow" value="Beratung" label="Beratung Eyebrow" as="p" className="text-xs uppercase tracking-[0.18em] text-muted-foreground" />
          <EditableText cmsKey="beratung.title" value="Beratung – Ausland, Persönlichkeit, Zukunft" label="Beratung Titel" as="h1" multiline className="mt-4 font-display text-[clamp(2.4rem,6vw,4.5rem)] leading-[1.02] tracking-[-0.03em]" />
          <EditableText cmsKey="beratung.lead" value="Kostenfreie Beratungen nur mit Terminvereinbarung." label="Beratung Hinweis" as="p" className="mt-4 text-lg font-medium" />
          <div className="relative mt-8 aspect-[4/3] overflow-hidden rounded-3xl">
            <EditableImage cmsKey="beratung.image" photo={photos.counseling} label="Beratung Bild" sizes="(max-width: 1024px) 100vw, 50vw" className="absolute inset-0" />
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
        <nav aria-label="Beratungsthemen" className="mt-2 lg:mt-8">
          <EditableText cmsKey="beratung.topics" value="Themen" label="Beratung Themen" as="p" className="text-xs tracking-[0.14em] text-muted-foreground" />
          <ul className="mt-3 flex flex-wrap gap-2">
            {editorialMenu("beratung").map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-flex min-h-11 items-center rounded-full border border-border bg-white px-4 text-sm">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="rounded-3xl border border-border bg-secondary/40 p-4 min-[390px]:p-6 md:p-8">
          <EditableText cmsKey="beratung.formTitle" value="Kostenfreien Beratungstermin anfragen" label="Beratung Formular Titel" as="h2" className="text-xl font-medium" />
          <div className="mt-6">
            <ContactForm />
          </div>
        </div>
      </div>
    </PageFrame>
  );
}
