import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { PageFrame } from "@/components/page-frame";
import { SiteImage } from "@/components/site-image";
import { UsaClassicFaq } from "@/components/usa-classic-faq";
import { faqs } from "@/lib/faqs100";
import { photos } from "@/lib/photos";

export const metadata: Metadata = {
  title: "USA Classic – Dein High-School-Jahr in den USA.",
  description:
    "High School und Gastfamilie für 15- bis 17-Jährige. Term, Semester oder Schuljahr. Beratung in Dresden oder online.",
};

const shown = [1, 2, 4, 10, 11, 12, 14, 15, 21, 22, 25, 26, 30, 41, 44, 47, 65, 89, 90];

const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs
    .filter((item) => shown.includes(item.n))
    .map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: `${item.answer} ${item.praxis}` },
    })),
};

const facts = [
  { label: "Alter", value: "15–17 Jahre" },
  { label: "Dauer", value: "Term, Semester oder Schuljahr" },
  { label: "Ort", value: "Landesweit wählt die Gastfamilie" },
  { label: "Beratung", value: "Dresden & online, Hotline rund um die Uhr" },
];

const button =
  "group inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium shadow-sm transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0";

export default async function UsaClassicPage({
  searchParams,
}: {
  searchParams: Promise<{ frage?: string }>;
}) {
  const { frage } = await searchParams;
  const item = faqs.find((entry) => String(entry.n) === frage);
  const message = item
    ? `Ich möchte diese Frage im Gespräch klären: ${item.question}`
    : "Ich möchte ein Erstgespräch zu USA Classic, in Dresden oder online.";

  return (
    <PageFrame>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <article className="section-wrap min-w-0 py-8 text-[#111111] sm:py-12">
        <header>
          <div className="overflow-hidden rounded-3xl border border-[#E5E5E5]">
            <div className="aspect-[3/2] sm:aspect-[16/9]">
              <SiteImage photo={photos.schoolBus} priority sizes="(max-width: 768px) 100vw, 1100px" />
            </div>
          </div>
          <p className="mt-6 text-xs tracking-[0.14em] text-[#525252]">SCHÜLERAUSTAUSCH · HIGH SCHOOL USA</p>
          <h1 className="mt-3 max-w-4xl text-balance font-display text-[clamp(2.2rem,7vw,4.5rem)] font-medium leading-[1.05] tracking-[-0.03em]">
            USA Classic – Dein High-School-Jahr in den USA.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed sm:text-base">
            Du verbringst das Jahr an einer High School und in einer Gastfamilie, die ohne Bezahlung aufnimmt. Die Familie zählt mehr als der Ort, die Beratung machst du in Dresden oder online.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a href="#beratung" className={`${button} border border-[#111111] bg-[#111111] text-white`}>
              Erstgespräch
              <ArrowRight className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-1" aria-hidden />
            </a>
            <a href="#programm" className={`${button} border border-[#E5E5E5] bg-white text-[#111111]`}>
              Programm entdecken
            </a>
          </div>
        </header>

        <ul className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {facts.map((fact) => (
            <li key={fact.label} className="rounded-3xl border border-[#E5E5E5] p-4 shadow-sm">
              <p className="text-xs tracking-[0.12em] text-[#525252]">{fact.label}</p>
              <p className="mt-2 text-sm font-medium leading-snug">{fact.value}</p>
            </li>
          ))}
        </ul>

        <div id="programm" className="mt-14 scroll-mt-28 space-y-12">
          <section className="grid items-center gap-6 lg:grid-cols-2">
            <div className="overflow-hidden rounded-3xl border border-[#E5E5E5]">
              <div className="aspect-[4/3]">
                <SiteImage photo={photos.familyDinner} sizes="(max-width: 1024px) 100vw, 50vw" />
              </div>
            </div>
            <div>
              <h2 className="font-display text-3xl font-medium leading-tight tracking-[-0.03em]">Das Classic-Prinzip</h2>
              <p className="mt-3 text-sm leading-relaxed">
                USA Classic ist der Weg, solange die Schule noch läuft. Die Gastfamilie nimmt ohne Bezahlung auf, Schulgebühren verlangt dieses Modell nicht.
              </p>
              <p className="mt-3 text-sm leading-relaxed">
                Eine Region lässt sich oft nennen, eine Garantie gibt es nicht. Liegt dort keine Familie, wird im Land platziert. Select heißt Wunschschule und damit die Region.
              </p>
            </div>
          </section>

          <section className="grid items-center gap-6 lg:grid-cols-2">
            <div className="overflow-hidden rounded-3xl border border-[#E5E5E5] lg:order-2">
              <div className="aspect-[4/3]">
                <SiteImage photo={photos.schoolGym} sizes="(max-width: 1024px) 100vw, 50vw" />
              </div>
            </div>
            <div className="lg:order-1">
              <h2 className="font-display text-3xl font-medium leading-tight tracking-[-0.03em]">Die High School</h2>
              <p className="mt-3 text-sm leading-relaxed">
                Vor Ort stellst du den Stundenplan selbst zusammen, auch mit berufsorientierten Fächern. Das Angebot der konkreten Schule steht vorher nicht fest.
              </p>
              <p className="mt-3 text-sm leading-relaxed">
                Belegte Dauern sind 4 bis 8 Wochen, ein Term, ein Semester oder ein Schuljahr. Für die USA sind mindestens drei Jahre Englisch genannt. Bei den Noten zählen Ausdauer und Lernwille.
              </p>
            </div>
          </section>

          <section className="grid items-center gap-6 lg:grid-cols-2">
            <div className="overflow-hidden rounded-3xl border border-[#E5E5E5]">
              <div className="aspect-[4/3]">
                <SiteImage photo={photos.suitcase} sizes="(max-width: 1024px) 100vw, 50vw" />
              </div>
            </div>
            <div>
              <h2 className="font-display text-3xl font-medium leading-tight tracking-[-0.03em]">Sicherheit</h2>
              <p className="mt-3 text-sm leading-relaxed">
                Gastfamilien werden geprüft. Am Flughafen sind Gastfamilie und Mentorin beschrieben. Die Mentorin bleibt die erste Ansprechperson.
              </p>
              <p className="mt-3 text-sm leading-relaxed">
                Für den Schüleraustausch ist eine Hotline rund um die Uhr genannt, dazu Kranken-, Unfall- und Haftpflichtschutz. Einen eigenen Ablauf für Krankheit oder Unfall veröffentlicht die Seite nicht.
              </p>
            </div>
          </section>
        </div>

        <section className="mt-14" aria-label="Drei Orientierungskarten">
          <div className="grid gap-4 md:grid-cols-3">
            <article className="rounded-3xl border border-[#E5E5E5] p-5 shadow-sm">
              <h2 className="text-lg font-medium">Persönlichkeit</h2>
              <p className="mt-3 text-sm leading-relaxed">
                Der Aufenthalt trainiert Selbstständigkeit, Mut, Kommunikation und Problemlösung im Alltag. Das ist kein Kurs mit Abschluss und keine festgelegte Veränderung.
              </p>
            </article>
            <article className="rounded-3xl border border-[#E5E5E5] p-5 shadow-sm">
              <h2 className="text-lg font-medium">Schulanerkennung</h2>
              <p className="mt-3 text-sm leading-relaxed">
                Ob Noten anerkannt werden, hängt von Bundesland, Schulform und Leistung ab. Eine Umrechnung ist nicht veröffentlicht. Sprich vor der Bewerbung mit der Schule.
              </p>
            </article>
            <article className="rounded-3xl border border-[#E5E5E5] p-5 shadow-sm">
              <h2 className="text-lg font-medium">Heimweh</h2>
              <p className="mt-3 text-sm leading-relaxed">
                Bei Heimweh ist die Mentorin der beschriebene Weg, danach die Hotline. Wie oft ihr telefoniert, steht nicht fest und gehört ins Gespräch.
              </p>
            </article>
          </div>
        </section>

        <UsaClassicFaq />

        <section className="mx-auto mt-14 max-w-3xl rounded-3xl border border-[#E5E5E5] bg-[#F4F4F6] px-5 py-10 text-center shadow-sm sm:px-10 sm:py-14">
          <h2 className="text-balance font-display text-[clamp(2rem,6vw,3.25rem)] font-medium leading-[1.05] tracking-[-0.03em]">
            Bereit für den nächsten Schritt?
          </h2>
          <p className="mt-3 text-sm leading-snug sm:text-base">Erstgespräch in Dresden oder online.</p>
          <a href="#beratung" className={`${button} mt-6 border border-[#111111] bg-[#111111] text-white`}>
            Erstgespräch
            <ArrowRight className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-1" aria-hidden />
          </a>
        </section>

        <section id="beratung" className="mx-auto mt-6 max-w-xl scroll-mt-28 rounded-3xl border border-[#E5E5E5] p-4 shadow-sm">
          <h2 className="text-lg font-medium leading-snug">Kostenfreies Beratungsgespräch anfragen – in Dresden oder online.</h2>
          <div className="mt-3">
            <ContactForm key={message} defaultTopic="Ausland" defaultMessage={message} notice="" />
          </div>
        </section>
      </article>
    </PageFrame>
  );
}
