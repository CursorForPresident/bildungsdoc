import { editorialMenu, editorialPages } from "@/lib/editorial-pages";
import { programs } from "@/lib/site-content";

export type NavLink = { label: string; href: string };
export type NavItem = NavLink & { children?: NavLink[] };

function byLabel(a: NavLink, b: NavLink) {
  return a.label.localeCompare(b.label, "de");
}

function uniqueSorted(links: NavLink[]) {
  const seen = new Set<string>();
  return links
    .filter((item) => {
      if (seen.has(item.href)) return false;
      seen.add(item.href);
      return true;
    })
    .sort(byLabel);
}

function uniqueByHref(links: NavLink[]) {
  const seen = new Set<string>();
  return links.filter((item) => {
    if (seen.has(item.href)) return false;
    seen.add(item.href);
    return true;
  });
}

function editorialProgrammeLinks(): NavLink[] {
  return editorialPages
    .filter((page) => page.parent?.href === "/programme")
    .map((page) => ({
      label:
        page.href === "/nach-dem-abi"
          ? "Nach dem Abi"
          : page.href === "/finde-deinen-weg"
            ? "Finde deinen Weg"
            : page.href === "/au-pair"
              ? "Au Pair"
              : page.title,
      href: page.href,
    }));
}

const programmeChildren = uniqueByHref([
  ...programs.map((program) => ({ label: program.nav, href: `/programme/${program.slug}` })),
  ...editorialProgrammeLinks(),
  { label: "Katalog", href: "/katalog" },
]);

export const mainNav: NavItem[] = [
  {
    label: "Home",
    href: "/",
    children: uniqueSorted([
      { label: "Ablauf", href: "/ablauf" },
      { label: "FAQ", href: "/faq" },
      { label: "Katalog", href: "/katalog" },
      { label: "Über uns", href: "/ueber-uns" },
    ]),
  },
  {
    label: "Beratung",
    href: "/beratung",
    children: uniqueSorted([
      ...editorialMenu("beratung").map((item) =>
        item.href === "/auslandsberatung" ? { ...item, label: "Auslandsaufenthalte" } : item,
      ),
      { label: "Ablauf", href: "/ablauf" },
      { label: "Kontakt", href: "/kontakt" },
    ]),
  },
  {
    label: "Ausland",
    href: "/programme",
    children: programmeChildren,
  },
  {
    label: "Podcast/Videos",
    href: "/podcast",
    children: uniqueSorted([...editorialMenu("podcast"), { label: "Videos", href: "/videos" }]),
  },
  {
    label: "Veranstaltungen",
    href: "/veranstaltungen",
    children: uniqueSorted(editorialMenu("veranstaltungen")),
  },
  {
    label: "Kontakt",
    href: "/kontakt",
    children: uniqueSorted([
      { label: "Ablauf", href: "/ablauf" },
      { label: "Beratung", href: "/beratung" },
    ]),
  },
  {
    label: "Arbeitswelt",
    href: "/arbeitswelt-von-morgen",
    children: uniqueSorted([
      { label: "Arbeitsmarkt der Zukunft", href: "/arbeitsmarkt-der-zukunft" },
      { label: "Arbeitswelt Programm", href: "/programme/arbeitswelt" },
      { label: "Finde deinen Weg", href: "/finde-deinen-weg" },
      { label: "Nach dem Abi", href: "/nach-dem-abi" },
    ]),
  },
  {
    label: "Blog",
    href: "/blog",
    children: uniqueSorted([{ label: "FAQ", href: "/faq" }]),
  },
  { label: "Suche", href: "/suche" },
];
