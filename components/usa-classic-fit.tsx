"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";
import { classicFitSectionHidden } from "@/lib/cms/cms-persist";

type Grade = "8-9" | "10" | "11";
type Duration = "kurz" | "term" | "semester" | "jahr";
type Focus = "sprache" | "persoenlichkeit" | "sport";

const grades: { id: Grade; label: string }[] = [
  { id: "8-9", label: "Klasse 8–9" },
  { id: "10", label: "Klasse 10" },
  { id: "11", label: "Klasse 11" },
];

const durations: { id: Duration; label: string }[] = [
  { id: "kurz", label: "Kurz, 4–8 Wochen" },
  { id: "term", label: "Term" },
  { id: "semester", label: "Semester" },
  { id: "jahr", label: "Schuljahr" },
];

const focuses: { id: Focus; label: string }[] = [
  { id: "sprache", label: "Sprache" },
  { id: "persoenlichkeit", label: "Persönlichkeit" },
  { id: "sport", label: "Sport" },
];

const gradeCopy: Record<Grade, string> = {
  "8-9":
    "Klasse 8 oder 9 ist früh. Bei G8 liegt der belegte Zeitpunkt nach der 9. und 10. Klasse. USA Classic passt, wenn du im Aufenthalt 15 bis 17 bist und eine weiterführende Schule besuchst.",
  "10":
    "Klasse 10 ist das belegte Fenster: bei G8 nach der 10., bei G9 nach der 10., an Ober- und Realschule nach der 10. Eine Freistellung gibt es nur ohne Versetzungsgefährdung.",
  "11":
    "Bei G9 ist nach der 11. Klasse ein belegter Zeitpunkt. USA Classic bleibt das Schulprogramm, solange die Schule läuft. Nach dem Abi führt die Beratung ins Auslandsjahr.",
};

const durationCopy: Record<Duration, string> = {
  kurz: "4 bis 8 Wochen sind belegt. Kürzere Aufenthalte lassen sich an der Schule eher anerkennen. Ob das für deine Klasse gilt, sagt die Schule.",
  term: "Ein Term ist eine belegte Dauer. Den passenden Monat legt ihr mit der Schule und in der Beratung fest.",
  semester: "Ein Semester ist belegt. Ob Noten anerkannt werden, hängt von Bundesland, Schulform und Leistung ab.",
  jahr: "Ein Schuljahr ist der lange Weg in Gastfamilie und High School. Empfohlen sind 12 bis 18 Monate Vorlauf, später gibt es weniger Auswahl.",
};

const focusCopy: Record<Focus, string> = {
  sprache:
    "Für die USA sind mindestens drei Jahre Englisch genannt, kein Einserschnitt. Die Sprache sitzt im Schulalltag, nicht in einem Zusatzkurs.",
  persoenlichkeit:
    "Der Aufenthalt trainiert Selbstständigkeit, Mut, Kommunikation und Problemlösung. Das ist der Alltag, kein Kurs mit Abschluss und keine festgelegte Veränderung.",
  sport:
    "Sport kannst du als Wunsch nennen. Ob ein Verein oder ein Kurs möglich ist, steht nicht fest und hängt von Schule, Ort und Familie ab.",
};

const choice =
  "min-h-11 rounded-2xl border border-border px-3 py-2 text-left text-sm leading-snug transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-sm active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100";

function FitChoice({
  cmsKey,
  label,
  selected,
  onSelect,
}: {
  cmsKey: string;
  label: string;
  selected: boolean;
  onSelect: () => void;
}) {
  const cms = useCmsOptional();
  const hidden = Boolean(cms?.isFieldHidden(cmsKey));
  if (hidden && !cms?.editMode) return null;
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`${choice} ${selected ? "border-primary bg-primary text-white" : "bg-white text-foreground"} ${hidden ? "opacity-40" : ""}`}
    >
      <EditableText cmsKey={cmsKey} value={label} label="Auswahl" as="span" />
    </button>
  );
}

