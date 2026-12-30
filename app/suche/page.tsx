import type { Metadata } from "next";
import Link from "next/link";
import { EditableText } from "@/components/cms/editable-text";
import { SearchForm } from "@/components/search-form";
import { PageFrame } from "@/components/page-frame";
import { readPublicPostList } from "@/lib/blog";
import { applyText, readOverrides } from "@/lib/cms/store";
import { editorialPages } from "@/lib/editorial-pages";
import { readPublicFaqs } from "@/lib/faq-store";
import { programs } from "@/lib/site-content";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  const { resolvePageMetadata } = await import("@/lib/page-meta");
  return resolvePageMetadata("/suche", "Suche auf bildungsdoc", "Programme, Fragen und Blogbeiträge von bildungsdoc durchsuchen.", {
    noindex: true,
  });
}

function matches(query: string, ...parts: string[]) {
  const haystack = parts.join(" ").toLowerCase();
  return haystack.includes(query);
}

export default async function SuchePage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const params = await searchParams;
  const query = (params.q ?? "").trim().toLowerCase();
  const [faqs, posts, overrides] = await Promise.all([readPublicFaqs(), readPublicPostList(), readOverrides()]);

  const livePrograms = programs.map((program) => ({
    ...program,
    title: applyText(overrides, `program.${program.slug}.title`, program.title),
    summary: applyText(overrides, `program.${program.slug}.summary`, program.summary),
  }));
  const programHits = query
    ? livePrograms.filter((program) => matches(query, program.title, program.summary, program.nav)).slice(0, 8)
    : [];
  const pageHits = query
    ? [
        ...editorialPages
          .map((page) => {
            const key = page.href.replace(/^\//, "").replace(/\//g, ".");
            return {
              href: page.href,
              title: applyText(overrides, `${key}.title`, page.title),
              lead: applyText(overrides, `${key}.lead`, page.lead),
              description: page.description,
              titleKey: `${key}.title`,
              textKey: `${key}.lead`,
            };
          })
          .filter((page) => matches(query, page.title, page.lead, page.description)),
        ...overrides.sitePages
          .filter((page) => page.published && !page.noindex && matches(query, page.title, page.lead))
          .map((page) => ({ href: `/${page.slug}`, title: page.title, lead: page.lead, titleKey: `site.${page.slug}.title`, textKey: `site.${page.slug}.lead` })),
      ].slice(0, 8)
    : [];
  const liveFaqs = faqs.map((item) => ({
    ...item,
    question: applyText(overrides, `faq.item.${item.id}.q`, item.question),
    answer: applyText(overrides, `faq.item.${item.id}.a`, item.answer),
  }));
  const faqHits = query ? liveFaqs.filter((item) => matches(query, item.question, item.answer)).slice(0, 8) : [];
  const livePosts = posts.map((post) => ({
    ...post,
    title: applyText(overrides, `blog.${post.slug}.title`, post.title),
    summary: applyText(overrides, `blog.${post.slug}.summary`, post.summary),
    category: applyText(overrides, `blog.${post.slug}.category`, post.category),
  }));
  const blogHits = query
    ? livePosts.filter((post) => matches(query, post.title, post.summary, post.category)).slice(0, 8)
    : [];

  return (
    <PageFrame>
      <div className="section-wrap py-12 md:py-16">
        <EditableText cmsKey="suche.eyebrow" value="Suche" label="Suche Eyebrow" as="p" className="text-xs uppercase tracking-[0.18em] text-muted-foreground" />
        <EditableText cmsKey="suche.title" value="Seite durchsuchen" label="Suche Titel" as="h1" className="mt-4 font-display text-[clamp(2.4rem,6vw,4.2rem)] leading-[1.02] tracking-[-0.03em]" />
        <SearchForm defaultValue={params.q ?? ""} />

        {query ? (
          <div className="mt-10 grid gap-10">
            <ResultGroup cmsKey="suche.group.programs" title="Programme" items={programHits.map((item) => ({ href: `/programme/${item.slug}`, title: item.title, text: item.summary, titleKey: `program.${item.slug}.title`, textKey: `program.${item.slug}.summary` }))} />
            <ResultGroup cmsKey="suche.group.pages" title="Seiten" items={pageHits.map((item) => ({ href: item.href, title: item.title, text: item.lead, titleKey: item.titleKey, textKey: item.textKey }))} />
            <ResultGroup cmsKey="suche.group.faq" title="Fragen" items={faqHits.map((item) => ({ href: "/faq", title: item.question, text: item.answer, titleKey: `faq.item.${item.id}.q`, textKey: `faq.item.${item.id}.a` }))} />
            <ResultGroup cmsKey="suche.group.blog" title="Blog" items={blogHits.map((item) => ({ href: `/blog/${item.slug}`, title: item.title, text: item.summary, titleKey: `blog.${item.slug}.title`, textKey: `blog.${item.slug}.summary` }))} />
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

function ResultGroup({ cmsKey, title, items }: { cmsKey: string; title: string; items: { href: string; title: string; text: string; titleKey: string; textKey: string }[] }) {
  if (items.length === 0) return null;
  return (
    <section>
      <EditableText cmsKey={cmsKey} value={title} label={`Suche ${title}`} as="h2" className="font-display text-2xl font-medium tracking-[-0.03em]" />
      <ul className="mt-4 divide-y divide-border border-y border-border">
        {items.map((item) => (
          <li key={`${item.href}-${item.title}`} className="py-4">
            <Link href={item.href} className="font-medium underline-offset-4 hover:underline">
              <EditableText cmsKey={item.titleKey} value={item.title} label="Suchtreffer Titel" as="span" />
            </Link>
            <EditableText cmsKey={item.textKey} value={item.text} label="Suchtreffer Text" as="p" multiline className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground" />
          </li>
        ))}
      </ul>
    </section>
  );
}
