import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageFrame } from "@/components/page-frame";
import { ProgramGuide } from "@/components/program-guide";
import { ProgramInquiry } from "@/components/program-inquiry";
import { ProgramQuestions } from "@/components/program-questions";
import { SiteImage } from "@/components/site-image";
import { programDetails } from "@/lib/program-detail";
import { programBySlug, programs } from "@/lib/site-content";

type Params = { slug: string };

const sections = [
  { key: "audience", title: "Zielgruppe" },
  { key: "duration", title: "Dauer" },
  { key: "process", title: "Ablauf" },
  { key: "daily", title: "Alltag" },
  { key: "care", title: "Betreuung" },
] as const;

export function generateStaticParams() {
  return programs.filter((program) => program.slug !== "usa-classic").map((program) => ({ slug: program.slug }));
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
  const detail = programDetails[slug];
  if (!program || !detail) notFound();

  return (
    <PageFrame>
      <div className="relative min-h-[42svh] overflow-hidden md:min-h-[56svh]">
        <SiteImage photo={program.image} priority sizes="100vw" className="absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-black/15" />
        <div className="relative flex min-h-[42svh] items-end px-5 pb-8 md:min-h-[56svh] md:px-16 md:pb-12">
          <div className="min-w-0">
            <p className="text-sm text-white/80">{program.kicker}</p>
            <h1 className="mt-2 max-w-[16ch] text-balance font-display text-[clamp(2.2rem,6vw,4.75rem)] leading-[0.98] tracking-[-0.03em] text-white">
              {program.title}
            </h1>
          </div>
        </div>
      </div>
      <article className="section-wrap min-w-0 py-10 text-[#111111] md:py-14">
        <p className="max-w-3xl text-lg leading-relaxed">{program.summary}</p>
        {program.slug === "auslandsjahr" ? <ProgramGuide /> : null}
        <div className="mt-8 grid gap-4">
          {sections.map((section) => (
            <section key={section.key} className="rounded-3xl border border-[#E5E5E5] p-5 shadow-sm">
              <h2 className="text-lg font-medium">{section.title}</h2>
              <p className="mt-3 text-sm leading-relaxed">{detail[section.key]}</p>
            </section>
          ))}
        </div>
        <div className="mt-8 overflow-hidden rounded-3xl border border-[#E5E5E5]">
          <div className="aspect-[16/9]">
            <SiteImage photo={program.image} sizes="(max-width: 768px) 100vw, 1100px" />
          </div>
        </div>
        <ProgramInquiry />
        <ProgramQuestions slug={program.slug} />
      </article>
    </PageFrame>
  );
}
