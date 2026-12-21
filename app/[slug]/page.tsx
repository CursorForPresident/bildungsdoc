import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EditorialView } from "@/components/editorial-view";
import { editorialByHref, editorialPages } from "@/lib/editorial-pages";

type Params = { slug: string };

export function generateStaticParams() {
  return editorialPages
    .filter((page) => page.href.startsWith("/") && !page.href.slice(1).includes("/") && page.href !== "/podcast")
    .map((page) => ({ slug: page.href.slice(1) }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const page = editorialByHref(`/${slug}`);
  if (!page) return { title: "Seite" };
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: page.href },
    openGraph: { title: page.title, description: page.description, url: page.href },
  };
}

export default async function EditorialSlugPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const page = editorialByHref(`/${slug}`);
  if (!page) notFound();
  return <EditorialView page={page} />;
}
