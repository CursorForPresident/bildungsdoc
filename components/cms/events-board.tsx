import { publicEvents, type CmsEvent } from "@/lib/cms/events";

export function EventsBoard({ events }: { events?: CmsEvent[] }) {
  const items = publicEvents(events);
  if (items.length === 0) return null;
  return (
    <section className="mt-10" aria-label="Nächste Termine">
      <h2 className="font-display text-3xl font-medium tracking-[-0.03em]">Nächste Termine</h2>
      <ul className="mt-4 grid gap-3">
        {items.map((item) => (
          <li key={item.id} className="rounded-3xl border border-border px-4 py-3 text-sm">
            <p className="font-medium">{item.title}</p>
            <p className="mt-1 text-muted-foreground">
              {new Date(`${item.date}T${item.start}:00`).toLocaleString("de-DE", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}{" "}
              · {item.durationMin} Minuten · {item.place}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
