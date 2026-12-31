"use client";

import { FormEvent, useRef, useState } from "react";
import { FormGuardFields, useFormGuard } from "@/components/form-guard";
import { EditableCta } from "@/components/cms/editable-cta";
import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";
import { brand } from "@/lib/site-content";

export function CatalogOrderForm() {
  const [sent, setSent] = useState(false);
  const [mailed, setMailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const busyRef = useRef(false);
  const guard = useFormGuard();
  const cms = useCmsOptional();
  const canSubmit = Boolean(guard.challenge) && !busy;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busyRef.current || !guard.challenge) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    busyRef.current = true;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "catalog",
          ...guard.challenge,
          answer: Number(data.get("guard-answer")),
          startedAt: guard.startedAt,
          company: data.get("company"),
          name: data.get("name"),
          street: data.get("street"),
          city: data.get("city"),
          email: data.get("email"),
          privacy: data.get("privacy") === "on",
        }),
      });
      const body = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string; mailed?: boolean };
      if (!body.ok) {
        setError(body.error || (cms?.text("form.catalog.error", "Die Bestellung konnte nicht gesendet werden.") ?? "Die Bestellung konnte nicht gesendet werden."));
        return;
      }
      form.reset();
      setMailed(Boolean(body.mailed));
      setSent(true);
    } catch {
      setError(cms?.text("form.catalog.errorNetwork", "Die Bestellung konnte nicht gesendet werden. Bitte per E-Mail schreiben.") ?? "Die Bestellung konnte nicht gesendet werden. Bitte per E-Mail schreiben.");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <label className="grid gap-2 text-sm">
        <EditableText cmsKey="form.catalog.name" value="Vorname Name*" label="Katalog Name" as="span" />
        <input name="name" required autoComplete="name" maxLength={80} className="form-field" />
      </label>
      <label className="grid gap-2 text-sm">
        <EditableText cmsKey="form.catalog.street" value="Straße Hausnummer*" label="Katalog Straße" as="span" />
        <input name="street" required autoComplete="street-address" maxLength={80} className="form-field" />
      </label>
      <label className="grid gap-2 text-sm">
        <EditableText cmsKey="form.catalog.city" value="PLZ Stadt*" label="Katalog Stadt" as="span" />
        <input name="city" required autoComplete="postal-code" maxLength={80} className="form-field" />
      </label>
      <label className="grid gap-2 text-sm">
        <EditableText cmsKey="form.catalog.email" value="E-Mail-Adresse*" label="Katalog E-Mail" as="span" />
        <input name="email" type="email" required autoComplete="email" inputMode="email" maxLength={120} className="form-field" />
      </label>
      <label className="flex items-start gap-3 text-sm leading-relaxed">
        <input name="privacy" type="checkbox" required className="form-check mt-1" />
        <span>
          <EditableText cmsKey="form.catalog.privacyBefore" value="Ich habe die" label="Katalog Datenschutz vor" as="span" />{" "}
          <EditableCta cmsKey="form.catalog.privacyLink" href="/datenschutz" label="Datenschutzhinweise" className="underline" />{" "}
          <EditableText cmsKey="form.catalog.privacyAfter" value="gelesen und bin mit der Verarbeitung meiner Angaben zum Katalogversand einverstanden." label="Katalog Datenschutz nach" as="span" />
        </span>
      </label>
      <FormGuardFields challenge={guard.challenge} />
      {guard.error ? <p className="text-sm text-red-700">{cms?.text("form.guard.loadError", guard.error) ?? guard.error}</p> : null}
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      <EditableText
        cmsKey="form.catalog.notice"
        value="Die Daten dienen nur dem Versand des Katalogs. Die Bestellung wird auf dieser Website gespeichert und nicht über das E-Mail-Programm geöffnet."
        label="Katalog Hinweis"
        as="p"
        multiline
        className="text-sm leading-snug text-muted-foreground"
      />
      {cms?.editMode ? (
        <EditableText cmsKey="form.catalog.submit" value="Katalog anfordern" label="Katalog Senden" as="span" className="btn btn-solid w-full" />
      ) : (
        <button type="submit" disabled={!canSubmit} aria-busy={busy} className="btn btn-solid w-full disabled:opacity-50">
          {busy ? (cms?.text("form.catalog.busy", "Wird gesendet …") ?? "Wird gesendet …") : (cms?.text("form.catalog.submit", "Katalog anfordern") ?? "Katalog anfordern")}
        </button>
      )}
      {cms?.editMode ? (
        <div className="grid gap-2">
          <EditableText cmsKey="form.catalog.busy" value="Wird gesendet …" label="Katalog Senden Status" as="p" className="text-sm" />
          <EditableText cmsKey="form.catalog.error" value="Die Bestellung konnte nicht gesendet werden." label="Katalog Fehler" as="p" className="text-sm" />
          <EditableText cmsKey="form.catalog.errorNetwork" value="Die Bestellung konnte nicht gesendet werden. Bitte per E-Mail schreiben." label="Katalog Netzfehler" as="p" multiline className="text-sm" />
          <EditableText cmsKey="form.catalog.successMailed" value="Die Katalogbestellung ist angekommen. Wir melden uns zum Versand." label="Katalog Erfolg Mail" as="p" multiline className="text-sm" />
          <EditableText cmsKey="form.catalog.successStored" value={`Die Katalogbestellung ist gespeichert. Eine E-Mail konnte gerade nicht versendet werden. Bitte zusätzlich schreiben an ${brand.email}.`} label="Katalog Erfolg gespeichert" as="p" multiline className="text-sm" />
        </div>
      ) : null}
      {sent ? (
        <p role="status" className="text-sm">
          {mailed
            ? (cms?.text("form.catalog.successMailed", "Die Katalogbestellung ist angekommen. Wir melden uns zum Versand.") ?? "Die Katalogbestellung ist angekommen. Wir melden uns zum Versand.")
            : (cms?.text("form.catalog.successStored", `Die Katalogbestellung ist gespeichert. Eine E-Mail konnte gerade nicht versendet werden. Bitte zusätzlich schreiben an ${brand.email}.`) ?? `Die Katalogbestellung ist gespeichert. Eine E-Mail konnte gerade nicht versendet werden. Bitte zusätzlich schreiben an ${brand.email}.`)}
        </p>
      ) : null}
    </form>
  );
}
