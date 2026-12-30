import { programs, type Program } from "@/lib/site-content";

export const auslandProgramOrder = [
  "schuelersprachreisen",
  "schueleraustausch",
  "usa-classic",
  "auslandsjahr",
  "work-and-travel",
  "freiwilligenarbeit",
  "sprachreisen-erwachsene",
  "auslandspraktikum",
  "kurzprogramme",
] as const;

export function sortAuslandPrograms(items: Program[] = programs) {
  const rank = new Map<string, number>(auslandProgramOrder.map((slug, index) => [slug, index]));
  return items
    .filter((program) => program.group !== "orientierung")
    .slice()
    .sort((a, b) => (rank.get(a.slug) ?? 99) - (rank.get(b.slug) ?? 99));
}

export function programmeGroups() {
  const ordered = sortAuslandPrograms();
  return [
    {
      id: "schule" as const,
      items: ordered.filter((program) => program.group === "schule" && program.slug !== "kurzprogramme"),
    },
    {
      id: "danach" as const,
      items: ordered.filter((program) => program.group === "danach"),
    },
    {
      id: "kurz" as const,
      items: ordered.filter((program) => program.slug === "kurzprogramme"),
    },
    {
      id: "orientierung" as const,
      items: programs.filter((program) => program.group === "orientierung"),
    },
  ];
}
