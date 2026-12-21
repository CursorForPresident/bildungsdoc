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

export const photos = {
  campusWalk: pexels(
    1454360,
    "Studierende mit Rucksäcken gehen über einen Campus",
    "center top",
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
    "Zwei Jugendliche mit Rucksäcken gehen durch ein Gebäude",
    "center top",
  ),
  counseling: pexels(
    1595391,
    "Eine Gruppe spricht an einem Tisch",
    "center top",
  ),
  session: pexels(
    1181622,
    "Eine Runde arbeitet gemeinsam an einem Tisch",
    "center top",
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
    "center top",
    1800,
    1136,
  ),
  familyDinner: pexels(
    1128318,
    "Eltern begleiten ihr Kind auf dem Fahrrad",
    "center top",
  ),
  schoolGym: pexels(
    5905445,
    "Klassenzimmer mit Whiteboard, Rucksäcken und Heften",
    "center",
  ),
  suitcase: pexels(
    1008155,
    "Eine Reisende zieht einen Koffer durch einen Flughafen",
    "center top",
  ),
  friendsCampus: pexels(
    1438081,
    "Ein Student arbeitet mit einem Laptop auf einer Treppe",
    "center top",
  ),
  travelFriends: pexels(
    1205651,
    "Absolventinnen und Absolventen werfen Hüte in die Luft",
    "center top",
  ),
  studyTable: pexels(
    4145153,
    "Ein Kind folgt dem Unterricht am Computer",
    "center top",
  ),
  cityWalk: pexels(
    3184360,
    "Eine Gruppe arbeitet gemeinsam an einem Holztisch",
    "center top",
  ),
  reading: pexels(
    3769021,
    "Eine junge Frau sitzt lächelnd am Laptop",
    "center top",
  ),
  mapPlanning: pexels(
    5212317,
    "Eine Lehrerin steht vor einer beschriebenen Tafel",
    "center top",
  ),
};

const blogPool: Photo[] = [
  photos.campusWalk,
  photos.libraryTrio,
  photos.hikers,
  photos.courtyard,
  photos.counseling,
  photos.session,
  photos.language,
  photos.schoolBus,
  photos.familyDinner,
  photos.suitcase,
  photos.friendsCampus,
  photos.travelFriends,
  photos.studyTable,
  photos.cityWalk,
  photos.reading,
  photos.classroom,
  photos.passport,
  photos.libraryGroup,
];

export function blogPhotoFor(slug: string): Photo {
  let hash = 0;
  for (let index = 0; index < slug.length; index += 1) {
    hash = (hash * 31 + slug.charCodeAt(index)) >>> 0;
  }
  return blogPool[hash % blogPool.length] ?? photos.campusWalk;
}
