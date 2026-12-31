"use client";

import Link from "next/link";
import { EditableImage } from "@/components/cms/editable-image";
import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";
import type { Photo } from "@/lib/photos";

function keyOf(href: string) {
  return href.replace(/^\//, "").replace(/\//g, ".");
}

export function ProgrammeRelatedCard({
  href,
  kicker,
  title,
  lead,
  photo,
}: {
  href: string;
  kicker: string;
  title: string;
  lead: string;
  photo: Photo;
}) {
  const cms = useCmsOptional();
  const key = keyOf(href);
  const shownTitle = cms?.text(`${key}.title`, title) ?? title;

  return (
    <Link href={href} className="card-link flex overflow-hidden rounded-3xl bg-secondary">
      <div className="relative w-[38%] min-w-[7.5rem] shrink-0 overflow-hidden">
        <EditableImage cmsKey={`${key}.image`} photo={photo} label={`${shownTitle} Bild`} sizes="38vw" className="absolute inset-0" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 p-3 pb-4 md:p-5">
        <EditableText cmsKey={`${key}.kicker`} value={kicker} label={`${title} Dachzeile`} as="p" className="text-xs uppercase tracking-[0.16em] text-muted-foreground" />
        <EditableText cmsKey={`${key}.title`} value={title} label={`${title} Titel`} as="h3" className="text-base font-medium leading-snug md:text-xl" />
        <EditableText cmsKey={`${key}.lead`} value={lead} label={`${title} Einleitung`} as="p" multiline className="text-start text-sm leading-relaxed text-foreground/75" />
      </div>
    </Link>
  );
}
