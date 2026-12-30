import { emptyPageBlock, newBlockId, type PageBlock } from "@/lib/cms/page-blocks";

export const PAGE_TEMPLATES = [
  { id: "blank", label: "Leer", hint: "Titel, dann selbst Abschnitte schreiben." },
  { id: "article", label: "Artikel", hint: "Überschrift, Text, Liste und Bild." },
  { id: "landing", label: "Landing", hint: "Einstieg, zwei Abschnitte, Kontaktzeile." },
  { id: "faq", label: "FAQ", hint: "Fragen und Kontaktlink." },
] as const;

export type PageTemplateId = (typeof PAGE_TEMPLATES)[number]["id"];

export function blocksForTemplate(template: string): PageBlock[] {
  if (template === "blank") return [];
  if (template === "faq") {
    return [emptyPageBlock("faqLink", newBlockId()), emptyPageBlock("faqLink", newBlockId())];
  }
  if (template === "landing") {
    return [
      emptyPageBlock("headingText", newBlockId()),
      emptyPageBlock("imageText", newBlockId()),
      { ...emptyPageBlock("faqLink", newBlockId()), href: "/kontakt", label: "Beratung anfragen" },
    ];
  }
  return [emptyPageBlock("headingText", newBlockId()), emptyPageBlock("text", newBlockId()), emptyPageBlock("list", newBlockId()), emptyPageBlock("imageText", newBlockId())];
}
