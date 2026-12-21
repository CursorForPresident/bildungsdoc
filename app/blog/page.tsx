import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { EditableText } from "@/components/cms/editable-text";
import { PageFrame } from "@/components/page-frame";
import { canOptimizeImage } from "@/components/site-image";
import { formatBlogDate, readPostList } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Blog",
  description: "Texte von bildungsdoc® zu Ausland, Persönlichkeit und der Arbeitswelt von morgen.",
};

const PAGE_SIZE = 12;

export default async function BlogPage({ searchParams }: { searchParams: Promise<{ seite?: string }> }) {
  const params = await searchParams;
  const posts = (await readPostList()).filter((post) => post.published);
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
                  <Image src={post.image} alt="" width={320} height={180} sizes="176px" className="h-40 w-full rounded-3xl object-cover object-top sm:h-36" />
                ) : (
                  <img src={post.image} alt="" width={320} height={180} loading="lazy" decoding="async" className="h-40 w-full rounded-3xl object-cover object-top sm:h-36" />
                )
              ) : (
                <div />
              )}
              <div>
                <p className="text-xs tracking-[0.12em] text-muted-foreground">
                  {formatBlogDate(post.date)}
                  {" · "}
                  {post.category}
                </p>
                <h2 className="mt-3 font-display text-3xl font-medium tracking-[-0.03em]">
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">{post.summary}</p>
                <Link href={`/blog/${post.slug}`} className="mt-4 inline-flex min-h-11 items-center text-sm">
                  Artikel lesen
                </Link>
              </div>
            </article>
          ))}
          {posts.length === 0 ? <p className="text-sm text-muted-foreground">Noch keine Beiträge.</p> : null}
        </div>
        <div className="mt-12 flex items-center gap-4 text-sm">
          {current > 1 ? (
            <Link href={current === 2 ? "/blog" : `/blog?seite=${current - 1}`} className="inline-flex min-h-11 items-center">
              Zurück
            </Link>
          ) : null}
          <span className="text-muted-foreground">
            Seite {current} von {pages}
          </span>
          {current < pages ? (
            <Link href={`/blog?seite=${current + 1}`} className="inline-flex min-h-11 items-center">
              Weiter
            </Link>
          ) : null}
        </div>
      </div>
    </PageFrame>
  );
}
