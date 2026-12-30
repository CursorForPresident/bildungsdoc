import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogArticleView } from "@/components/blog-article-view";
import { PageFrame } from "@/components/page-frame";
import { isPublicBlogPost, readPost } from "@/lib/blog";
import { resolvePageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await readPost(slug);
  if (!post?.published) return { title: "Seite nicht gefunden", robots: { index: false, follow: false } };
  const meta = await resolvePageMetadata(`/blog/${post.slug}`, post.title, post.summary, {
    image: post.image || undefined,
    type: "article",
    noindex: post.noindex || !isPublicBlogPost(post),
  });
  return meta;
}

export default async function BlogArticlePage({ params }: Props) {
  const { slug } = await params;
  const post = await readPost(slug);
  if (!post?.published) notFound();

  return (
    <PageFrame>
      <BlogArticleView post={post} />
    </PageFrame>
  );
}
