"use client";

import { FormEvent, useRef, useState } from "react";
import { FormGuardFields, useFormGuard } from "@/components/form-guard";
import { EditableCta } from "@/components/cms/editable-cta";
import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";
import { brand } from "@/lib/site-content";

const topics = ["Ausland", "Berufsorientierung", "Abbruch"] as const;
const places = ["Dresden", "Online"] as const;

export function ContactForm({
  defaultTopic,
  defaultMessage = "",
  hint,
  notice,
}: {
  defaultTopic?: (typeof topics)[number];
  defaultMessage?: string;
  hint?: string;
  notice?: string;
} = {}) {
  const [sent, setSent] = useState(false);
  const [mailed, setMailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const busyRef = useRef(false);
  const guard = useFormGuard();
  const cms = useCmsOptional();
  const submitLabel = cms?.text("form.contact.submit", brand.cta) ?? brand.cta;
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
          kind: "contact",
          ...guard.challenge,
          answer: Number(data.get("guard-answer")),
          startedAt: guard.startedAt,
          company: data.get("company"),
          name: data.get("name"),
          place: data.get("place"),
          email: data.get("email"),
          phone: data.get("phone"),
          mode: data.get("mode"),
          topic: data.get("topic"),
          message: data.get("message"),
          privacy: data.get("privacy") === "on",
        }),
      });
      const body = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string; mailed?: boolean };
      if (!body.ok) {
        setError(body.error || (cms?.text("form.contact.error", "Die Anfrage konnte nicht gesendet werden.") ?? "Die Anfrage konnte nicht gesendet werden."));
        return;
      }
      form.reset();
      setMailed(Boolean(body.mailed));
      setSent(true);
    } catch {
      setError(cms?.text("form.contact.errorNetwork", "Die Anfrage konnte nicht gesendet werden. Bitte anrufen oder per E-Mail schreiben.") ?? "Die Anfrage konnte nicht gesendet werden. Bitte anrufen oder per E-Mail schreiben.");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <label className="grid gap-2 text-sm">
        <EditableText cmsKey="form.contact.name" value="Vorname Name*" label="Formular Name" as="span" />
        <input name="name" required autoComplete="name" maxLength={80} className="form-field" />
      </label>
      <label className="grid gap-2 text-sm">
        <EditableText cmsKey="form.contact.place" value="PLZ Wohnort*" label="Formular Ort" as="span" />
        <input name="place" required autoComplete="address-level2" maxLength={80} className="form-field" />
      </label>
      <label className="grid gap-2 text-sm">
        <EditableText cmsKey="form.contact.email" value="E-Mail-Adresse*" label="Formular E-Mail" as="span" />
        <input name="email" type="email" required autoComplete="email" inputMode="email" maxLength={120} className="form-field" />
      </label>
      <label className="grid gap-2 text-sm">
        <EditableText cmsKey="form.contact.phone" value="Telefonnummer* zur Terminvereinbarung" label="Formular Telefon" as="span" />
        <input name="phone" type="tel" required autoComplete="tel" inputMode="tel" maxLength={40} className="form-field" />
      </label>
      <fieldset className="grid gap-2">
        <legend className="text-sm">
          <EditableText cmsKey="form.contact.mode" value="Beratung gewünscht im Büro oder online?*" label="Formular Ort-Frage" as="span" />
        </legend>
        <div className="grid grid-cols-2 gap-2">
          {places.map((place) => (
            <label key={place} className="form-choice">
              <input type="radio" name="mode" value={place} required />
              <EditableText cmsKey={`form.contact.place.${place}`} value={place} label={`Formular ${place}`} as="span" />
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="grid gap-2">
        <legend className="text-sm">
          <EditableText cmsKey="form.contact.topic" value="Beratung gewünscht zu:*" label="Formular Thema-Frage" as="span" />
        </legend>
        <div className="grid gap-2">
          {topics.map((topic) => (
            <label key={topic} className="form-choice">
              <input type="radio" name="topic" value={topic} required defaultChecked={defaultTopic === topic} />
              <EditableText cmsKey={`form.contact.topic.${topic}`} value={topic} label={`Formular ${topic}`} as="span" />
            </label>
          ))}
        </div>
      </fieldset>
      <label className="grid gap-2 text-sm">
        <EditableText cmsKey="form.contact.message" value="Welche Fragen hast du?*" label="Formular Nachricht" as="span" />
        <textarea name="message" required rows={5} maxLength={4000} defaultValue={defaultMessage} className="form-field py-3" />
      </label>
      <label className="flex items-start gap-3 text-sm leading-relaxed">
        <input name="privacy" type="checkbox" required className="form-check mt-1" />
        <span>
          <EditableText cmsKey="form.contact.privacyBefore" value="Ich habe die" label="Formular Datenschutz vor" as="span" />{" "}
          <EditableCta cmsKey="form.contact.privacyLink" href="/datenschutz" label="Datenschutzhinweise" className="underline" />{" "}
          <EditableText cmsKey="form.contact.privacyAfter" value="gelesen und bin mit der Verarbeitung meiner Angaben zur Bearbeitung der Anfrage einverstanden." label="Formular Datenschutz nach" as="span" />
        </span>
      </label>
      <FormGuardFields challenge={guard.challenge} />
      {guard.error ? <p className="text-sm text-red-700">{cms?.text("form.guard.loadError", guard.error) ?? guard.error}</p> : null}
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {hint ? <p className="text-sm leading-relaxed">{hint}</p> : null}
      {notice === "" ? null : notice ? (
        <p className="text-sm leading-snug text-muted-foreground">{notice}</p>
      ) : (
        <EditableText
          cmsKey="form.contact.notice"
          value="Die Daten dienen nur der Betreuung. Die Anfrage geht direkt an bildungsdoc und öffnet kein E-Mail-Programm."
          label="Formular Hinweis"
          as="p"
          multiline
          className="text-sm leading-snug text-muted-foreground"
        />
      )}
      {cms?.editMode ? (
        <EditableText cmsKey="form.contact.submit" value={brand.cta} label="Formular Senden" as="span" className="btn-glass w-full" />
      ) : (
        <button type="submit" disabled={!canSubmit} aria-busy={busy} className="btn-glass w-full disabled:opacity-50">
          {busy ? (cms?.text("form.contact.busy", "Wird gesendet …") ?? "Wird gesendet …") : submitLabel}
        </button>
      )}
      {cms?.editMode ? (
        <div className="grid gap-2">
          <EditableText cmsKey="form.contact.busy" value="Wird gesendet …" label="Formular Senden Status" as="p" className="text-sm" />
          <EditableText cmsKey="form.contact.error" value="Die Anfrage konnte nicht gesendet werden." label="Formular Fehler" as="p" className="text-sm" />
          <EditableText cmsKey="form.contact.errorNetwork" value="Die Anfrage konnte nicht gesendet werden. Bitte anrufen oder per E-Mail schreiben." label="Formular Netzfehler" as="p" multiline className="text-sm" />
          <EditableText cmsKey="form.contact.successMailed" value={`Die Anfrage ist angekommen und per E-Mail im Büro. Wir melden uns zur Terminvereinbarung. Alternativ: ${brand.phoneDisplay} oder ${brand.email}.`} label="Formular Erfolg Mail" as="p" multiline className="text-sm" />
          <EditableText cmsKey="form.contact.successStored" value={`Die Anfrage ist gespeichert. Das Büro sieht sie in der Verwaltung. Eine E-Mail konnte gerade nicht versendet werden. Bitte zusätzlich anrufen oder schreiben: ${brand.phoneDisplay} oder ${brand.email}.`} label="Formular Erfolg gespeichert" as="p" multiline className="text-sm" />
        </div>
      ) : null}
      {sent ? (
        <p role="status" className="text-sm">
          {mailed
            ? (cms?.text("form.contact.successMailed", `Die Anfrage ist angekommen und per E-Mail im Büro. Wir melden uns zur Terminvereinbarung. Alternativ: ${brand.phoneDisplay} oder ${brand.email}.`) ?? `Die Anfrage ist angekommen und per E-Mail im Büro. Wir melden uns zur Terminvereinbarung. Alternativ: ${brand.phoneDisplay} oder ${brand.email}.`)
            : (cms?.text("form.contact.successStored", `Die Anfrage ist gespeichert. Das Büro sieht sie in der Verwaltung. Eine E-Mail konnte gerade nicht versendet werden. Bitte zusätzlich anrufen oder schreiben: ${brand.phoneDisplay} oder ${brand.email}.`) ?? `Die Anfrage ist gespeichert. Das Büro sieht sie in der Verwaltung. Eine E-Mail konnte gerade nicht versendet werden. Bitte zusätzlich anrufen oder schreiben: ${brand.phoneDisplay} oder ${brand.email}.`)}
        </p>
      ) : null}
    </form>
  );
}
