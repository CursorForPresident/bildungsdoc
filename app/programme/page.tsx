import type { Metadata } from "next";
import { EditableText } from "@/components/cms/editable-text";
import { PageFrame } from "@/components/page-frame";
import { ProgramCard } from "@/components/program-card";
import { ProgrammeRelatedCard } from "@/components/programme-related-card";
import { RevealGroup, RevealItem } from "@/components/reveal";
import { isWideProgramGrid, programColumns } from "@/lib/program-grid";
import { programmeGroups } from "@/lib/program-order";
import { editorialPages } from "@/lib/editorial-pages";
import { resolvePageMetadata } from "@/lib/page-meta";
import { photos } from "@/lib/photos";
import { groupLabels } from "@/lib/site-content";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const relatedPhotos: Record<string, (typeof photos)[keyof typeof photos]> = {
  "/au-pair": photos.counseling,
  "/abenteuerreisen": photos.hikers,
  "/wwoofing": photos.courtyard,
  "/kurzprogramme-im-ausland": photos.suitcase,
  "/arbeitswelt-von-morgen": photos.session,
  "/nach-dem-abi": photos.travelFriends,
};

export async function generateMetadata(): Promise<Metadata> {
  return resolvePageMetadata(
    "/programme",
    "Programme",
    "Schüleraustausch, Sprachreisen, Auslandsjahr, Work & Travel, Freiwilligenarbeit und Förderung bei bildungsdoc.",
  );
}

export default function ProgrammePage() {
  return (
    <PageFrame>
      <div className="section-wrap pt-4">
        <EditableText
          cmsKey="programme.eyebrow"
          value="Programme"
          label="Programme Eyebrow"
          as="p"
          className="text-xs uppercase tracking-[0.18em] text-muted-foreground"
        />
        <EditableText
          cmsKey="programme.title"
          value="Auslandsaufenthalte für unterschiedliche Lebensabschnitte."
          label="Programme Titel"
          as="h1"
          className="programme-title mt-3 w-full font-display text-[clamp(2.2rem,7vw,4.5rem)] font-medium leading-[1.05] tracking-[-0.03em]"
        />
      </div>
      {programmeGroups().map((group) => {
        const items = group.items;
        const wide = isWideProgramGrid(items.length);
        const groupKey = group.id === "kurz" ? "danach" : group.id;
        const groupLabel =
          group.id === "kurz" ? "Kurzprogramme im Ausland" : groupLabels[group.id === "schule" || group.id === "danach" || group.id === "orientierung" ? group.id : "danach"];
        return (
          <section key={group.id} className="section-wrap section-space">
            <EditableText
              cmsKey={`programme.group.${group.id}`}
              value={groupLabel}
              label={`Gruppe ${groupKey}`}
              as="h2"
              className="text-sm uppercase tracking-[0.16em] text-muted-foreground"
            />
            <RevealGroup className={`mt-6 grid ${programColumns(items.length)}`}>
              {items.map((program, index) => (
                <RevealItem key={program.slug} index={index} className="h-full">
                  <ProgramCard program={program} wide={wide} />
                </RevealItem>
              ))}
            </RevealGroup>
            {group.id !== "kurz" && editorialPages.some((page) => page.programGroup === group.id) ? (
              <div className="mt-6 grid gap-3 md:grid-cols-2">
                {editorialPages
                  .filter((page) => page.programGroup === group.id)
                  .sort((a, b) => a.title.localeCompare(b.title, "de"))
                  .map((page) => {
                    const photo = relatedPhotos[page.href] ?? photos.campusWalk;
                    return (
                      <ProgrammeRelatedCard key={page.href} href={page.href} kicker={page.kicker} title={page.title} lead={page.lead} photo={photo} />
                    );
                  })}
              </div>
            ) : null}
          </section>
        );
      })}
    </PageFrame>
  );
}
