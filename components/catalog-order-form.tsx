"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { FormGuardFields, useFormGuard } from "@/components/form-guard";
import { FlowButton } from "@/components/ui/flow-button";
import { brand } from "@/lib/site-content";

export function CatalogOrderForm() {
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
      `Straße: ${data.get("street")}`,
      `PLZ Stadt: ${data.get("city")}`,
      `E-Mail: ${data.get("email")}`,
      "",
      "Bitte den Gratis-Katalog zusenden.",
    ];
    const href = `mailto:${brand.email}?subject=${encodeURIComponent("Katalogbestellung bildungsdoc")}&body=${encodeURIComponent(lines.join("\n"))}`;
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
        Straße Hausnummer*
        <input name="street" required autoComplete="street-address" className="min-h-11 rounded-2xl bg-secondary px-4" />
      </label>
      <label className="grid gap-2 text-sm">
        PLZ Stadt*
        <input name="city" required autoComplete="postal-code" className="min-h-11 rounded-2xl bg-secondary px-4" />
      </label>
      <label className="grid gap-2 text-sm">
        E-Mail-Adresse*
        <input name="email" type="email" required autoComplete="email" inputMode="email" className="min-h-11 rounded-2xl bg-secondary px-4" />
      </label>
      <FormGuardFields challenge={guard.challenge} />
      {guard.error ? <p className="text-sm text-red-700">{guard.error}</p> : null}
      <p className="text-sm leading-snug text-muted-foreground">
        Die Daten dienen nur dem Versand des Katalogs. Das Formular öffnet Ihr E-Mail-Programm und speichert nichts auf
        dieser Website. Siehe{" "}
        <Link href="/datenschutz" className="underline">
          Datenschutz
        </Link>
        .
      </p>
      <FlowButton type="submit" text="Katalog anfordern" className="w-full" />
      {sent ? (
        <p role="status" className="text-sm">
          Wenn sich kein E-Mail-Programm öffnet, schreiben Sie direkt an {brand.email}.
        </p>
      ) : null}
    </form>
  );
}
