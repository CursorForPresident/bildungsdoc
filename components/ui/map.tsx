"use client";

import { useEffect, useRef, useState } from "react";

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
  "36.204824,138.252924": { x: 122.5, y: 25.98 },
  "-25.274398,133.775136": { x: 121.5, y: 52.83 },
  "-40.900557,174.885971": { x: 129.5, y: 58.4 },
};

function pinFor(stop: MapStop): Pin | null {
  const known = knownPins[`${stop.lat},${stop.lng}`];
  if (!known) return null;
  return { ...stop, ...known };
}

function arc(start: Pin, end: Pin) {
  const lift = Math.min(12, Math.hypot(end.x - start.x, end.y - start.y) * 0.14);
  const midX = Math.max(6, Math.min(WIDTH - 6, (start.x + end.x) / 2));
  const midY = Math.max(4, Math.min(start.y, end.y) - lift);
  return `M ${start.x} ${start.y} Q ${midX} ${midY} ${end.x} ${end.y}`;
}

export function WorldMap({ origin, destinations }: { origin: MapStop; destinations: MapStop[] }) {
  const from = pinFor(origin);
  const to = destinations.map(pinFor).filter((pin): pin is Pin => pin !== null);
  const label = [origin.label, ...destinations.map((stop) => stop.label)].join(", ");
  const ref = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      const frame = window.requestAnimationFrame(() => setDrawn(true));
      return () => window.cancelAnimationFrame(frame);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setDrawn(true);
        observer.disconnect();
      },
      { threshold: 0.35, rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`relative w-full overflow-hidden ${drawn ? "map-ready" : ""}`} role="img" aria-label={`Linien ab ${label}`}>
      <img
        alt=""
        src="/maps/world-dots.svg"
        width={WIDTH}
        height={HEIGHT}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="world-map-dots block h-auto w-full max-w-full select-none"
      />
      {from ? (
        <svg viewBox={`-3 -4 ${WIDTH + 6} ${HEIGHT + 8}`} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
          {to.map((stop, index) => (
            <path
              key={stop.label}
              className="map-arc"
              d={arc(from, stop)}
              fill="none"
              stroke="#0a0a0a"
              strokeWidth="0.7"
              pathLength={1}
              style={{ animationDelay: `${index * 80}ms` }}
            />
          ))}
          <circle cx={from.x} cy={from.y} r="1.15" fill="#0a0a0a" />
          {to.map((stop) => (
            <circle key={`${stop.label}-dot`} cx={stop.x} cy={stop.y} r="0.95" fill="#0a0a0a" />
          ))}
        </svg>
      ) : null}
    </div>
  );
}
