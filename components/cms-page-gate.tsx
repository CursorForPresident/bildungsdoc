"use client";

import { CmsPageView } from "@/components/cms-page-view";
import { EditableCta } from "@/components/cms/editable-cta";
import { EditableText } from "@/components/cms/editable-text";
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
          <EditableText cmsKey="cms.page.loading" value="Seite wird geladen …" label="Seite laden" as="p" className="text-sm text-muted-foreground" />
        </div>
      </PageFrame>
    );
  }
  return (
    <PageFrame>
      <div className="section-wrap py-20">
        <EditableText cmsKey="notFound.title" value="Seite nicht gefunden" label="404 Titel" as="h1" className="w-full font-display text-5xl tracking-[-0.03em]" />
        <EditableCta cmsKey="notFound.cta" href="/" label="Zur Startseite" className="btn btn-solid mt-8 inline-flex" />
      </div>
    </PageFrame>
  );
}
