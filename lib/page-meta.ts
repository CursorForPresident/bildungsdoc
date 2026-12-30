import type { Metadata } from "next";
import { readOverrides } from "@/lib/cms/store";
import { DEFAULT_GEO, defaultSeoForPath, emptyPageSeo, geoRegionCode, seoKeyFromPath } from "@/lib/cms/page-seo";
import { sitePageBySlug } from "@/lib/cms/publish";
import { brand, catalog } from "@/lib/site-content";

const DEFAULT_SOCIAL_IMAGE = {
  url: catalog.image.src,
  width: catalog.image.width,
  height: catalog.image.height,
  alt: catalog.image.alt,
};

type PageMetadataExtras = {
  image?: string;
  type?: "website" | "article";
  noindex?: boolean;
};

export function publicPageMetadata(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "de_DE",
      siteName: brand.name,
      title,
      description,
      url: path,
      images: [DEFAULT_SOCIAL_IMAGE],
    },
  };
}

export async function resolvePageMetadata(
  path: string,
  fallbackTitle: string,
  fallbackDescription: string,
  extras?: PageMetadataExtras,
): Promise<Metadata> {
  const overrides = await readOverrides();
  const defaults = defaultSeoForPath(path, fallbackTitle, fallbackDescription);
  const stored = overrides.studio.pageSeo?.[seoKeyFromPath(path)] ?? emptyPageSeo();
  const slug = path.replace(/^\//, "");
  const custom = slug && !slug.includes("/") ? sitePageBySlug(overrides.sitePages, slug) : undefined;
  const title = stored.seoTitle || custom?.seoTitle || defaults.title;
  const description = stored.metaDescription || custom?.seoDescription || defaults.description;
  const socialTitle = stored.socialTitle || title;
  const socialDescription = stored.socialDescription || description;
  const keyphrase = stored.focusKeyphrase || defaults.keyphrase;
  const noindex =
    Boolean(extras?.noindex) || stored.noindex || Boolean(custom?.noindex) || Boolean(overrides.studio.pageMeta[slug]?.noindex);
  const imageUrl = stored.socialImage || extras?.image || DEFAULT_SOCIAL_IMAGE.url;
  const images = imageUrl === DEFAULT_SOCIAL_IMAGE.url ? [DEFAULT_SOCIAL_IMAGE] : [{ url: imageUrl }];
  return {
    title: { absolute: title },
    description,
    keywords: keyphrase ? [keyphrase] : undefined,
    alternates: { canonical: path },
    robots: noindex ? { index: false, follow: false } : undefined,
    openGraph: {
      type: extras?.type ?? "website",
      locale: "de_DE",
      siteName: brand.name,
      title: socialTitle,
      description: socialDescription,
      url: path,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description: socialDescription,
      images: [imageUrl],
    },
    other: {
      "geo.region": geoRegionCode(stored.geoRegion || DEFAULT_GEO.geoRegion),
      "geo.placename": stored.geoPlace || DEFAULT_GEO.geoPlace,
      "geo.position": `${DEFAULT_GEO.latitude};${DEFAULT_GEO.longitude}`,
      ICBM: `${DEFAULT_GEO.latitude}, ${DEFAULT_GEO.longitude}`,
      "geo.area": stored.geoArea || DEFAULT_GEO.geoArea,
    },
  };
}
