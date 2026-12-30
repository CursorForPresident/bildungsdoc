import type { Metadata } from "next";
import { EditableText } from "@/components/cms/editable-text";
import { InfoExtras } from "@/components/info-extras";
import { PageFrame } from "@/components/page-frame";
import { VideosBoard } from "@/components/videos-board";
import { resolvePageMetadata } from "@/lib/page-meta";

export async function generateMetadata(): Promise<Metadata> {
  return resolvePageMetadata(
    "/videos",
    "Videos",
    "Videos vom bildungsdoc-Kanal zu High School, Work & Travel, Sprachreisen, Kurzprogrammen und Orientierung.",
  );
}

export default function VideosPage() {
  return (
    <PageFrame>
      <div className="section-wrap min-w-0 py-10 text-foreground sm:py-14">
        <header className="mx-auto max-w-3xl text-center">
          <EditableText cmsKey="videos.eyebrow" value="Videos" label="Videos Eyebrow" as="p" className="text-xs tracking-[0.14em] text-muted-foreground" />
          <EditableText cmsKey="videos.title" value="Themen der Videos." label="Videos Titel" as="h1" multiline className="mt-3 w-full font-display text-[clamp(2.2rem,7vw,4.25rem)] font-medium leading-[1.05] tracking-[-0.03em]" />
          <EditableText cmsKey="videos.lead" value="Tippe ein Video an, dann startet der Player." label="Videos Einleitung" as="p" multiline className="mx-auto mt-3 max-w-xl text-sm leading-snug sm:text-base" />
        </header>
        <div className="mt-8">
          <VideosBoard />
        </div>
        <InfoExtras prefix="videos" />
      </div>
    </PageFrame>
  );
}
