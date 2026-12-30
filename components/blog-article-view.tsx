"use client";

import dynamic from "next/dynamic";
import { BlogArticleCta, BlogRichText, cleanBlogText, splitBlogContent } from "@/components/blog-rich-text";
import { BlogShare } from "@/components/blog-share";
import { EditableCta } from "@/components/cms/editable-cta";
import { EditableImage } from "@/components/cms/editable-image";
import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";

const FieldShell = dynamic(() => import("@/components/cms/field-shell").then((mod) => mod.FieldShell), { ssr: false });
import type { BlogPost } from "@/lib/blog";
import { formatBlogDate } from "@/lib/blog-format";
import { readingTimeMinutes, tocFromHeadings } from "@/lib/cms/reading";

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

export function BlogArticleView({ post }: { post: BlogPost }) {
  const cms = useCmsOptional();
  const prefix = `blog.${post.slug}`;
  const title = cms?.text(`${prefix}.title`, post.title) ?? post.title;
  const image = cms?.image(`${prefix}.image`, post.image) ?? post.image;
  const headings = post.blocks.flatMap((block, index) => {
    if (block.kind !== "heading") return [];
    const heading = cleanBlogText(block.text);
    return heading ? [cms?.text(`${prefix}.block.${index}`, heading) ?? heading] : [];
  });
  const toc = tocFromHeadings(headings);
  const minutes = readingTimeMinutes([post.title, post.summary, ...post.paragraphs, ...post.blocks.map((block) => ("text" in block ? block.text : ""))].join(" "));

  return (
    <article className="section-wrap py-16 sm:py-24">
      <p className="text-xs tracking-[0.08em] text-muted-foreground">
        <EditableText cmsKey={`${prefix}.date`} value={formatBlogDate(post.date)} label="Blog Datum" as="span" /> ·{" "}
        <EditableText cmsKey={`${prefix}.category`} value={post.category} label="Blog Rubrik" as="span" />
        {" · "}
        {minutes} <EditableText cmsKey="blog.readingTime" value="Min. Lesezeit" label="Blog Lesezeit" as="span" />
      </p>
      {toc.length > 1 ? (
        <nav className="mt-6 max-w-2xl rounded-3xl border border-border p-4" aria-label="Inhalt">
          <EditableText cmsKey="blog.toc" value="Inhalt" label="Blog Inhalt" as="p" className="text-sm font-medium" />
          <ol className="mt-2 grid gap-1 text-sm">
            {toc.map((item, tocIndex) => (
              <li key={item.id}>
                <a href={`#${item.id}`} className="underline">
                  <EditableText cmsKey={`${prefix}.toc.${tocIndex}`} value={item.text} label={`Inhalt ${tocIndex + 1}`} as="span" />
                </a>
              </li>
            ))}
          </ol>
        </nav>
      ) : null}
      <EditableText cmsKey={`${prefix}.title`} value={post.title} label="Blog Titel" as="h1" multiline className="mt-4 w-full font-display text-4xl font-medium tracking-[-0.03em] sm:text-5xl" />
      {post.summary ? (
        <EditableText cmsKey={`${prefix}.summary`} value={post.summary} label="Blog Vorspann" as="p" multiline className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground" />
      ) : null}
      {image ? (
        <div className="relative mt-10 aspect-[16/9] max-h-[28rem] w-full overflow-hidden rounded-3xl">
          <EditableImage
            cmsKey={`${prefix}.image`}
            photo={{ src: image, alt: post.title, width: 1200, height: 675, position: "top", source: "local" }}
            label="Blog Bild"
            sizes="(max-width: 768px) 100vw, 768px"
            className="absolute inset-0"
          />
        </div>
      ) : null}
      <div className="mt-10 max-w-2xl space-y-6">
        {post.blocks.map((block, index) => {
          if (block.kind === "heading") {
            const heading = cleanBlogText(block.text);
            if (!heading) return null;
            const tocId = toc.find((item) => item.text === heading)?.id;
            return (
              <div key={`${heading}-${index}`} id={tocId}>
                <EditableText
                  cmsKey={`${prefix}.block.${index}`}
                  value={heading}
                  label={`Zwischenüberschrift ${index + 1}`}
                  as="h2"
                  className="pt-4 font-display text-2xl font-medium tracking-[-0.03em]"
                />
              </div>
            );
          }
          if (block.kind === "image") {
            return (
              <figure key={`${block.url}-${index}`}>
                <div className="relative aspect-[16/9] overflow-hidden rounded-3xl">
                  <EditableImage
                    cmsKey={`${prefix}.blockImage.${index}`}
                    photo={{ src: block.url, alt: block.caption || post.title, width: 1200, height: 675, position: "center", source: "local" }}
                    label={`Blog Bild ${index + 1}`}
                    sizes="(max-width: 768px) 100vw, 672px"
                    className="absolute inset-0"
                  />
                </div>
                {block.caption || cms?.editMode ? (
                  <EditableText cmsKey={`${prefix}.caption.${index}`} value={block.caption || ""} label={`Bildunterschrift ${index + 1}`} as="p" className="mt-2 text-sm text-muted-foreground" />
                ) : null}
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
                  title={title}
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
                <EditableCta
                  cmsKey={`${prefix}.link.${index}`}
                  href={block.href}
                  label={block.label}
                  external={external}
                  className="inline-flex min-h-11 items-center rounded-full border border-primary bg-primary px-4 text-sm text-white"
                />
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
                    title={title}
                    loading="lazy"
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              );
            }
            const cmsKey = `${prefix}.text.${index}.${partIndex}`;
            const shown = cms?.text(cmsKey, part.value) ?? part.value;
            if (!cms?.editMode) {
              return <BlogRichText key={`${part.value.slice(0, 24)}-${index}-${partIndex}`} text={shown} />;
            }
            return (
              <FieldShell
                key={`${part.value.slice(0, 24)}-${index}-${partIndex}`}
                label={`Absatz ${index + 1}`}
                fieldKey={cmsKey}
                kind="text"
                value={shown}
                fallback={part.value}
                multiline
                styleValue={cms.style(cmsKey)}
                onChange={(next) => cms.setText(cmsKey, next)}
                onStyleChange={(next) => cms.setStyle(cmsKey, next)}
                className="relative z-10 block w-full"
              >
                <BlogRichText text={shown} />
              </FieldShell>
            );
          });
        })}
        <BlogArticleCta />
      </div>
      <BlogShare />
    </article>
  );
}
