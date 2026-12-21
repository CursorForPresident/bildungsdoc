"use client";

import { FormEvent, useState } from "react";
import { FormGuardFields, useFormGuard } from "@/components/form-guard";
import { FlowButton } from "@/components/ui/flow-button";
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
  const guard = useFormGuard();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const allowed = await guard.verify(event);
    if (!allowed) return;
    const data = new FormData(form);
    const lines = [
      `Name: ${data.get("name")}`,
      `PLZ Wohnort: ${data.get("place")}`,
      `E-Mail: ${data.get("email")}`,
      `Telefon: ${data.get("phone")}`,
      `Beratung: ${data.get("mode")}`,
      `Thema: ${data.get("topic")}`,
      "",
      String(data.get("message") ?? ""),
    ];
    const href = `mailto:${brand.email}?subject=${encodeURIComponent("Beratungstermin bildungsdoc")}&body=${encodeURIComponent(lines.join("\n"))}`;
    window.location.href = href;
    setSent(true);
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <label className="grid gap-2 text-sm">
        Vorname Name*
        <input name="name" required autoComplete="name" className="min-h-11 rounded-2xl bg-secondary px-4" />
      </label>
      <label className="grid gap-2 text-sm">
        PLZ Wohnort*
        <input name="place" required autoComplete="address-level2" className="min-h-11 rounded-2xl bg-secondary px-4" />
      </label>
      <label className="grid gap-2 text-sm">
        E-Mail-Adresse*
        <input name="email" type="email" required autoComplete="email" inputMode="email" className="min-h-11 rounded-2xl bg-secondary px-4" />
      </label>
      <label className="grid gap-2 text-sm">
        Telefonnummer* zur Terminvereinbarung
        <input name="phone" type="tel" required autoComplete="tel" inputMode="tel" className="min-h-11 rounded-2xl bg-secondary px-4" />
      </label>
      <fieldset className="grid gap-2">
        <legend className="text-sm">Beratung gewünscht im Büro oder online?*</legend>
        <div className="grid grid-cols-2 gap-2">
          {places.map((place) => (
            <label key={place} className="flex min-h-11 items-center gap-2 rounded-2xl bg-secondary px-4 text-sm">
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
            <label key={topic} className="flex min-h-11 items-center gap-2 rounded-2xl bg-secondary px-4 text-sm">
              <input type="radio" name="topic" value={topic} required defaultChecked={defaultTopic === topic} />
              {topic}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="grid gap-2 text-sm">
        Welche Fragen hast du, haben Sie?*
        <textarea name="message" required rows={5} defaultValue={defaultMessage} className="rounded-2xl bg-secondary px-4 py-3" />
      </label>
      <FormGuardFields challenge={guard.challenge} />
      {guard.error ? <p className="text-sm text-red-700">{guard.error}</p> : null}
      {hint ? <p className="text-sm leading-relaxed">{hint}</p> : null}
      {notice === "" ? null : (
        <p className="text-sm leading-snug text-muted-foreground">
          {notice ??
            "Die Daten dienen nur der Betreuung. Das Formular öffnet Ihr E-Mail-Programm und speichert nichts auf dieser Website."}
        </p>
      )}
      <FlowButton type="submit" text={brand.cta} className="w-full" />
      {sent ? (
        <p role="status" className="text-sm">
          Wenn sich kein E-Mail-Programm öffnet, schreiben Sie direkt an {brand.email} oder rufen Sie {brand.phoneDisplay} an.
        </p>
      ) : null}
    </form>
  );
}
