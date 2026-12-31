const YOUTUBE = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/|youtube-nocookie\.com\/embed\/)([A-Za-z0-9_-]{6,20})/i;
const VIMEO = /vimeo\.com\/(?:video\/)?(\d{6,12})/i;
const OSM = /openstreetmap\.org\/export\/embed\.html/i;

export type ParsedEmbed = {
  provider: "youtube" | "vimeo" | "openstreetmap";
  src: string;
  title: string;
  host: string;
};

export function safeYoutubeId(value: string) {
  const id = value.trim();
  return /^[A-Za-z0-9_-]{6,20}$/.test(id) ? id : "";
}

export function parseEmbed(value: string): ParsedEmbed | null {
  const raw = value.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" || url.username || url.password) return null;
    const youtube = raw.match(YOUTUBE);
    if (youtube?.[1]) {
      return {
        provider: "youtube",
        src: `https://www.youtube-nocookie.com/embed/${youtube[1]}`,
        title: "YouTube-Video",
        host: "youtube.com",
      };
    }
    const vimeo = raw.match(VIMEO);
    if (vimeo?.[1] && /(^|\.)vimeo\.com$/i.test(url.hostname)) {
      return {
        provider: "vimeo",
        src: `https://player.vimeo.com/video/${vimeo[1]}`,
        title: "Vimeo-Video",
        host: "vimeo.com",
      };
    }
    if (OSM.test(raw) && /(^|\.)openstreetmap\.org$/i.test(url.hostname)) {
      return {
        provider: "openstreetmap",
        src: url.toString().slice(0, 500),
        title: "OpenStreetMap-Karte",
        host: "openstreetmap.org",
      };
    }
  } catch {
    return null;
  }
  return null;
}

export function embedHost(value: string) {
  return parseEmbed(value)?.host ?? "";
}
