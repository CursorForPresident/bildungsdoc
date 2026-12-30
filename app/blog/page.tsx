import type { Metadata } from "next";
import { BlogListCard } from "@/components/blog-list-card";
import { EditableCta } from "@/components/cms/editable-cta";
import { EditableText } from "@/components/cms/editable-text";
import { PageFrame } from "@/components/page-frame";
import { readPublicPostList } from "@/lib/blog";
import { resolvePageMetadata } from "@/lib/page-meta";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  return resolvePageMetadata(
    "/blog",
    "Blog",
    "Texte von bildungsdoc® zu Ausland, Persönlichkeit und der Arbeitswelt von morgen.",
  );
}

const PAGE_SIZE = 12;

export default async function BlogPage({ searchParams }: { searchParams: Promise<{ seite?: string }> }) {
  const params = await searchParams;
  const posts = await readPublicPostList();
  const pages = Math.max(1, Math.ceil(posts.length / PAGE_SIZE));
  const current = Math.min(pages, Math.max(1, Number(params.seite) || 1));
  const visible = posts.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  return (
    <PageFrame>
      <div className="section-wrap py-16 sm:py-24">
        <EditableText cmsKey="blog.eyebrow" value="Blog" label="Blog Eyebrow" as="p" className="text-xs tracking-[0.14em] text-muted-foreground" />
        <EditableText cmsKey="blog.title" value="Ausland, Persönlichkeit, Arbeitswelt von morgen" label="Blog Titel" as="h1" multiline className="mt-3 w-full font-display text-4xl font-medium tracking-[-0.03em] sm:text-5xl" />
        <div className="mt-14 grid gap-12">
          {visible.map((post) => (
            <BlogListCard key={post.slug} post={post} />
          ))}
          {posts.length === 0 ? (
            <EditableText cmsKey="blog.empty" value="Noch keine Beiträge." label="Blog leer" as="p" className="text-sm text-muted-foreground" />
          ) : null}
        </div>
        <div className="mt-12 flex flex-wrap items-center gap-3">
          {current > 1 ? (
            <EditableCta cmsKey="blog.prev" href={current === 2 ? "/blog" : `/blog?seite=${current - 1}`} label="Zurück" className="btn border border-border" />
          ) : (
            <span className="btn border border-border opacity-40" aria-disabled="true">
              <EditableText cmsKey="blog.prev" value="Zurück" label="Blog zurück" as="span" />
            </span>
          )}
          <span className="inline-flex min-h-11 items-center rounded-full bg-secondary px-4 text-sm font-medium">
            <EditableText cmsKey="blog.pageLabel" value="Seite" label="Blog Seite" as="span" /> {current} <EditableText cmsKey="blog.pageOf" value="von" label="Blog von" as="span" /> {pages}
          </span>
          {current < pages ? (
            <EditableCta cmsKey="blog.next" href={`/blog?seite=${current + 1}`} label="Weiter" className="btn btn-solid" />
          ) : (
            <span className="btn btn-solid opacity-40" aria-disabled="true">
              <EditableText cmsKey="blog.next" value="Weiter" label="Blog weiter" as="span" />
            </span>
          )}
        </div>
      </div>
    </PageFrame>
  );
}
