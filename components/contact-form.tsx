"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { FormGuardFields, useFormGuard } from "@/components/form-guard";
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
  const guard = useFormGuard();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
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
        setError(body.error || "Die Anfrage konnte nicht gesendet werden.");
        return;
      }
      form.reset();
      setMailed(Boolean(body.mailed));
      setSent(true);
    } catch {
      setError("Die Anfrage konnte nicht gesendet werden. Bitte anrufen oder per E-Mail schreiben.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <label className="grid gap-2 text-sm">
        Vorname Name*
        <input name="name" required autoComplete="name" className="form-field" />
      </label>
      <label className="grid gap-2 text-sm">
        PLZ Wohnort*
        <input name="place" required autoComplete="address-level2" className="form-field" />
      </label>
      <label className="grid gap-2 text-sm">
        E-Mail-Adresse*
        <input name="email" type="email" required autoComplete="email" inputMode="email" className="form-field" />
      </label>
      <label className="grid gap-2 text-sm">
        Telefonnummer* zur Terminvereinbarung
        <input name="phone" type="tel" required autoComplete="tel" inputMode="tel" className="form-field" />
      </label>
      <fieldset className="grid gap-2">
        <legend className="text-sm">Beratung gewünscht im Büro oder online?*</legend>
        <div className="grid grid-cols-2 gap-2">
          {places.map((place) => (
            <label key={place} className="form-choice">
              <input type="radio" name="mode" value={place} required />
              {place}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="grid gap-2">
        <legend className="text-sm">Beratung gewünscht zu:*</legend>
        <div className="grid gap-2">
          {topics.map((topic) => (
            <label key={topic} className="form-choice">
              <input type="radio" name="topic" value={topic} required defaultChecked={defaultTopic === topic} />
              {topic}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="grid gap-2 text-sm">
        Welche Fragen hast du?*
        <textarea name="message" required rows={5} defaultValue={defaultMessage} className="form-field py-3" />
      </label>
      <label className="flex items-start gap-3 text-sm leading-relaxed">
        <input name="privacy" type="checkbox" required className="form-check mt-1" />
        <span>
          Ich habe die{" "}
          <Link href="/datenschutz" className="underline">
            Datenschutzhinweise
          </Link>{" "}
          gelesen und bin mit der Verarbeitung meiner Angaben zur Bearbeitung der Anfrage einverstanden.
        </span>
      </label>
      <FormGuardFields challenge={guard.challenge} />
      {guard.error ? <p className="text-sm text-red-700">{guard.error}</p> : null}
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {hint ? <p className="text-sm leading-relaxed">{hint}</p> : null}
      {notice === "" ? null : (
        <p className="text-sm leading-snug text-muted-foreground">
          {notice ?? "Die Daten dienen nur der Betreuung. Die Anfrage geht direkt an bildungsdoc und öffnet kein E-Mail-Programm."}
        </p>
      )}
      <button type="submit" disabled={busy} className="btn-glass w-full disabled:opacity-50">
        {busy ? "Wird gesendet …" : brand.cta}
      </button>
      {sent ? (
        <p role="status" className="text-sm">
          {mailed
            ? `Die Anfrage ist angekommen und per E-Mail im Büro. Wir melden uns zur Terminvereinbarung. Alternativ: ${brand.phoneDisplay} oder ${brand.email}.`
            : `Die Anfrage ist gespeichert. Das Büro sieht sie in der Verwaltung. Eine E-Mail konnte gerade nicht versendet werden. Bitte zusätzlich anrufen oder schreiben: ${brand.phoneDisplay} oder ${brand.email}.`}
        </p>
      ) : null}
    </form>
  );
}
