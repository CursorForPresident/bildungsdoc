export type Photo = {
  src: string;
  alt: string;
  width: number;
  height: number;
  position: string;
  source: "bildungsdoc.de" | "pexels.com";
};

export function pexels(
  id: number,
  alt: string,
  position = "center",
  width = 1800,
  height = 1200,
): Photo {
  return {
    src: `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`,
    alt,
    width,
    height,
    position,
    source: "pexels.com",
  };
}

export const logo: Photo = {
  src: "https://www.bildungsdoc.de/wp-content/uploads/2021/04/bildungsdoc-Eule-icon.png",
  alt: "Logo von bildungsdoc, grüne Eule",
  width: 150,
  height: 150,
  position: "center",
  source: "bildungsdoc.de",
};

export const brandGroup: Photo = {
  src: "https://www.bildungsdoc.de/wp-content/uploads/2026/09/bildungsdoc_auslandsjahr-zukunft-persoenlichkeit.jpg",
  alt: "Vier junge Männer mit bildungsdoc-Buchstaben vor der Golden Gate Bridge",
  width: 1448,
  height: 1086,
  position: "center 45%",
  source: "bildungsdoc.de",
};

export const photos = {
  campusWalk: pexels(
    7972324,
    "Drei Studierende mit Unterlagen gehen über einen Campus",
    "center 35%",
  ),
  libraryTrio: pexels(
    8199628,
    "Drei junge Menschen in einer Bibliothek zwischen Sprachbüchern",
    "center 30%",
  ),
  classroom: pexels(
    8423431,
    "Jugendliche stehen in einem hellen Klassenzimmer zusammen",
    "center 40%",
  ),
  libraryGroup: pexels(
    5940844,
    "Eine kleine Gruppe arbeitet gemeinsam an einem Tisch in einer Hochschulbibliothek",
    "center 45%",
  ),
  hikers: pexels(
    4015175,
    "Zwei Menschen mit Rucksäcken stehen an einem Bergsee",
    "center 60%",
  ),
  passport: pexels(
    7009831,
    "Eine Hand hält einen Reisepass über einem Koffer und einem kleinen Globus",
    "center",
  ),
  courtyard: pexels(
    2676888,
    "Zwei Jugendliche mit Rucksäcken gehen über einen Schulhof",
    "center 40%",
  ),
  counseling: pexels(
    8559997,
    "Zwei junge Erwachsene im Gespräch mit einer Beraterin",
    "center 30%",
  ),
  session: pexels(
    7176302,
    "Junge Frauen im Gespräch in einem hellen Beratungsraum",
    "center 35%",
  ),
  language: pexels(
    5649423,
    "Sprachlernmaterial und eine britische Flagge auf einem Wohnzimmertisch",
    "center 55%",
  ),
  lecture: pexels(
    8197508,
    "Junge Menschen mit Laptops in einem Hörsaal",
    "center 40%",
  ),
  schoolBus: pexels(
    5896472,
    "Schülerinnen stehen an einem gelben Schulbus",
    "center 45%",
    1800,
    1136,
  ),
  familyDinner: pexels(
    4262174,
    "Eine Familie sitzt zusammen beim Essen am Tisch",
    "center 40%",
    1800,
    1201,
  ),
  schoolGym: pexels(
    7407366,
    "Schülerinnen und Schüler gehen durch eine Schulsporthalle",
    "center 45%",
    1800,
    1200,
  ),
  suitcase: pexels(
    3885537,
    "Eine junge Reisende mit Koffer auf dem Weg",
    "center 30%",
    1800,
    1200,
  ),
};
