import Link from "next/link";
import { EditableText } from "@/components/cms/editable-text";
import { PageFrame } from "@/components/page-frame";
import { FlowButton } from "@/components/ui/flow-button";
import type { EditorialPage } from "@/lib/editorial-pages";
import { editorialMenu } from "@/lib/editorial-pages";
import { brand } from "@/lib/site-content";
import { EventsBoard } from "@/components/cms/events-board";
import { readOverrides } from "@/lib/cms/store";

function keyOf(href: string) {
  return href.replace(/^\//, "").replace(/\//g, ".");
}

export async function EditorialView({ page }: { page: EditorialPage }) {
  const key = keyOf(page.href);
  const siblings = page.menu ? editorialMenu(page.menu).filter((item) => item.href !== page.href) : page.related;
  const events = page.href === "/veranstaltungen" ? (await readOverrides()).studio.events : undefined;

  return (
    <PageFrame>
      <article className="section-wrap py-12 md:py-16">
        <nav aria-label="Brotkrumen" className="flex flex-wrap gap-x-2 text-sm text-muted-foreground">
          <Link href="/" className="inline-flex min-h-11 items-center">
            Start
          </Link>
          {page.parent ? (
            <>
              <span aria-hidden className="inline-flex min-h-11 items-center">
                /
              </span>
              <Link href={page.parent.href} className="inline-flex min-h-11 items-center">
                {page.parent.label}
              </Link>
            </>
          ) : null}
        </nav>
        <EditableText
          cmsKey={`${key}.kicker`}
          value={page.kicker}
          label={`${page.title} Dachzeile`}
          as="p"
          className="mt-4 text-xs uppercase tracking-[0.18em] text-muted-foreground"
        />
        <EditableText
          cmsKey={`${key}.title`}
          value={page.title}
          label={`${page.title} Titel`}
          as="h1"
          multiline
          className="mt-3 max-w-[18ch] font-display text-[clamp(2.4rem,6vw,4.5rem)] leading-[1.02] tracking-[-0.03em]"
        />
        <EditableText
          cmsKey={`${key}.lead`}
          value={page.lead}
          label={`${page.title} Einleitung`}
          as="p"
          multiline
          className="mt-6 max-w-2xl text-lg leading-relaxed text-foreground/80"
        />
        <div className="mt-8 max-w-2xl space-y-4">
          {page.paragraphs.map((paragraph, index) => (
            <EditableText
              key={`${key}.p.${index}`}
              cmsKey={`${key}.p.${index}`}
              value={paragraph}
              label={`${page.title} Absatz ${index + 1}`}
              as="p"
              multiline
              className="text-base leading-relaxed"
            />
          ))}
        </div>
        {page.points.length > 0 ? (
          <ul className="mt-8 grid max-w-3xl gap-3 sm:grid-cols-2">
            {page.points.map((point, index) => (
              <li key={`${key}.point.${index}`}>
                <EditableText
                  cmsKey={`${key}.point.${index}`}
                  value={point}
                  label={`${page.title} Punkt ${index + 1}`}
                  as="p"
                  className="rounded-3xl bg-secondary px-4 py-4 text-sm leading-relaxed"
                />
              </li>
            ))}
          </ul>
        ) : null}
        {page.href === "/veranstaltungen" ? <EventsBoard events={events} /> : null}
        {page.listenHref ? (
          <p className="mt-8">
            <a href={page.listenHref} className="btn border border-border" target="_blank" rel="noopener noreferrer">
              Folgen anhören
            </a>
          </p>
        ) : null}
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <FlowButton href="/beratung" text={brand.ctaShort} className="w-full sm:w-auto" />
          {page.href === "/auslandsversicherungen" ? null : (
            <Link href="/auslandsversicherungen" className="btn border border-border">
              Auslandsversicherungen
            </Link>
          )}
        </div>
        {siblings.length > 0 ? (
          <nav aria-label="Weitere Seiten" className="mt-12 border-t border-border pt-8">
            <p className="text-xs tracking-[0.14em] text-muted-foreground">WEITER</p>
            <ul className="mt-3 flex flex-col">
              {siblings.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="inline-flex min-h-11 items-center text-base">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </article>
    </PageFrame>
  );
}
