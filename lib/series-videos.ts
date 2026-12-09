export type SeriesThemeId = "work-and-travel" | "high-school" | "sprachreisen" | "kurz-frei" | "arbeitswelt";

export const seriesThemes: { id: SeriesThemeId; day: string; label: string }[] = [
  { id: "work-and-travel", day: "Montag", label: "Work & Travel" },
  { id: "high-school", day: "Dienstag", label: "High School und USA Classic" },
  { id: "sprachreisen", day: "Mittwoch", label: "Sprachreisen" },
  { id: "kurz-frei", day: "Donnerstag", label: "Kurzprogramme und Freiwilligenarbeit" },
  { id: "arbeitswelt", day: "Freitag", label: "Arbeitswelt" },
];

export type SeriesVideo = {
  id: string;
  title: string;
  themes: SeriesThemeId[];
  keywords: string[];
};

export const seriesVideos: SeriesVideo[] = [
  {
    id: "qNMgrjqAEXQ",
    title: "Rückblick auf ein High School Year in den USA",
    themes: ["high-school"],
    keywords: ["high school", "usa", "classic", "rückblick"],
  },
  {
    id: "IipLfDzXDJ4",
    title: "Start in ein High School Year in den USA",
    themes: ["high-school"],
    keywords: ["high school", "usa", "classic", "start"],
  },
  {
    id: "npA_ISyaeYU",
    title: "High School in den USA und Australien: Gastfamilien ohne Bezahlung",
    themes: ["high-school"],
    keywords: ["high school", "usa", "australien", "gastfamilie"],
  },
  {
    id: "ANEQE-H5Thk",
    title: "Erlebnisbericht zu einem High School Year in den USA",
    themes: ["high-school"],
    keywords: ["high school", "usa", "classic", "erlebnis"],
  },
  {
    id: "mSaPsNW-EL8",
    title: "High School Year: Dauer, Sprache, Planung",
    themes: ["high-school"],
    keywords: ["high school", "dauer", "sprache", "planung"],
  },
  {
    id: "D0JtB6EJIiU",
    title: "Stundenplan mit berufsorientierten Fächern",
    themes: ["high-school", "arbeitswelt"],
    keywords: ["stundenplan", "fächer", "beruf", "arbeitswelt", "high school"],
  },
  {
    id: "LJF53dM8C_U",
    title: "Einblicke in ein High School Year in den USA",
    themes: ["high-school"],
    keywords: ["high school", "usa", "einblicke"],
  },
  {
    id: "WdH5cb1Zd4Q",
    title: "Beratung zum Schüleraustausch",
    themes: ["high-school"],
    keywords: ["beratung", "schüleraustausch", "high school"],
  },
];
