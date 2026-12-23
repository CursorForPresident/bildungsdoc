"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { FormGuardFields, useFormGuard } from "@/components/form-guard";
import { FlowButton } from "@/components/ui/flow-button";
import { brand } from "@/lib/site-content";

export function CatalogOrderForm() {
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
        setError(body.error || "Die Bestellung konnte nicht gesendet werden.");
        return;
      }
      form.reset();
      setMailed(Boolean(body.mailed));
      setSent(true);
    } catch {
      setError("Die Bestellung konnte nicht gesendet werden. Bitte per E-Mail schreiben.");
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
        Straße Hausnummer*
        <input name="street" required autoComplete="street-address" className="form-field" />
      </label>
      <label className="grid gap-2 text-sm">
        PLZ Stadt*
        <input name="city" required autoComplete="postal-code" className="form-field" />
      </label>
      <label className="grid gap-2 text-sm">
        E-Mail-Adresse*
        <input name="email" type="email" required autoComplete="email" inputMode="email" className="form-field" />
      </label>
      <label className="flex items-start gap-3 text-sm leading-relaxed">
        <input name="privacy" type="checkbox" required className="form-check mt-1" />
        <span>
          Ich habe die{" "}
          <Link href="/datenschutz" className="underline">
            Datenschutzhinweise
          </Link>{" "}
          gelesen und bin mit der Verarbeitung meiner Angaben zum Katalogversand einverstanden.
        </span>
      </label>
      <FormGuardFields challenge={guard.challenge} />
      {guard.error ? <p className="text-sm text-red-700">{guard.error}</p> : null}
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      <p className="text-sm leading-snug text-muted-foreground">
        Die Daten dienen nur dem Versand des Katalogs. Die Bestellung wird auf dieser Website gespeichert und nicht über das E-Mail-Programm geöffnet.
      </p>
      <FlowButton type="submit" text={busy ? "Wird gesendet …" : "Katalog anfordern"} className="w-full" />
      {sent ? (
        <p role="status" className="text-sm">
          {mailed
            ? "Die Katalogbestellung ist angekommen. Wir melden uns zum Versand."
            : `Die Katalogbestellung ist gespeichert. Eine E-Mail konnte gerade nicht versendet werden. Bitte zusätzlich schreiben an ${brand.email}.`}
        </p>
      ) : null}
    </form>
  );
}
