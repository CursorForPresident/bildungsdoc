"use client";

import { FormEvent, useEffect, useState } from "react";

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
  return (
    <>
      <label className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden>
        Firma
        <input name="company" tabIndex={-1} autoComplete="off" />
      </label>
      <label className="grid gap-2 text-sm">
        {challenge ? `Schutz: Was ergibt ${challenge.a} + ${challenge.b}?` : "Schutz wird geladen …"}
        <input
          name="guard-answer"
          inputMode="numeric"
          required
          className="min-h-11 max-w-32 rounded-2xl bg-secondary px-4"
        />
      </label>
    </>
  );
}
