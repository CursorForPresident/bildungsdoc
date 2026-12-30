"use client";

import { FormEvent, useEffect, useState } from "react";
import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";

type Challenge = { a: number; b: number; exp: number; nonce: string; sig: string };

export function useFormGuard() {
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [startedAt] = useState(() => Date.now());
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/guard", { cache: "no-store" })
      .then((response) => response.json())
      .then((data: Challenge & { ok?: boolean }) => {
        if (!cancelled && data.ok) setChallenge(data);
      })
      .catch(() => {
        if (!cancelled) setError("Schutz konnte nicht geladen werden.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function verify(event: FormEvent<HTMLFormElement>) {
    setError("");
    const data = new FormData(event.currentTarget);
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...challenge,
        answer: Number(data.get("guard-answer")),
        startedAt,
        company: data.get("company"),
      }),
    });
    const body = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    if (!body.ok) {
      setError(body.error || "Bitte die Aufgabe prüfen.");
      return false;
    }
    return true;
  }

  return { challenge, error, verify, startedAt };
}

export function FormGuardFields({ challenge }: { challenge: Challenge | null }) {
  const cms = useCmsOptional();
  return (
    <>
      <label className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden>
        Firma
        <input name="company" tabIndex={-1} autoComplete="off" />
      </label>
      <label className="grid gap-2 text-sm">
        {challenge ? (
          <span>
            <EditableText cmsKey="form.guard.prefix" value="Schutz: Was ergibt" label="Formular Schutz Prefix" as="span" /> {challenge.a} + {challenge.b}?
          </span>
        ) : (
          <EditableText cmsKey="form.guard.loading" value="Schutz wird geladen …" label="Formular Schutz laden" as="span" />
        )}
        <input
          name="guard-answer"
          inputMode="numeric"
          required
          className="form-field max-w-32"
        />
      </label>
      {cms?.editMode ? (
        <>
          <EditableText cmsKey="form.guard.loadError" value="Schutz konnte nicht geladen werden." label="Formular Schutz Fehler" as="p" className="text-sm" />
          <EditableText cmsKey="form.guard.checkError" value="Bitte die Aufgabe prüfen." label="Formular Schutz Prüfung" as="p" className="text-sm" />
        </>
      ) : null}
    </>
  );
}
