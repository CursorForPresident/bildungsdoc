"use client";

import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";

export function SearchForm({ defaultValue }: { defaultValue: string }) {
  const cms = useCmsOptional();
  const storedPlaceholder = cms?.text("suche.placeholder", "Zum Beispiel Gastfamilie, High School, Förderung") ?? "Zum Beispiel Gastfamilie, High School, Förderung";
  const placeholder = storedPlaceholder === "Zum Beispiel Gastfamilie, High School, Förderung" ? "Gastfamilie, High School …" : storedPlaceholder;
  const submit = cms?.text("suche.submit", "Suchen") ?? "Suchen";

  return (
    <form action="/suche" method="get" className="mt-8 flex w-full flex-col gap-3 sm:flex-row">
      <label className="sr-only" htmlFor="suche-q">
        <EditableText cmsKey="suche.queryLabel" value="Suchbegriff" label="Suche Feldname" as="span" />
      </label>
      {cms?.editMode ? (
        <div className="grid w-full gap-2">
          <EditableText cmsKey="suche.placeholder" value="Zum Beispiel Gastfamilie, High School, Förderung" label="Suche Platzhalter" as="p" className="text-sm text-muted-foreground" />
          <EditableText cmsKey="suche.submit" value="Suchen" label="Suche Button" as="p" />
        </div>
      ) : (
        <>
          <input
            id="suche-q"
            name="q"
            defaultValue={defaultValue}
            placeholder={placeholder}
            className="min-h-11 w-full flex-1 rounded-2xl bg-secondary px-4"
          />
          <button type="submit" className="inline-flex min-h-11 items-center justify-center rounded-full border border-border px-5 text-sm">
            {submit}
          </button>
        </>
      )}
    </form>
  );
}
