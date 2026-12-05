import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fold } from "@/components/fold";
import { PageFrame } from "@/components/page-frame";
import { SiteImage } from "@/components/site-image";
import { brand, cardLines, programBySlug, programs } from "@/lib/site-content";

type Params = { slug: string };

export function generateStaticParams() {
  return programs.map((program) => ({ slug: program.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const program = programBySlug(slug);
  if (!program) return { title: "Programm" };
  return { title: program.title, description: program.summary };
}

export default async function ProgramPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const program = programBySlug(slug);
  if (!program) notFound();

  return (
    <PageFrame>
      <div className="relative min-h-[42svh] md:min-h-[56svh]">
        <SiteImage photo={program.image} priority sizes="100vw" className="absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-black/15" />
        <div className="relative flex min-h-[42svh] items-end px-5 pb-8 md:min-h-[56svh] md:px-16 md:pb-12">
          <div>
            <p className="text-sm text-white/80">{program.kicker}</p>
            <h1 className="mt-2 max-w-[16ch] font-display text-[clamp(2.4rem,6vw,4.75rem)] leading-[0.98] tracking-[-0.03em] text-white">
              {program.title}
            </h1>
          </div>
        </div>
      </div>
      <article className="section-wrap grid gap-10 py-12 md:py-16 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div>
          <p className="text-lg leading-relaxed">{cardLines[program.slug]}</p>
          <p className="mt-3 leading-relaxed text-foreground/80">{program.forWhom}</p>
          <div className="mt-6 divide-y divide-border border-y border-border">
            <Fold title="Eckpunkte">
              <ul className="space-y-3">
                {program.points.map((point) => (
                  <li key={point} className="rounded-2xl bg-secondary px-4 py-3 leading-relaxed">
                    {point}
                  </li>
                ))}
              </ul>
            </Fold>
            <Fold title="Zum Nachlesen">
              <p className="leading-relaxed text-foreground/80">{program.summary}</p>
              {program.paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 40)} className="mt-4 leading-relaxed text-foreground/80">
                  {paragraph}
                </p>
              ))}
            </Fold>
            {program.note ? (
              <Fold title="Hinweis">
                <p className="leading-relaxed text-foreground/75">{program.note}</p>
              </Fold>
            ) : null}
          </div>
          <p className="mt-6 text-sm text-muted-foreground">
            Quelle:{" "}
            <a href={program.sourceUrl} className="nav-link inline-flex min-h-11 max-w-full items-center break-all underline">
              {program.sourceUrl}
            </a>
          </p>
        </div>
        <aside className="h-fit rounded-3xl bg-foreground p-6 text-background lg:sticky lg:top-24">
          <p className="text-sm text-white/70">Nächster Schritt</p>
          <p className="mt-3 text-lg leading-snug">Kostenfreie Beratung nur mit Termin. Büro Dresden oder online.</p>
          <Link href="/beratung" className="btn btn-light mt-6 w-full">
            {brand.ctaShort}
          </Link>
        </aside>
      </article>
    </PageFrame>
  );
}
