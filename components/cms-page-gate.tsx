"use client";

import Link from "next/link";
import { CmsPageView } from "@/components/cms-page-view";
import { useCmsOptional } from "@/components/cms/content-provider";
import { PageFrame } from "@/components/page-frame";
import { sitePageBySlug } from "@/lib/cms/site-pages";

export function CmsPageGate({ slug }: { slug: string }) {
  const cms = useCmsOptional();
  const page = sitePageBySlug(cms?.sitePages, slug);
  if (page && (page.published || cms?.isAdmin)) {
    return <CmsPageView page={page} />;
  }
  if (!cms?.ready) {
    return (
      <PageFrame>
        <div className="section-wrap py-20">
          <p className="text-sm text-muted-foreground">Seite wird geladen …</p>
        </div>
      </PageFrame>
    );
  }
  return (
    <PageFrame>
      <div className="section-wrap py-20">
        <h1 className="font-display text-5xl tracking-[-0.03em]">Seite nicht gefunden</h1>
        <Link href="/" className="btn btn-solid mt-8">
          Zur Startseite
        </Link>
      </div>
    </PageFrame>
  );
}
