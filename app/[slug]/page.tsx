import type { Metadata } from "next";
import { CmsPageGate } from "@/components/cms-page-gate";
import { CmsPageView } from "@/components/cms-page-view";
import { EditorialView } from "@/components/editorial-view";
import { readOverrides } from "@/lib/cms/store";
import { sitePageBySlug } from "@/lib/cms/site-pages";
import { editorialByHref, editorialPages } from "@/lib/editorial-pages";

type Params = { slug: string };

export const dynamicParams = true;

export function generateStaticParams() {
  return editorialPages
    .filter((page) => page.href.startsWith("/") && !page.href.slice(1).includes("/") && page.href !== "/podcast")
    .map((page) => ({ slug: page.href.slice(1) }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const page = editorialByHref(`/${slug}`);
  if (page) {
    return {
      title: page.title,
      description: page.description,
      alternates: { canonical: page.href },
      openGraph: { title: page.title, description: page.description, url: page.href },
    };
  }
  const custom = sitePageBySlug((await readOverrides()).sitePages, slug);
  if (!custom?.published) return { title: "Seite" };
  return {
    title: custom.title,
    description: custom.lead || custom.title,
    alternates: { canonical: `/${custom.slug}` },
    openGraph: { title: custom.title, description: custom.lead || custom.title, url: `/${custom.slug}` },
  };
}

export default async function EditorialSlugPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const page = editorialByHref(`/${slug}`);
  if (page) return <EditorialView page={page} />;
  const custom = sitePageBySlug((await readOverrides()).sitePages, slug);
  if (custom?.published) return <CmsPageView page={custom} />;
  return <CmsPageGate slug={slug} />;
}
