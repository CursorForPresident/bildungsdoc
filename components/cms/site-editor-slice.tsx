"use client";

import { useCmsOptional } from "@/components/cms/content-provider";
import { defaultTextValue } from "@/lib/cms/catalog";
import { PAGE_TEMPLATES } from "@/lib/cms/templates";

const HEADER_FIELDS = [
  { key: "brand.name", label: "Markenname" },
  { key: "nav.cta", label: "Kopfzeilen-Button" },
  { key: "nav.0.label", label: "Navigation 1" },
  { key: "nav.1.label", label: "Navigation 2" },
  { key: "nav.2.label", label: "Navigation 3" },
] as const;

const FOOTER_FIELDS = [
  { key: "footer.note", label: "Fußzeile Hinweis" },
  { key: "footer.address", label: "Adresse" },
  { key: "footer.phone", label: "Telefon" },
  { key: "footer.email", label: "E-Mail" },
  { key: "footer.copyright", label: "Copyright" },
] as const;

export function SiteEditorSlice({ pageId }: { pageId: string }) {
  const cms = useCmsOptional();
  const page = cms?.sitePages.find((item) => item.slug === pageId);

  return (
    <div className="grid gap-3 text-sm">
      <p className="font-medium">Website</p>
      <p className="text-muted-foreground">Kopf- und Fußzeile sowie Seitenvorlage. Die öffentliche Seite bleibt unverändert aufgebaut.</p>
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Kopfzeile</p>
      {HEADER_FIELDS.map((field) => (
        <label key={field.key} className="grid gap-1">
          {field.label}
          <input
            value={cms?.text(field.key, defaultTextValue(field.key)) ?? defaultTextValue(field.key)}
            onChange={(event) => cms?.setText(field.key, event.target.value)}
            className="min-h-11 rounded-2xl border border-border px-3"
          />
        </label>
      ))}
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Fußzeile</p>
      {FOOTER_FIELDS.map((field) => (
        <label key={field.key} className="grid gap-1">
          {field.label}
          <input
            value={cms?.text(field.key, defaultTextValue(field.key)) ?? defaultTextValue(field.key)}
            onChange={(event) => cms?.setText(field.key, event.target.value)}
            className="min-h-11 rounded-2xl border border-border px-3"
          />
        </label>
      ))}
      {page ? (
        <label className="grid gap-1">
          Seitenvorlage
          <select
            value={page.template}
            onChange={(event) => {
              if (!cms) return;
              cms.setSitePages(cms.sitePages.map((item) => (item.slug === page.slug ? { ...item, template: event.target.value } : item)));
            }}
            className="min-h-11 rounded-2xl border border-border px-3"
          >
            {PAGE_TEMPLATES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <p className="text-muted-foreground">Feste Seiten behalten ihre Vorlage. Kopf- und Fußzeile kannst du trotzdem hier ändern.</p>
      )}
    </div>
  );
}
