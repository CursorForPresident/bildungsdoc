"use client";

import { useState } from "react";
import { parentTabCards, studentCards } from "@/lib/usa-classic";

const tabs = [
  { id: "schueler", label: "Für Schüler" },
  { id: "eltern", label: "Für Eltern" },
] as const;

export function UsaClassicTabs() {
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("schueler");
  const cards = tab === "schueler" ? studentCards : parentTabCards;

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Für Schüler oder Eltern">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={`btn ${tab === item.id ? "btn-solid" : "btn-ghost border border-border"}`}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2" role="tabpanel">
        {cards.map((card) => (
          <article key={card.title} className="rounded-3xl bg-secondary p-5">
            <h3 className="text-lg font-medium leading-snug">{card.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-foreground/75">{card.text}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
