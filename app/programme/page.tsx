import type { Metadata } from "next";
import Link from "next/link";
import { EditableText } from "@/components/cms/editable-text";
import { PageFrame } from "@/components/page-frame";
import { ProgramCard } from "@/components/program-card";
import { RevealGroup, RevealItem } from "@/components/reveal";
import { isWideProgramGrid, programColumns } from "@/lib/program-grid";
import { editorialPages } from "@/lib/editorial-pages";
import { publicPageMetadata } from "@/lib/page-meta";
import { photos } from "@/lib/photos";
import { groupLabels, programs, type ProgramGroup } from "@/lib/site-content";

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

export const metadata: Metadata = publicPageMetadata(
  "Programme",
  "Schüleraustausch, Sprachreisen, Auslandsjahr, Work & Travel, Freiwilligenarbeit und Förderung bei bildungsdoc.",
  "/programme",
);

const order: ProgramGroup[] = ["schule", "danach", "orientierung"];

export default function ProgrammePage() {
  return (
    <PageFrame>
      <div className="section-wrap pt-12 md:pt-16">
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
          multiline
          className="mt-4 max-w-[16ch] font-display text-[clamp(2.4rem,6vw,4.5rem)] leading-[1.02] tracking-[-0.03em]"
        />
      </div>
      {order.map((group) => {
        const items = programs.filter((program) => program.group === group);
        const wide = isWideProgramGrid(items.length);
        return (
          <section key={group} className="section-wrap section-space">
            <EditableText
              cmsKey={`programme.group.${group}`}
              value={groupLabels[group]}
              label={`Gruppe ${group}`}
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
            {editorialPages.some((page) => page.programGroup === group) ? (
              <div className="mt-6 grid gap-3 md:grid-cols-2">
                {editorialPages
                  .filter((page) => page.programGroup === group)
                  .sort((a, b) => a.title.localeCompare(b.title, "de"))
                  .map((page) => {
                    const photo = relatedPhotos[page.href] ?? photos.campusWalk;
                    return (
                      <Link key={page.href} href={page.href} className="card-link flex overflow-hidden rounded-3xl bg-secondary">
                        <div className="relative w-[38%] min-w-[7.5rem] shrink-0 overflow-hidden">
                          <img src={photo.src} alt={photo.alt} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: photo.position }} />
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 p-3 md:p-5" data-fab-clear>
                          <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">{page.kicker}</p>
                          <h3 className="text-base font-medium leading-snug md:text-xl">{page.title}</h3>
                          <p className="line-clamp-2 text-sm leading-relaxed text-foreground/75">{page.lead}</p>
                        </div>
                      </Link>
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
