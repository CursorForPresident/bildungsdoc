import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EditorialView } from "@/components/editorial-view";
import { editorialByHref, editorialPages } from "@/lib/editorial-pages";

type Params = { slug: string };

export function generateStaticParams() {
  return editorialPages
    .filter((page) => page.href.startsWith("/katalog/") && page.href !== "/katalog")
    .map((page) => ({ slug: page.href.slice("/katalog/".length) }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const page = editorialByHref(`/katalog/${slug}`);
  if (!page) return { title: "Seite nicht gefunden", robots: { index: false, follow: false } };
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: page.href },
    openGraph: { title: page.title, description: page.description, url: page.href },
  };
}

export default async function CatalogChapterPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const page = editorialByHref(`/katalog/${slug}`);
  if (!page) notFound();
  return <EditorialView page={page} />;
}
