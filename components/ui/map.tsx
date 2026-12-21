export type MapStop = {
  lat: number;
  lng: number;
  label: string;
};

type Pin = MapStop & { x: number; y: number };

const WIDTH = 139;
const HEIGHT = 70;

const knownPins: Record<string, { x: number; y: number }> = {
  "52.52,13.405": { x: 75, y: 16.45 },
  "56.130366,-106.346771": { x: 25.5, y: 13.86 },
  "37.09024,-95.712891": { x: 29.5, y: 25.98 },
  "36.204824,138.252924": { x: 126.5, y: 25.98 },
  "-25.274398,133.775136": { x: 125, y: 52.83 },
  "-40.900557,174.885971": { x: 138, y: 60.62 },
};

function pinFor(stop: MapStop): Pin | null {
  const known = knownPins[`${stop.lat},${stop.lng}`];
  if (!known) return null;
  return { ...stop, ...known };
}

function arc(start: Pin, end: Pin) {
  const lift = Math.min(16, Math.hypot(end.x - start.x, end.y - start.y) * 0.18);
  const midX = (start.x + end.x) / 2;
  const midY = Math.max(3, Math.min(start.y, end.y) - lift);
  return `M ${start.x} ${start.y} Q ${midX} ${midY} ${end.x} ${end.y}`;
}

export function WorldMap({ origin, destinations }: { origin: MapStop; destinations: MapStop[] }) {
  const from = pinFor(origin);
  const to = destinations.map(pinFor).filter((pin): pin is Pin => pin !== null);
  const label = [origin.label, ...destinations.map((stop) => stop.label)].join(", ");

  return (
    <div className="relative w-full overflow-hidden" role="img" aria-label={`Linien ab ${label}`}>
      <img
        alt=""
        src="/maps/world-dots.svg"
        width={WIDTH}
        height={HEIGHT}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="block h-auto w-full max-w-full select-none"
      />
      {from ? (
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
          {to.map((stop, index) => (
            <path
              key={stop.label}
              className="map-arc"
              d={arc(from, stop)}
              fill="none"
              stroke="#0a0a0a"
              strokeWidth="0.35"
              pathLength={1}
              style={{ animationDelay: `${index * 80}ms` }}
            />
          ))}
          <circle cx={from.x} cy={from.y} r="0.7" fill="#0a0a0a" />
          {to.map((stop) => (
            <circle key={`${stop.label}-dot`} cx={stop.x} cy={stop.y} r="0.55" fill="#0a0a0a" />
          ))}
        </svg>
      ) : null}
    </div>
  );
}
