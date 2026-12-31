"use client";

import Link from "next/link";
import { CardShell } from "@/components/cms/card-shell";
import { EditableImage } from "@/components/cms/editable-image";
import { EditableText } from "@/components/cms/editable-text";
import { HideableLink } from "@/components/cms/hideable-link";
import { cardLines, type Program } from "@/lib/site-content";

export function ProgramCard({ program, wide = false }: { program: Program; wide?: boolean }) {
  return (
    <CardShell cardKey={`card.program.${program.slug}`} className="flex h-full flex-col overflow-hidden rounded-3xl bg-secondary">
      <Link
        href={`/programme/${program.slug}`}
        className={`card-link group flex h-full min-w-0 flex-1 overflow-hidden ${
          wide ? "flex-col md:flex-row" : "flex-col"
        }`}
      >
        <div
          className={`relative overflow-hidden ${
            wide ? "aspect-[16/9] md:aspect-auto md:min-h-52 md:w-[38%] md:shrink-0" : "aspect-[16/9] md:aspect-[4/3]"
          }`}
        >
          <EditableImage
            cmsKey={`program.${program.slug}.image`}
            photo={program.image}
            label={`${program.nav} Bild`}
            className="card-media absolute inset-0"
            sizes={wide ? "(max-width: 768px) 100vw, 28vw" : "(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"}
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 p-3 pb-4 md:gap-2 md:p-5">
          <EditableText
            cmsKey={`program.${program.slug}.kicker`}
            value={program.kicker}
            label={`${program.nav} Kicker`}
            as="p"
            className="text-xs uppercase tracking-[0.16em] text-muted-foreground"
          />
          <EditableText
            cmsKey={`program.${program.slug}.title`}
            value={program.title}
            label={`${program.nav} Titel`}
            as="h3"
            className="text-base font-medium leading-snug md:text-xl"
          />
          <EditableText
            cmsKey={`program.${program.slug}.card`}
            value={cardLines[program.slug] ?? program.summary}
            label={`${program.nav} Karte`}
            as="p"
            multiline
            className="text-start text-sm leading-relaxed text-foreground/75"
          />
          {program.slug === "usa-classic" ? (
            <EditableText
              cmsKey="program.usa-classic.badge"
              value="Empfohlener Weg im Schüleraustausch"
              label="USA Classic Badge"
              as="p"
              className="text-start text-sm font-medium"
            />
          ) : null}
        </div>
      </Link>
      {program.slug === "schueleraustausch" || program.slug === "auslandsjahr" ? (
        <div className="px-5 pb-2">
          <HideableLink
            cmsKey={`program.${program.slug}.classicCta`}
            href="/programme/usa-classic"
            label={program.slug === "auslandsjahr" ? "Während der Schulzeit: USA Classic" : "Empfohlen: USA Classic"}
            className="nav-link inline-flex min-h-11 items-center text-sm font-medium"
          >
            {program.slug === "auslandsjahr" ? "Während der Schulzeit: USA Classic" : "Empfohlen: USA Classic"}
          </HideableLink>
        </div>
      ) : null}
    </CardShell>
  );
}
