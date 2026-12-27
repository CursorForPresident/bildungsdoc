import type { Metadata } from "next";
import Link from "next/link";
import { EditableText } from "@/components/cms/editable-text";
import { PageFrame } from "@/components/page-frame";
import { readPublicPostList } from "@/lib/blog";
import { readOverrides } from "@/lib/cms/store";
import { editorialPages } from "@/lib/editorial-pages";
import { readPublicFaqs } from "@/lib/faq-store";
import { programs } from "@/lib/site-content";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Suche",
  description: "Programme, Fragen und Blogbeiträge von bildungsdoc durchsuchen.",
  alternates: { canonical: "/suche" },
  openGraph: {
    title: "Suche",
    description: "Programme, Fragen und Blogbeiträge von bildungsdoc durchsuchen.",
    url: "/suche",
  },
};

function matches(query: string, ...parts: string[]) {
  const haystack = parts.join(" ").toLowerCase();
  return haystack.includes(query);
}

export default async function SuchePage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const params = await searchParams;
  const query = (params.q ?? "").trim().toLowerCase();
  const [faqs, posts, overrides] = await Promise.all([readPublicFaqs(), readPublicPostList(), readOverrides()]);

  const programHits = query
    ? programs.filter((program) => matches(query, program.title, program.summary, program.nav)).slice(0, 8)
    : [];
  const pageHits = query
    ? [
        ...editorialPages.filter((page) => matches(query, page.title, page.lead, page.description)),
        ...overrides.sitePages
          .filter((page) => page.published && !page.noindex && matches(query, page.title, page.lead))
          .map((page) => ({ href: `/${page.slug}`, title: page.title, lead: page.lead })),
      ].slice(0, 8)
    : [];
  const faqHits = query ? faqs.filter((item) => matches(query, item.question, item.answer)).slice(0, 8) : [];
  const blogHits = query
    ? posts.filter((post) => matches(query, post.title, post.summary, post.category)).slice(0, 8)
    : [];

  return (
    <PageFrame>
      <div className="section-wrap py-12 md:py-16">
        <EditableText cmsKey="suche.eyebrow" value="Suche" label="Suche Eyebrow" as="p" className="text-xs uppercase tracking-[0.18em] text-muted-foreground" />
        <EditableText cmsKey="suche.title" value="Seite durchsuchen" label="Suche Titel" as="h1" className="mt-4 font-display text-[clamp(2.4rem,6vw,4.2rem)] leading-[1.02] tracking-[-0.03em]" />
        <form action="/suche" method="get" className="mt-8 flex max-w-xl flex-col gap-3 sm:flex-row">
          <label className="sr-only" htmlFor="suche-q">
            Suchbegriff
          </label>
          <input
            id="suche-q"
            name="q"
            defaultValue={params.q ?? ""}
            placeholder="Zum Beispiel Gastfamilie, High School, Förderung"
            className="min-h-11 flex-1 rounded-2xl bg-secondary px-4"
          />
          <button type="submit" className="inline-flex min-h-11 items-center justify-center rounded-full border border-border px-5 text-sm">
            Suchen
          </button>
        </form>

        {query ? (
          <div className="mt-10 grid gap-10">
            <ResultGroup title="Programme" items={programHits.map((item) => ({ href: `/programme/${item.slug}`, title: item.title, text: item.summary }))} />
            <ResultGroup title="Seiten" items={pageHits.map((item) => ({ href: item.href, title: item.title, text: item.lead }))} />
            <ResultGroup title="Fragen" items={faqHits.map((item) => ({ href: "/faq", title: item.question, text: item.answer }))} />
            <ResultGroup title="Blog" items={blogHits.map((item) => ({ href: `/blog/${item.slug}`, title: item.title, text: item.summary }))} />
            {programHits.length + pageHits.length + faqHits.length + blogHits.length === 0 ? (
              <EditableText
                cmsKey="suche.empty"
                value="Keine Treffer. Andere Wörter versuchen oder direkt einen Termin anfragen."
                label="Suche ohne Treffer"
                as="p"
                className="text-sm text-muted-foreground"
              />
            ) : null}
          </div>
        ) : (
          <EditableText
            cmsKey="suche.lead"
            value="Die Suche findet Programme, redaktionelle Seiten, Fragen und Blogbeiträge."
            label="Suche Einleitung"
            as="p"
            multiline
            className="mt-8 max-w-2xl text-sm leading-relaxed text-muted-foreground"
          />
        )}
      </div>
    </PageFrame>
  );
}

function ResultGroup({ title, items }: { title: string; items: { href: string; title: string; text: string }[] }) {
  if (items.length === 0) return null;
  return (
    <section>
      <h2 className="font-display text-2xl font-medium tracking-[-0.03em]">{title}</h2>
      <ul className="mt-4 divide-y divide-border border-y border-border">
        {items.map((item) => (
          <li key={`${item.href}-${item.title}`} className="py-4">
            <Link href={item.href} className="font-medium underline-offset-4 hover:underline">
              {item.title}
            </Link>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">{item.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
