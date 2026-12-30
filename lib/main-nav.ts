export type NavLink = { label: string; href: string; children?: NavLink[] };
export type NavItem = NavLink & { children?: NavLink[] };

export const mainNav: NavItem[] = [
  { label: "Home", href: "/" },
  {
    label: "Beratung",
    href: "/beratung",
    children: [
      { label: "Abbruch – Abitur, Studium, Ausbildung", href: "/beratung-abbruch-schule-ausbildung-studium" },
      {
        label: "Auslandsaufenthalte",
        href: "/auslandsberatung",
        children: [
          { label: "Auslandsjahr, ab 18 Jahre", href: "/beratung-auslandsjahr" },
          { label: "Kurzprogramme", href: "/beratung-kurzprogramme-ausland" },
          {
            label: "Schüleraustausch, High School",
            href: "/beratung-schueleraustausch",
            children: [{ label: "HSY USA Classic", href: "/programme/usa-classic" }],
          },
          { label: "(Schüler)Sprachreisen, 11+, 16+, 30+, 50+", href: "/beratung-sprachreisen" },
        ],
      },
      { label: "Berufsorientierung nach Abitur & Schule", href: "/beratung-berufsorientierung" },
    ],
  },
  {
    label: "Ausland",
    href: "/programme",
    children: [
      {
        label: "bildungsdoc® Katalog",
        href: "/katalog",
        children: [{ label: "Inhaltsverzeichnis", href: "/katalog/inhaltsverzeichnis" }],
      },
      { label: "Was tun nach dem Abitur?", href: "/nach-dem-abi" },
      { label: "Auslandsjahr nach dem Abitur", href: "/programme/auslandsjahr" },
      { label: "Kurzprogramme im Ausland", href: "/programme/kurzprogramme" },
      { label: "Auslandsförderung", href: "/programme/auslandsfoerderung" },
      { label: "Adventure Tours", href: "/abenteuerreisen" },
      { label: "Au Pair im Ausland", href: "/au-pair" },
      { label: "Auslandspraktikum", href: "/programme/auslandspraktikum" },
      { label: "Auslandsversicherungen", href: "/auslandsversicherungen" },
      { label: "Freiwilligenarbeit", href: "/programme/freiwilligenarbeit" },
      { label: "„Intelligentes Work & Travel“", href: "/programme/work-and-travel" },
      {
        label: "Schüleraustausch, High School",
        href: "/programme/schueleraustausch",
        children: [{ label: "HSY USA Classic", href: "/programme/usa-classic" }],
      },
      { label: "Schülersprachreisen (11-20 Jahre)", href: "/programme/schuelersprachreisen" },
      { label: "Sprachreisen für Erwachsene, 30+, 50+", href: "/programme/sprachreisen-erwachsene" },
      { label: "WWOOFing", href: "/wwoofing" },
    ],
  },
  {
    label: "Podcast/Videos",
    href: "/podcast",
    children: [
      {
        label: "Podcast",
        href: "/podcast",
        children: [
          { label: "Auslandsjahr, 18+", href: "/podcast-auslandsjahr-nach-der-schule" },
          { label: "Lebenswege, geprägt durchs Ausland", href: "/podcast-lebenswege-mit-auslandsjahren" },
          { label: "Schüleraustausch, High School, College", href: "/podcast-high-school-year" },
          { label: "(Schüler)Sprachreisen", href: "/podcast-sprachreisen" },
        ],
      },
      { label: "Videos", href: "/videos" },
    ],
  },
  {
    label: "Veranstaltungen",
    href: "/veranstaltungen",
    children: [
      { label: "Veranstaltungskalender", href: "/veranstaltungen" },
      { label: "Goodbye & Go!", href: "/goodbye-and-go" },
      { label: "Infoveranstaltung Klassen 9/10", href: "/infoveranstaltung-schuelersprachreise-schueleraustausch" },
      { label: "Infoveranstaltung Klassen 11/12/13", href: "/infoveranstaltung-auslandsjahr" },
    ],
  },
  { label: "Kontakt", href: "/kontakt" },
  {
    label: "Arbeitswelt",
    href: "/arbeitswelt-von-morgen",
    children: [
      { label: "Arbeitswelt von morgen", href: "/arbeitswelt-von-morgen" },
      { label: "Arbeitsmarkt der Zukunft", href: "/arbeitsmarkt-der-zukunft" },
      { label: "Finde deinen Weg", href: "/finde-deinen-weg" },
      { label: "Nach dem Abi", href: "/nach-dem-abi" },
      { label: "Studium oder Ausbildung", href: "/programme/studium-oder-ausbildung" },
    ],
  },
  { label: "Blog", href: "/blog" },
  { label: "Suche", href: "/suche" },
];
