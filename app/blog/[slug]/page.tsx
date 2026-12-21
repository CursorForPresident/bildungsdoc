import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogArticleCta, BlogRichText, cleanBlogText, splitBlogContent } from "@/components/blog-rich-text";
import { BlogShare } from "@/components/blog-share";
import { PageFrame } from "@/components/page-frame";
import { formatBlogDate, readPost } from "@/lib/blog";

function youtubeId(href: string) {
  try {
    const url = new URL(href);
    if (url.hostname === "youtu.be") return url.pathname.replace("/", "");
    if (url.hostname.includes("youtube.com")) return url.searchParams.get("v") || "";
  } catch {
    return "";
  }
  return "";
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await readPost(slug);
  if (!post?.published) return { title: "Blog" };
  return { title: post.title, description: post.summary };
}

export default async function BlogArticlePage({ params }: Props) {
  const { slug } = await params;
  const post = await readPost(slug);
  if (!post?.published) notFound();

  return (
    <PageFrame>
      <article className="section-wrap py-16 sm:py-24">
        <p className="text-xs tracking-[0.14em] text-muted-foreground">
          {formatBlogDate(post.date)} · {post.category}
        </p>
        <h1 className="mt-4 max-w-3xl font-display text-4xl font-medium tracking-[-0.03em] sm:text-5xl">{post.title}</h1>
        {post.summary ? <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">{post.summary}</p> : null}
        {post.image ? (
          <img src={post.image} alt="" width={1200} height={675} fetchPriority="high" decoding="async" className="mt-10 max-h-[28rem] w-full max-w-3xl rounded-3xl object-cover object-top" />
        ) : null}
        <div className="mt-10 max-w-2xl space-y-6">
          {post.blocks.map((block, index) => {
            if (block.kind === "heading") {
              const heading = cleanBlogText(block.text);
              if (!heading) return null;
              return (
                <h2 key={`${heading}-${index}`} className="pt-4 font-display text-2xl font-medium tracking-[-0.03em]">
                  {heading}
                </h2>
              );
            }
            if (block.kind === "image") {
              return (
                <figure key={`${block.url}-${index}`}>
                  <img src={block.url} alt={block.caption || ""} loading="lazy" decoding="async" className="w-full rounded-3xl object-cover object-top" />
                  {block.caption ? <figcaption className="mt-2 text-sm text-muted-foreground">{block.caption}</figcaption> : null}
                </figure>
              );
            }
            if (block.kind === "video") {
              const id = youtubeId(block.href);
              if (!id) return null;
              return (
                <div key={`${id}-${index}`} className="aspect-video overflow-hidden rounded-3xl">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${id}`}
                    title={post.title}
                    loading="lazy"
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              );
            }
            if (block.kind === "link") {
              const external = block.href.startsWith("http");
              return (
                <p key={`${block.href}-${index}`}>
                  <a
                    href={block.href}
                    className="inline-flex min-h-11 items-center rounded-full border border-primary bg-primary px-4 text-sm text-white"
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  >
                    {block.label}
                  </a>
                </p>
              );
            }
            return splitBlogContent(block.text).map((part, partIndex) => {
              if (part.kind === "video") {
                const id = youtubeId(part.value);
                if (!id) {
                  return <BlogRichText key={`${part.value}-${index}-${partIndex}`} text={part.value} />;
                }
                return (
                  <div key={`${id}-${index}-${partIndex}`} className="aspect-video overflow-hidden rounded-3xl">
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${id}`}
                      title={post.title}
                      loading="lazy"
                      className="h-full w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                );
              }
              return <BlogRichText key={`${part.value.slice(0, 24)}-${index}-${partIndex}`} text={part.value} />;
            });
          })}
          <BlogArticleCta />
        </div>
        <BlogShare />
      </article>
    </PageFrame>
  );
}
