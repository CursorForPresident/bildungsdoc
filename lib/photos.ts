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
    1454360,
    "Studierende mit Rucksäcken gehen über einen Campus",
    "center 35%",
  ),
  libraryTrio: pexels(
    1438072,
    "Drei Studierende sitzen mit einem Laptop auf einer Treppe",
    "center top",
  ),
  classroom: pexels(
    256395,
    "Klassenzimmer mit Tischen und Stühlen",
    "center",
  ),
  libraryGroup: pexels(
    256541,
    "Regale in einer Hochschulbibliothek",
    "center",
  ),
  hikers: pexels(
    4015175,
    "Zwei Menschen mit Rucksäcken stehen an einem Bergsee",
    "center top",
  ),
  passport: pexels(
    7368202,
    "Reisepass und Reiseunterlagen bei einem geöffneten Koffer",
    "center",
  ),
  courtyard: pexels(
    2676888,
    "Zwei Jugendliche mit Rucksäcken gehen über einen Schulhof",
    "center 40%",
  ),
  counseling: pexels(
    1595391,
    "Eine Gruppe spricht an einem Tisch",
    "center 40%",
  ),
  session: pexels(
    1181622,
    "Eine Runde arbeitet gemeinsam an einem Tisch",
    "center 40%",
  ),
  language: pexels(
    5649423,
    "Sprachlernmaterial und eine britische Flagge auf einem Wohnzimmertisch",
    "center 55%",
  ),
  lecture: pexels(
    207691,
    "Leerer Hörsaal mit Holzbänken",
    "center 45%",
  ),
  schoolBus: pexels(
    5896472,
    "Schülerinnen stehen an einem gelben Schulbus",
    "center 45%",
    1800,
    1136,
  ),
  familyDinner: pexels(
    1128318,
    "Eltern begleiten ihr Kind auf dem Fahrrad",
    "center 40%",
  ),
  schoolGym: pexels(
    5905445,
    "Klassenzimmer mit Tafel, Rucksäcken und Heften",
    "center",
  ),
  suitcase: pexels(
    1008155,
    "Eine Reisende zieht einen Koffer durch einen Flughafen",
    "center 40%",
  ),
};
