"use client";

import { useState } from "react";
import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";
import { uploadImageFile } from "@/components/cms/upload-file";
import { PageFrame } from "@/components/page-frame";
import type { SitePage } from "@/lib/cms/site-pages";

export function CmsPageView({ page }: { page: SitePage }) {
  const cms = useCmsOptional();
  const live = cms?.sitePages.find((item) => item.slug === page.slug) ?? page;
  const prefix = `site.${live.slug}`;
  const title = cms?.text(`${prefix}.title`, live.title) ?? live.title;
  const lead = cms?.text(`${prefix}.lead`, live.lead) ?? live.lead;
  const image = cms?.image(`${prefix}.image`, live.image) ?? live.image;
  const imageAlt = cms?.text(`${prefix}.imageAlt`, live.imageAlt) ?? live.imageAlt;
  const editing = Boolean(cms?.editMode);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function patch(partial: Partial<SitePage>) {
    if (!cms) return;
    cms.setSitePages(cms.sitePages.map((item) => (item.slug === live.slug ? { ...item, ...partial } : item)));
  }

  return (
    <PageFrame>
      <article className="section-wrap py-12 md:py-16">
        <EditableText
          cmsKey={`${prefix}.title`}
          value={title}
          label="Seitentitel"
          as="h1"
          className="max-w-3xl font-display text-[clamp(2.4rem,6vw,4.2rem)] leading-[1.02] tracking-[-0.03em]"
        />
        <EditableText
          cmsKey={`${prefix}.lead`}
          value={lead}
          label="Einleitung"
          as="p"
          multiline
          className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground"
        />
        {image ? (
          <img src={image} alt={imageAlt} className="mt-8 max-h-[28rem] w-full max-w-3xl rounded-3xl object-cover object-top" />
        ) : editing ? (
          <div className="mt-8 flex min-h-40 max-w-3xl items-center justify-center rounded-3xl bg-secondary text-sm text-muted-foreground">
            Noch kein Bild
          </div>
        ) : null}
        {editing ? (
          <div className="mt-4 grid max-w-3xl gap-3">
            <label className="grid gap-2 text-sm">
              Bild
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="text-sm"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  setBusy(true);
                  setError("");
                  void uploadImageFile(file)
                    .then((uploaded) => {
                      cms?.setImage(`${prefix}.image`, uploaded.url);
                      patch({ image: uploaded.url });
                    })
                    .catch((uploadError: unknown) => {
                      setError(uploadError instanceof Error ? uploadError.message : "Upload fehlgeschlagen.");
                    })
                    .finally(() => setBusy(false));
                }}
              />
            </label>
            <label className="grid gap-2 text-sm">
              Bildbeschreibung
              <input
                value={imageAlt}
                onChange={(event) => {
                  cms?.setText(`${prefix}.imageAlt`, event.target.value);
                  patch({ imageAlt: event.target.value });
                }}
                className="min-h-11 rounded-2xl border border-border px-3 text-sm"
              />
            </label>
            {busy ? <p className="text-sm text-muted-foreground">Bild wird übernommen …</p> : null}
            {error ? <p className="text-sm text-red-700">{error}</p> : null}
            {!live.published ? <p className="text-sm text-muted-foreground">Diese Seite ist noch nicht veröffentlicht ({live.status}).</p> : null}
            {live.noindex ? <p className="text-sm text-muted-foreground">Diese Seite ist auf noindex gesetzt.</p> : null}
          </div>
        ) : null}
      </article>
    </PageFrame>
  );
}