export function UsaClassicFit() {
  const cms = useCmsOptional();
  const [grade, setGrade] = useState<Grade | null>(null);
  const [duration, setDuration] = useState<Duration | null>(null);
  const [focus, setFocus] = useState<Focus | null>(null);
  const ready = grade && duration && focus;
  const sectionHidden = classicFitSectionHidden(cms?.overrides.studio.hiddenFields) || Boolean(cms?.isFieldHidden("classic.fit.title"));

  if (sectionHidden && !cms?.editMode) return null;

  return (
    <section className={`mt-14 ${sectionHidden ? "opacity-40" : ""}`} aria-label="Drei Schritte">
      <EditableText cmsKey="classic.fit.title" value="Drei Schritte" label="USA Classic Check Titel" as="h2" className="font-display text-3xl font-medium leading-tight tracking-[-0.03em]" />
      <EditableText cmsKey="classic.fit.lead" value="Klasse, Dauer und Fokus. Das Ergebnis sagt, warum USA Classic passt und wann das Gespräch beginnen sollte." label="USA Classic Check Text" as="p" multiline className="mt-3 max-w-2xl text-sm leading-relaxed" />

      <div className="mt-6 space-y-5">
        <fieldset className="min-w-0 border-0 p-0">
          <legend className="text-sm font-medium">
            <EditableText cmsKey="classic.fit.gradeLegend" value="1 · Klassenstufe" label="USA Classic Klassenstufe" as="span" />
          </legend>
          <div className="mt-2 grid grid-cols-1 gap-2 min-[390px]:grid-cols-3" role="radiogroup">
            {grades.map((item) => (
              <FitChoice key={item.id} cmsKey={`classic.fit.${item.id}`} label={item.label} selected={grade === item.id} onSelect={() => setGrade(item.id)} />
            ))}
          </div>
        </fieldset>

        <fieldset className="min-w-0 border-0 p-0">
          <legend className="text-sm font-medium">
            <EditableText cmsKey="classic.fit.durationLegend" value="2 · Dauer" label="USA Classic Dauer" as="span" />
          </legend>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2" role="radiogroup">
            {durations.map((item) => (
              <FitChoice key={item.id} cmsKey={`classic.fit.${item.id}`} label={item.label} selected={duration === item.id} onSelect={() => setDuration(item.id)} />
            ))}
          </div>
        </fieldset>

        <fieldset className="min-w-0 border-0 p-0">
          <legend className="text-sm font-medium">
            <EditableText cmsKey="classic.fit.focusLegend" value="3 · Fokus" label="USA Classic Fokus" as="span" />
          </legend>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3" role="radiogroup">
            {focuses.map((item) => (
              <FitChoice key={item.id} cmsKey={`classic.fit.${item.id}`} label={item.label} selected={focus === item.id} onSelect={() => setFocus(item.id)} />
            ))}
          </div>
        </fieldset>
      </div>

      <div className="mt-5 rounded-3xl border border-border bg-secondary p-5" aria-live="polite">
        {ready ? (
          <div className="space-y-3 text-sm leading-relaxed">
            <EditableText cmsKey={`classic.fit.copy.grade.${grade}`} value={gradeCopy[grade]} label="Passung Klasse" as="p" multiline />
            <EditableText cmsKey={`classic.fit.copy.duration.${duration}`} value={durationCopy[duration]} label="Passung Dauer" as="p" multiline />
            <EditableText cmsKey={`classic.fit.copy.focus.${focus}`} value={focusCopy[focus]} label="Passung Fokus" as="p" multiline />
            <p>
              USA Classic bleibt High School und eine Gastfamilie, die ohne Bezahlung aufnimmt, solange die Schule läuft. Die Familie zählt mehr als der Ort.
            </p>
            <p>Starte mit dem Gespräch, empfohlen 12 bis 18 Monate vorher, und sprich vorher mit der Schule.</p>
            <Link
              href="#beratung"
              className="group mt-2 inline-flex min-h-11 items-center gap-2 rounded-full border border-primary bg-primary px-5 text-sm font-medium text-white shadow-sm transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100"
            >
              Erstgespräch
              <ArrowRight className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0" aria-hidden />
            </Link>
          </div>
        ) : cms?.isFieldHidden("classic.fit.empty") && !cms.editMode ? null : (
          <EditableText
            cmsKey="classic.fit.empty"
            value="Wähle Klassenstufe, Dauer und Fokus. Danach steht hier, warum USA Classic passt und wann du starten solltest."
            label="USA Classic Check leer"
            as="p"
            className="text-sm leading-relaxed"
          />
        )}
      </div>
    </section>
  );
}
