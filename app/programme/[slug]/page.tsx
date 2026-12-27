import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { EditableImage } from "@/components/cms/editable-image";
import { EditableText } from "@/components/cms/editable-text";
import { PageFrame } from "@/components/page-frame";
import { ProgramInquiry } from "@/components/program-inquiry";
import { FreeButtons } from "@/components/free-buttons";
import { ProgramQuestions } from "@/components/program-questions";
import { RevealGroup, RevealItem } from "@/components/reveal";
import { applyDetail, applyProgram } from "@/lib/cms/apply";
import { readOverrides } from "@/lib/cms/store";
import { photos, type Photo } from "@/lib/photos";
import { programDetails } from "@/lib/program-detail";
import { programBySlug, programs } from "@/lib/site-content";

type Params = { slug: string };

export const dynamic = "force-dynamic";
export const revalidate = 0;

const arrow =
  "size-4 transition-transform duration-200 ease-out group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0";

const secondImages: Record<string, Photo> = {
  schuelersprachreisen: photos.libraryTrio,
  schueleraustausch: photos.familyDinner,
  kurzprogramme: photos.passport,
  auslandsjahr: photos.courtyard,
  "work-and-travel": photos.hikers,
  freiwilligenarbeit: photos.session,
  "sprachreisen-erwachsene": photos.language,
  auslandspraktikum: photos.lecture,
  "studium-oder-ausbildung": photos.libraryGroup,
  arbeitswelt: photos.counseling,
  auslandsfoerderung: photos.session,
};

