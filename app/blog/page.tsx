import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { EditableText } from "@/components/cms/editable-text";
import { PageFrame } from "@/components/page-frame";
import { canOptimizeImage } from "@/components/site-image";
import { formatBlogDate, readPublicPostList } from "@/lib/blog";
import { publicPageMetadata } from "@/lib/page-meta";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = publicPageMetadata(
  "Blog",
  "Texte von bildungsdoc® zu Ausland, Persönlichkeit und der Arbeitswelt von morgen.",
  "/blog",
);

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
        <EditableText cmsKey="blog.title" value="Ausland, Persönlichkeit, Arbeitswelt von morgen" label="Blog Titel" as="h1" multiline className="mt-3 max-w-3xl font-display text-4xl font-medium tracking-[-0.03em] sm:text-5xl" />
        <div className="mt-14 grid gap-12">
          {visible.map((post) => (
            <article key={post.slug} className="grid gap-6 border-t border-border pt-8 sm:grid-cols-[11rem_1fr] sm:gap-10">
              {post.image ? (
                canOptimizeImage(post.image) ? (
                  <Image src={post.image} alt={post.title} width={320} height={180} sizes="176px" className="h-40 w-full rounded-3xl object-cover object-top sm:h-36" />
                ) : (
                  <img src={post.image} alt={post.title} width={320} height={180} loading="lazy" decoding="async" className="h-40 w-full rounded-3xl object-cover object-top sm:h-36" />
                )
              ) : (
                <div />
              )}
              <div>
                <p className="text-sm font-medium tracking-[0.04em] text-foreground/80">
                  {formatBlogDate(post.date)}
                  {" · "}
                  {post.category}
                </p>
                <h2 className="mt-3 font-display text-3xl font-medium tracking-[-0.03em]">
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">{post.summary}</p>
                <Link href={`/blog/${post.slug}`} className="btn btn-solid mt-4 inline-flex w-full sm:w-auto">
                  Artikel lesen
                </Link>
              </div>
            </article>
          ))}
          {posts.length === 0 ? <p className="text-sm text-muted-foreground">Noch keine Beiträge.</p> : null}
        </div>
        <div className="mt-12 flex flex-wrap items-center gap-3">
          {current > 1 ? (
            <Link href={current === 2 ? "/blog" : `/blog?seite=${current - 1}`} className="btn border border-border">
              Zurück
            </Link>
          ) : (
            <span className="btn border border-border opacity-40" aria-disabled="true">
              Zurück
            </span>
          )}
          <span className="inline-flex min-h-11 items-center rounded-full bg-secondary px-4 text-sm font-medium">
            Seite {current} von {pages}
          </span>
          {current < pages ? (
            <Link href={`/blog?seite=${current + 1}`} className="btn btn-solid">
              Weiter
            </Link>
          ) : (
            <span className="btn btn-solid opacity-40" aria-disabled="true">
              Weiter
            </span>
          )}
        </div>
      </div>
    </PageFrame>
  );
}
