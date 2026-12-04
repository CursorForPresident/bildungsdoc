import Link from "next/link";
import { SiteImage } from "@/components/site-image";
import { faq, statement } from "@/lib/site-content";

export function TestimonialsSection() {
  return (
    <section>
      <div className="section-wrap py-16 md:py-24">
        <p className="max-w-4xl font-display text-[clamp(1.7rem,3.4vw,2.7rem)] leading-[1.2] tracking-[-0.03em]">
          {statement.text}
        </p>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">{statement.aside}</p>
      </div>
      <div className="relative min-h-[52svh] w-full md:min-h-[64svh]">
        <SiteImage photo={statement.image} sizes="100vw" className="absolute inset-0" />
      </div>
      <div className="section-wrap py-16 md:py-24">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-[clamp(2rem,4vw,3.4rem)] leading-none tracking-[-0.03em]">Häufige Fragen.</h2>
          <Link href="/faq" className="hidden min-h-11 items-center text-sm md:inline-flex">
            Alle Fragen
          </Link>
        </div>
        <div className="mt-8 divide-y divide-border border-y border-border">
          {faq.slice(0, 5).map((item) => (
            <details key={item.question} className="group py-1">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-4 text-left text-lg font-medium">
                {item.question}
                <span aria-hidden className="text-muted-foreground group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="max-w-3xl pb-5 leading-relaxed text-foreground/75">{item.answer}</p>
            </details>
          ))}
        </div>
        <Link href="/faq" className="btn btn-solid mt-8 w-full md:hidden">
          Alle Fragen
        </Link>
      </div>
    </section>
  );
}
