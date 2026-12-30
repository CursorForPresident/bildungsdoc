"use client";

import { X } from "lucide-react";
import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

const STEPS = [
  {
    title: "Willkommen",
    body: "Hier im Admin-Menü pflegst du Texte und Bilder. Änderungen werden automatisch gespeichert und drei Tage lang aufbewahrt. Auf der Website erscheinen sie, nachdem du speicherst.",
  },
  {
    title: "Website bearbeiten",
    body: "„Website bearbeiten“ öffnet zuerst die Seitenauswahl. Danach erscheinen die Stifte auf der gewählten Seite. Ein Stift oder ein Doppelklick öffnet den Editor. Der Papierkorb löscht ein Feld, unten auf der Seite fügst du Text, Bild oder Abschnitt hinzu.",
  },
  {
    title: "Text",
    body: "Im Editor kannst du den Wortlaut ändern, dazu Schriftart, Größe, Gewicht, Farbe, Ausrichtung, Abstand und Breite.",
  },
  {
    title: "Bilder",
    body: "Bei einem Bild lädst du eine Datei hoch oder setzt eine Adresse. Ausrichtung, Zoom und Fokus bestimmen den Ausschnitt.",
  },
  {
    title: "Fokusmodus",
    body: "Oben rechts auf der Website schaltet „Fokusmodus“ einen blauen Schein um das Feld, das du gerade ausgewählt hast.",
  },
  {
    title: "Speichern",
    body: "Änderungen werden automatisch gesichert, damit nichts verloren geht. „Speichern“ veröffentlicht Texte und Bilder auf der Website. Neue Seiten mit Bild und Text legst du im Stift-Modus unten auf der Seite oder im Admin unter „Neue Seiten“ an. Neue Blogbeiträge speichert der Bereich Blog separat.",
  },
] as const;

type Props = {
  open: boolean;
  onClose: () => void;
};

const subscribeMounted = () => () => {};

export function AdminTutorial({ open, onClose }: Props) {
  const [step, setStep] = useState(0);
  const [wasOpen, setWasOpen] = useState(false);
  const mounted = useSyncExternalStore(subscribeMounted, () => true, () => false);
  const titleId = useId();

  if (open && !wasOpen) {
    setWasOpen(true);
    setStep(0);
  } else if (!open && wasOpen) {
    setWasOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!mounted || !open) return null;

  const current = STEPS[step] ?? STEPS[0];
  const last = step >= STEPS.length - 1;

  function finish() {
    try {
      sessionStorage.setItem("bd_cms_tutorial_seen", "1");
    } catch {
      // ignore
    }
    onClose();
  }

  return createPortal(
    <div className="fixed inset-0 z-[140] flex items-center justify-center bg-black/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-lg rounded-3xl border border-border bg-background p-5 shadow-xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs tracking-[0.14em] text-muted-foreground">
              TUTORIAL · {step + 1}/{STEPS.length}
            </p>
            <h2 id={titleId} className="mt-2 font-display text-2xl font-medium tracking-[-0.03em]">
              {current.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border"
            aria-label="Schließen"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{current.body}</p>
        <div className="mt-5 flex gap-1.5">
          {STEPS.map((item, index) => (
            <span
              key={item.title}
              className={`h-1.5 flex-1 rounded-full ${index <= step ? "bg-primary" : "bg-border"}`}
            />
          ))}
        </div>
        <div className="mt-5 grid grid-cols-3 gap-2">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((value) => Math.max(0, value - 1))}
            className={`rounded-full border border-border px-4 py-2 text-sm ${
              step === 0 ? "pointer-events-none invisible" : ""
            }`}
          >
            Zurück
          </button>
          <button
            type="button"
            onClick={() => {
              if (last) {
                finish();
                return;
              }
              setStep((value) => value + 1);
            }}
            className="rounded-full border border-primary bg-primary px-4 py-2 text-sm text-white"
          >
            {last ? "Fertig" : "Weiter"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className={`rounded-full border border-border px-4 py-2 text-sm ${last ? "pointer-events-none invisible" : ""}`}
          >
            Später
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
