import Link from "next/link";
import { SiteImage } from "@/components/site-image";
import { cardLines, type Program } from "@/lib/site-content";

export function programColumns(count: number) {
  if (count > 0 && count % 4 === 0) return "grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4";
  if (count > 0 && count % 3 === 0) return "grid-cols-1 gap-4 lg:grid-cols-3";
  if (count > 0 && count % 2 === 0) return "grid-cols-1 gap-4 sm:grid-cols-2";
  return "grid-cols-1 gap-4";
}

export function isWideProgramGrid(count: number) {
  return count % 2 !== 0 && count % 3 !== 0 && count % 4 !== 0;
}

export function ProgramCard({ program, wide = false }: { program: Program; wide?: boolean }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-3xl bg-secondary">
      <Link
        href={`/programme/${program.slug}`}
        className={`card-link group flex h-full min-w-0 flex-1 overflow-hidden ${
          wide ? "flex-col md:flex-row" : "flex-col"
        }`}
      >
        <div
          className={`relative overflow-hidden ${
            wide ? "aspect-[4/3] md:aspect-auto md:min-h-52 md:w-[38%] md:shrink-0" : "aspect-[4/3]"
          }`}
        >
          <SiteImage
            photo={program.image}
            className="card-media absolute inset-0"
            sizes={wide ? "(max-width: 768px) 100vw, 28vw" : "(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"}
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 p-5">
          <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">{program.kicker}</p>
          <h3 className="text-xl font-medium leading-snug">{program.title}</h3>
          <p className="text-sm leading-relaxed text-foreground/75">{cardLines[program.slug]}</p>
          {program.slug === "usa-classic" ? (
            <p className="text-sm font-medium">Empfohlener Weg im Schüleraustausch</p>
          ) : null}
        </div>
      </Link>
      {program.slug === "schueleraustausch" || program.slug === "auslandsjahr" ? (
        <div className="px-5 pb-2">
          <Link href="/programme/usa-classic" className="nav-link inline-flex min-h-11 items-center text-sm font-medium">
            {program.slug === "auslandsjahr" ? "Während der Schulzeit: USA Classic" : "Empfohlen: USA Classic"}
          </Link>
        </div>
      ) : null}
    </article>
  );
}
