import Link from "next/link";
import { Fold } from "@/components/fold";
import { RevealGroup, RevealItem } from "@/components/reveal";
import { SiteImage } from "@/components/site-image";
import { faq, statement } from "@/lib/site-content";

const visibleStatement = [
  "Ein Auslandsaufenthalt ist mehr als eine Reise.",
  "Junge Menschen entdecken ihre Stärken, gewinnen Selbstvertrauen und wachsen über sich hinaus.",
];

const foldedStatement = [
  "Auch die Familie wächst daran. Der Zusammenhalt wird stärker.",
  "Gemeinsam finden wir das passende Programm, ganz ohne Entscheidungsdruck.",
];

export function TestimonialsSection() {
  return (
    <section>
      <div className="section-wrap section-space">
        <RevealGroup>
          <RevealItem index={0}>
            <p className="max-w-4xl font-display text-[clamp(1.7rem,3.4vw,2.7rem)] leading-[1.2] tracking-[-0.03em]">
              {visibleStatement[0]} {visibleStatement[1]}
            </p>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">{statement.aside}</p>
            <Fold title="Für die Familie">
              <p className="max-w-3xl leading-relaxed text-foreground/75">{foldedStatement.join(" ")}</p>
            </Fold>
          </RevealItem>
        </RevealGroup>
      </div>
      <div className="relative min-h-[52svh] w-full md:min-h-[64svh]">
        <SiteImage photo={statement.image} sizes="100vw" className="absolute inset-0" />
      </div>
      <div className="section-wrap section-space">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-[clamp(2rem,4vw,3.4rem)] leading-none tracking-[-0.03em]">Häufige Fragen.</h2>
          <Link href="/faq" className="nav-link hidden min-h-11 items-center text-sm md:inline-flex">
            Alle Fragen
          </Link>
        </div>
        <div className="mt-6 divide-y divide-border border-y border-border">
          {faq.slice(0, 5).map((item) => (
            <Fold key={item.question} title={item.question}>
              <p className="max-w-3xl leading-relaxed text-foreground/75">{item.answer}</p>
            </Fold>
          ))}
        </div>
        <Link href="/faq" className="btn btn-solid mt-8 w-full md:hidden">
          Alle Fragen
        </Link>
      </div>
    </section>
  );
}
