import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CmsPageGate } from "@/components/cms-page-gate";
import { CmsPageView } from "@/components/cms-page-view";
import { EditorialView } from "@/components/editorial-view";
import { isAdminAuthenticated } from "@/lib/cms/auth";
import { sitePageBySlug, sitePageIsLive } from "@/lib/cms/publish";
import { readOverrides } from "@/lib/cms/store";
import { editorialByHref, editorialPages } from "@/lib/editorial-pages";
import { expandVariables } from "@/lib/cms/variables";

type Params = { slug: string };

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const dynamicParams = true;

export function generateStaticParams() {
  return editorialPages
    .filter((page) => page.href.startsWith("/") && !page.href.slice(1).includes("/") && page.href !== "/podcast")
    .map((page) => ({ slug: page.href.slice(1) }));
}

async function customPage(slug: string) {
  return sitePageBySlug((await readOverrides()).sitePages, slug);
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const page = editorialByHref(`/${slug}`);
  if (page) {
    const overrides = await readOverrides();
    const meta = overrides.studio.pageMeta[slug];
    return {
      title: page.title,
      description: page.description,
      alternates: { canonical: page.href },
      openGraph: { title: page.title, description: page.description, url: page.href },
      robots: meta?.noindex ? { index: false, follow: false } : undefined,
    };
  }
  const overrides = await readOverrides();
  const custom = sitePageBySlug(overrides.sitePages, slug);
  if (!custom) return { title: "Seite nicht gefunden", robots: { index: false, follow: false } };
  if (!sitePageIsLive(custom) && !(await isAdminAuthenticated())) {
    return { title: "Seite nicht gefunden", robots: { index: false, follow: false } };
  }
  const title = expandVariables(custom.seoTitle || custom.title, overrides.studio.variables);
  const description = expandVariables(custom.seoDescription || custom.lead || custom.title, overrides.studio.variables);
  return {
    title,
    description,
    alternates: { canonical: `/${custom.slug}` },
    openGraph: { title, description, url: `/${custom.slug}` },
    robots: !sitePageIsLive(custom) || custom.noindex ? { index: false, follow: false } : undefined,
  };
}

export default async function EditorialSlugPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  if (!slug || slug.includes(".")) notFound();
  const page = editorialByHref(`/${slug}`);
  if (page) return <EditorialView page={page} />;
  const custom = await customPage(slug);
  const admin = await isAdminAuthenticated();
  if (!custom) {
    if (admin) return <CmsPageGate slug={slug} />;
    notFound();
  }
  if (!sitePageIsLive(custom) && !admin) notFound();
  return <CmsPageView page={custom} />;
}
