import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogArticleView } from "@/components/blog-article-view";
import { PageFrame } from "@/components/page-frame";
import { readPost } from "@/lib/blog";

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
      <BlogArticleView post={post} />
    </PageFrame>
  );
}