export function generateStaticParams() {
  return programs.filter((program) => program.slug !== "usa-classic").map((program) => ({ slug: program.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const program = programBySlug(slug);
  if (!program) return { title: "Seite nicht gefunden", robots: { index: false, follow: false } };
  return {
    title: program.title,
    description: program.summary,
    alternates: { canonical: `/programme/${program.slug}` },
    openGraph: { title: program.title, description: program.summary, url: `/programme/${program.slug}` },
  };
}

export default async function ProgramPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const baseProgram = programBySlug(slug);
  const baseDetail = programDetails[slug];
  if (!baseProgram || !baseDetail) notFound();
  const overrides = await readOverrides();
  const program = applyProgram(overrides, baseProgram);
  const detail = applyDetail(overrides, slug, baseDetail);
  const secondImage = secondImages[slug] ?? photos.counseling;

  return (
    <PageFrame>
      <article className="section-wrap min-w-0 py-8 text-foreground sm:py-12">
        <RevealGroup>
          <RevealItem index={0}>
            <header className={`grid items-center gap-4 ${program.slug === "schuelersprachreisen" ? "" : "sm:grid-cols-[9.5rem_minmax(0,1fr)] lg:grid-cols-[14rem_minmax(0,1fr)]"}`}>
              {program.slug === "schuelersprachreisen" ? null : (
                <div className="group overflow-hidden rounded-3xl border border-border">
                  <div className="h-20 sm:h-28 lg:h-36">
                    <EditableImage
                      cmsKey={`program.${program.slug}.image`}
                      photo={program.image}
                      label={`${program.nav} Bild`}
                      priority
                      sizes="(max-width: 640px) 100vw, 224px"
                      className="card-media"
                    />
                  </div>
                </div>
              )}
              <div className="min-w-0">
                <EditableText
                  cmsKey={`program.${program.slug}.kicker`}
                  value={program.kicker}
                  label={`${program.nav} Kicker`}
                  as="p"
                  className="text-xs tracking-[0.14em] text-muted-foreground"
                />
                <EditableText
                  cmsKey={`program.${program.slug}.title`}
                  value={program.title}
                  label={`${program.nav} Titel`}
                  as="h1"
                  multiline
                  className="mt-3 max-w-4xl text-balance font-display text-[clamp(2.2rem,7vw,4.5rem)] font-medium leading-[1.05] tracking-[-0.03em]"
                />
                <EditableText
                  cmsKey={`program.${program.slug}.summary`}
                  value={program.summary}
                  label={`${program.nav} Summary`}
                  as="p"
                  multiline
                  className="mt-4 max-w-2xl text-sm leading-relaxed sm:text-base"
                />
              </div>
            </header>
          </RevealItem>
        </RevealGroup>

        <RevealGroup className="mt-8">
          <RevealItem index={0}>
            <section className="grid items-center gap-6 lg:grid-cols-2">
              <div className="group overflow-hidden rounded-3xl border border-border">
                <div className="aspect-[4/3]">
                  <EditableImage
                    cmsKey={`program.${program.slug}.image`}
                    photo={program.image}
                    label={`${program.nav} Bild`}
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="card-media"
                  />
                </div>
              </div>
              <div>
                <EditableText
                  cmsKey={`detail.${program.slug}.sectionTitle`}
                  value="Das Programm"
                  label={`${program.nav} Abschnitt Titel`}
                  as="h2"
                  className="font-display text-3xl font-medium leading-tight tracking-[-0.03em]"
                />
                <EditableText
                  cmsKey={`detail.${program.slug}.lead`}
                  value={detail.lead}
                  label={`${program.nav} Lead`}
                  as="p"
                  multiline
                  className="mt-3 text-sm leading-relaxed"
                />
                {program.paragraphs.map((paragraph, index) => (
                  <EditableText
                    key={`${program.slug}-p-${index}`}
                    cmsKey={`program.${program.slug}.paragraphs.${index}`}
                    value={paragraph}
                    label={`${program.nav} Absatz ${index + 1}`}
                    as="p"
                    multiline
                    className="mt-3 text-sm leading-relaxed"
                  />
                ))}
              </div>
            </section>
          </RevealItem>
        </RevealGroup>

        <RevealGroup>
          <RevealItem index={0}>
            <section className="mt-14" aria-label="Im Überblick">
              <EditableText cmsKey={`detail.${program.slug}.overviewTitle`} value="Im Überblick" label={`${program.nav} Überblick Titel`} as="h2" className="font-display text-3xl font-medium leading-tight tracking-[-0.03em]" />
              <EditableText cmsKey={`detail.${program.slug}.overviewLead`} value="Was dieses Programm ausmacht. Voraussetzungen und Ablauf stehen darunter getrennt." label={`${program.nav} Überblick Text`} as="p" multiline className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground" />
              <ul className="mt-6 grid gap-3 md:grid-cols-2">
                {detail.highlights.map((point, index) => (
                  <li key={`${program.slug}-highlight-${index}`} className="rounded-3xl border border-border p-5 text-sm leading-relaxed shadow-sm">
                    <EditableText cmsKey={`detail.${program.slug}.highlight.${index}`} value={point} label={`${program.nav} Punkt ${index + 1}`} as="span" />
                  </li>
                ))}
              </ul>
            </section>
          </RevealItem>
        </RevealGroup>

        <RevealGroup>
          <RevealItem index={0}>
            <section className="mt-14" aria-labelledby="programm-voraussetzungen">
              <EditableText
                cmsKey={`detail.${program.slug}.requirementsTitle`}
                value="Voraussetzungen"
                label={`${program.nav} Voraussetzungen Titel`}
                as="h2"
                className="font-display text-3xl font-medium leading-tight tracking-[-0.03em]"
              />
              <EditableText
                cmsKey={`detail.${program.slug}.requirementsLead`}
                value="Wer teilnehmen kann und was vorher stimmen sollte."
                label={`${program.nav} Voraussetzungen Lead`}
                as="p"
                multiline
                className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground"
              />
              <ul className="mt-6 grid gap-4 md:grid-cols-2">
                {detail.requirements.map((item, index) => (
                  <li key={`${item.label}-${index}`} className="rounded-3xl border border-border p-5 shadow-sm">
                    <EditableText
                      cmsKey={`detail.${program.slug}.requirements.${index}.label`}
                      value={item.label}
                      label={`${program.nav} Vor. Label ${index + 1}`}
                      as="h3"
                      className="text-lg font-medium"
                    />
                    <EditableText
                      cmsKey={`detail.${program.slug}.requirements.${index}.text`}
                      value={item.text}
                      label={`${program.nav} Vor. Text ${index + 1}`}
                      as="p"
                      multiline
                      className="mt-2 text-sm leading-relaxed"
                    />
                  </li>
                ))}
              </ul>
            </section>
          </RevealItem>
        </RevealGroup>

        <RevealGroup className="mt-14">
          <RevealItem index={0}>
            <section className="grid items-center gap-6 lg:grid-cols-2">
              <div className={`group overflow-hidden rounded-3xl border border-border lg:order-2 ${program.slug === "schueleraustausch" ? "program-landscape" : ""}`}>
                <div className={program.slug === "schueleraustausch" ? "aspect-[16/9] w-full lg:aspect-[4/3]" : "aspect-[4/3]"}>
                  <EditableImage
                    cmsKey={`program.${program.slug}.secondImage`}
                    photo={secondImage}
                    label={`${program.nav} Zweitbild`}
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="card-media"
                  />
                </div>
                <FreeButtons prefix={`detail.${program.slug}.underImage`} />
              </div>
              <div className="lg:order-1">
                <EditableText
                  cmsKey={`detail.${program.slug}.dailyTitle`}
                  value="Alltag und Betreuung"
                  label={`${program.nav} Alltag Titel`}
                  as="h2"
                  className="font-display text-3xl font-medium leading-tight tracking-[-0.03em]"
                />
                <EditableText
                  cmsKey={`detail.${program.slug}.daily`}
                  value={detail.daily}
                  label={`${program.nav} Alltag`}
                  as="p"
                  multiline
                  className="mt-3 text-sm leading-relaxed"
                />
                <EditableText
                  cmsKey={`detail.${program.slug}.care`}
                  value={detail.care}
                  label={`${program.nav} Betreuung`}
                  as="p"
                  multiline
                  className="mt-3 text-sm leading-relaxed"
                />
              </div>
            </section>
          </RevealItem>
        </RevealGroup>

        <RevealGroup>
          <RevealItem index={0}>
            <section className="mt-14" aria-label="Der Zeitstrahl">
              <EditableText cmsKey={`detail.${program.slug}.timelineTitle`} value="Der Zeitstrahl" label={`${program.nav} Zeitstrahl Titel`} as="h2" className="font-display text-3xl font-medium leading-tight tracking-[-0.03em]" />
              <EditableText cmsKey={`detail.${program.slug}.timelineLead`} value="Die Reihenfolge von Gespräch bis Aufenthalt, ohne die Voraussetzungen zu wiederholen." label={`${program.nav} Zeitstrahl Text`} as="p" multiline className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground" />
              <ol className="mt-6 space-y-4 border-l border-border pl-5">
                {detail.phases.map((phase, index) => (
                  <li key={`${program.slug}-phase-${index}`} className="rounded-3xl border border-border p-5 shadow-sm">
                    <EditableText cmsKey={`detail.${program.slug}.phase.${index}.when`} value={phase.when} label={`${program.nav} Phase ${index + 1} Wann`} as="p" className="text-xs tracking-[0.12em] text-muted-foreground" />
                    <EditableText cmsKey={`detail.${program.slug}.phase.${index}.title`} value={phase.title} label={`${program.nav} Phase ${index + 1} Titel`} as="h3" className="mt-2 text-lg font-medium" />
                    <EditableText cmsKey={`detail.${program.slug}.phase.${index}.text`} value={phase.text} label={`${program.nav} Phase ${index + 1} Text`} as="p" multiline className="mt-2 text-sm leading-relaxed" />
                  </li>
                ))}
              </ol>
            </section>
          </RevealItem>
        </RevealGroup>

        <RevealGroup>
          <RevealItem index={0}>
            <section className="mx-auto mt-14 max-w-3xl rounded-3xl border border-border bg-secondary px-5 py-10 text-center shadow-sm sm:px-10 sm:py-14">
              <EditableText cmsKey={`detail.${program.slug}.ctaTitle`} value="Bereit für den nächsten Schritt?" label={`${program.nav} Abschluss Titel`} as="h2" multiline className="text-balance font-display text-[clamp(2rem,6vw,3.25rem)] font-medium leading-[1.05] tracking-[-0.03em]" />
              <EditableText cmsKey={`detail.${program.slug}.ctaText`} value="Erstgespräch in Dresden oder online." label={`${program.nav} Abschluss Text`} as="p" className="mt-3 text-sm leading-snug sm:text-base" />
              <Link
                href={program.slug === "schuelersprachreisen" ? "/kontakt" : "#beratung"}
                className="btn-glass mt-6"
              >
                Erstgespräch
                <ArrowRight className={arrow} aria-hidden />
              </Link>
            </section>
          </RevealItem>
        </RevealGroup>
        <p className="mt-10 text-sm leading-relaxed">
          <Link href="/auslandsversicherungen" className="underline">
            Auslandsversicherungen
          </Link>
          {" "}
          gehören zur Vorbereitung, unabhängig vom Programm.
        </p>
        {program.slug === "schuelersprachreisen" ? null : <ProgramInquiry />}
        <ProgramQuestions slug={program.slug} />
      </article>
    </PageFrame>
  );
}
