"use client";

import Link from "next/link";
import { EditableCta } from "@/components/cms/editable-cta";
import { EditableImage } from "@/components/cms/editable-image";
import { EditableText } from "@/components/cms/editable-text";
import { formatBlogDate } from "@/lib/blog-format";
import type { BlogPost } from "@/lib/blog";

export function BlogListCard({ post }: { post: Pick<BlogPost, "slug" | "title" | "summary" | "category" | "date" | "image"> }) {
  const prefix = `blog.${post.slug}`;
  const photo = post.image
    ? { src: post.image, alt: post.title, width: 320, height: 180, position: "top", source: "local" as const }
    : null;

  return (
    <article className="grid gap-6 border-t border-border pt-8 sm:grid-cols-[11rem_1fr] sm:gap-10">
      {photo ? (
        <div className="relative h-40 w-full overflow-hidden rounded-3xl sm:h-36">
          <EditableImage cmsKey={`${prefix}.image`} photo={photo} label={`${post.title} Bild`} sizes="176px" className="absolute inset-0" />
        </div>
      ) : (
        <div />
      )}
      <div>
        <p className="text-sm font-medium tracking-[0.04em] text-foreground/80">
          <EditableText cmsKey={`${prefix}.date`} value={formatBlogDate(post.date)} label="Blog Datum" as="span" />
          {" · "}
          <EditableText cmsKey={`${prefix}.category`} value={post.category} label="Blog Rubrik" as="span" />
        </p>
        <h2 className="mt-3 font-display text-3xl font-medium tracking-[-0.03em]">
          <Link href={`/blog/${post.slug}`}>
            <EditableText cmsKey={`${prefix}.title`} value={post.title} label="Blog Titel" as="span" />
          </Link>
        </h2>
        <EditableText cmsKey={`${prefix}.summary`} value={post.summary} label="Blog Vorspann" as="p" multiline className="mt-4 w-full text-sm leading-relaxed text-muted-foreground" />
        <EditableCta cmsKey="blog.read" href={`/blog/${post.slug}`} label="Artikel lesen" className="btn btn-solid mt-4 inline-flex w-full sm:w-auto" />
      </div>
    </article>
  );
}
