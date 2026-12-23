export const EVENT_STATUSES = ["draft", "live"] as const;
export type EventStatus = (typeof EVENT_STATUSES)[number];

export type CmsEvent = {
  id: string;
  title: string;
  date: string;
  start: string;
  durationMin: number;
  place: string;
  status: EventStatus;
};

const ID = /^[a-zA-Z0-9_-]{6,40}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^\d{2}:\d{2}$/;

function cleanText(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/<[^>]*>/g, "").replace(/\u0000/g, "").trim().slice(0, max);
}

export function defaultEvents(): CmsEvent[] {
  return [
    {
      id: "evtinfo910a",
      title: "Infoabend Klassen 9 und 10",
      date: "2026-12-08",
      start: "18:00",
      durationMin: 90,
      place: "Büro Dresden",
      status: "live",
    },
    {
      id: "evtinfo1113a",
      title: "Infoabend Klassen 11 bis 13",
      date: "2026-12-15",
      start: "18:00",
      durationMin: 90,
      place: "Büro Dresden",
      status: "live",
    },
    {
      id: "evtkarriere01",
      title: "KarriereStart Messe Dresden",
      date: "2027-01-22",
      start: "09:00",
      durationMin: 480,
      place: "Messe Dresden",
      status: "live",
    },
    {
      id: "evtzukunftnav",
      title: "Zukunftsnavi Bautzen",
      date: "2027-01-30",
      start: "09:00",
      durationMin: 360,
      place: "BSZ Bautzen",
      status: "live",
    },
    {
      id: "evtgoodbyego1",
      title: "Goodbye & Go",
      date: "2027-06-05",
      start: "15:00",
      durationMin: 150,
      place: "Landhaus Dresden",
      status: "live",
    },
  ];
}

export function sanitizeEvent(input: unknown): CmsEvent | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Record<string, unknown>;
  const id = typeof raw.id === "string" && ID.test(raw.id) ? raw.id : null;
  const title = cleanText(raw.title, 120);
  const date = typeof raw.date === "string" && DATE.test(raw.date) ? raw.date : "";
  const start = typeof raw.start === "string" && TIME.test(raw.start) ? raw.start : "18:00";
  const duration = Number(raw.durationMin);
  const durationMin = Number.isFinite(duration) ? Math.min(12 * 60, Math.max(15, Math.round(duration / 15) * 15)) : 90;
  if (!id || !title || !date) return null;
  return {
    id,
    title,
    date,
    start,
    durationMin,
    place: cleanText(raw.place, 120),
    status: raw.status === "draft" ? "draft" : "live",
  };
}

export function sanitizeEvents(input: unknown): CmsEvent[] {
  if (!Array.isArray(input)) return [];
  const out: CmsEvent[] = [];
  const seen = new Set<string>();
  for (const item of input) {
    if (out.length >= 80) break;
    const event = sanitizeEvent(item);
    if (!event || seen.has(event.id)) continue;
    seen.add(event.id);
    out.push(event);
  }
  return out;
}

export function publicEvents(events: CmsEvent[] | undefined) {
  const source = events && events.length > 0 ? events : defaultEvents();
  return source.filter((item) => item.status === "live").sort((a, b) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`));
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function stamp(date: string, time: string) {
  return `${date.replace(/-/g, "")}T${time.replace(":", "")}00`;
}

function addMinutes(date: string, time: string, minutes: number) {
  const start = new Date(`${date}T${time}:00`);
  const end = new Date(start.getTime() + minutes * 60_000);
  return `${end.getFullYear()}${pad(end.getMonth() + 1)}${pad(end.getDate())}T${pad(end.getHours())}${pad(end.getMinutes())}00`;
}

export function eventsToIcs(events: CmsEvent[]) {
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//bildungsdoc//Termine//DE", "CALSCALE:GREGORIAN"];
  for (const event of events) {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${event.id}@bildungsdoc.de`,
      `DTSTART:${stamp(event.date, event.start)}`,
      `DTEND:${addMinutes(event.date, event.start, event.durationMin)}`,
      `SUMMARY:${event.title.replace(/[,;]/g, " ")}`,
      `LOCATION:${event.place.replace(/[,;]/g, " ")}`,
      `STATUS:${event.status === "live" ? "CONFIRMED" : "TENTATIVE"}`,
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return `${lines.join("\r\n")}\r\n`;
}

export function eventsToCsv(events: CmsEvent[]) {
  const rows = ["id,title,date,start,durationMin,place,status"];
  for (const event of events) {
    const cells = [event.id, event.title, event.date, event.start, String(event.durationMin), event.place, event.status].map(
      (value) => `"${value.replace(/"/g, '""')}"`,
    );
    rows.push(cells.join(","));
  }
  return `${rows.join("\n")}\n`;
}

export function parseEventsCsv(text: string): CmsEvent[] {
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (lines.length < 2) return [];
  const out: CmsEvent[] = [];
  for (const line of lines.slice(1)) {
    const cells = line.split(",").map((cell) => cell.replace(/^"|"$/g, "").replace(/""/g, '"').trim());
    const event = sanitizeEvent({
      id: cells[0] || `e${Date.now().toString(36)}${out.length}`,
      title: cells[1],
      date: cells[2],
      start: cells[3],
      durationMin: Number(cells[4]),
      place: cells[5],
      status: cells[6] === "draft" ? "draft" : "live",
    });
    if (event) out.push(event);
  }
  return out;
}

export function parseEventsIcs(text: string): CmsEvent[] {
  const blocks = text.split("BEGIN:VEVENT").slice(1);
  const out: CmsEvent[] = [];
  for (const block of blocks) {
    const uid = /UID:([^\r\n]+)/.exec(block)?.[1]?.split("@")[0] ?? "";
    const summary = /SUMMARY:([^\r\n]+)/.exec(block)?.[1] ?? "";
    const location = /LOCATION:([^\r\n]+)/.exec(block)?.[1] ?? "";
    const start = /DTSTART:(\d{8})T(\d{2})(\d{2})/.exec(block);
    const end = /DTEND:(\d{8})T(\d{2})(\d{2})/.exec(block);
    if (!start) continue;
    const date = `${start[1].slice(0, 4)}-${start[1].slice(4, 6)}-${start[1].slice(6, 8)}`;
    const startTime = `${start[2]}:${start[3]}`;
    let durationMin = 90;
    if (end) {
      const from = new Date(`${date}T${startTime}:00`).getTime();
      const toDate = `${end[1].slice(0, 4)}-${end[1].slice(4, 6)}-${end[1].slice(6, 8)}`;
      const to = new Date(`${toDate}T${end[2]}:${end[3]}:00`).getTime();
      if (Number.isFinite(from) && Number.isFinite(to) && to > from) durationMin = Math.round((to - from) / 60_000);
    }
    const event = sanitizeEvent({
      id: ID.test(uid) ? uid : `e${Date.now().toString(36)}${out.length}`.slice(0, 40),
      title: summary,
      date,
      start: startTime,
      durationMin,
      place: location,
      status: /STATUS:TENTATIVE/.test(block) ? "draft" : "live",
    });
    if (event) out.push(event);
  }
  return out;
}

export function newEventId() {
  return `e${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`.slice(0, 40);
}
