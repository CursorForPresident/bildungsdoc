"use client";

import DottedMap from "dotted-map/without-countries";
import { motion, useReducedMotion } from "framer-motion";
import { useMemo } from "react";
import world from "@/lib/dotted-world.json";

export type MapStop = {
  lat: number;
  lng: number;
  label: string;
};

type Pin = MapStop & { x: number; y: number };

const EASE = [0.23, 1, 0.32, 1] as const;

function arc(start: Pin, end: Pin) {
  const lift = Math.min(16, Math.hypot(end.x - start.x, end.y - start.y) * 0.18);
  const midX = (start.x + end.x) / 2;
  const midY = Math.max(3, Math.min(start.y, end.y) - lift);
  return `M ${start.x} ${start.y} Q ${midX} ${midY} ${end.x} ${end.y}`;
}

export function WorldMap({ origin, destinations }: { origin: MapStop; destinations: MapStop[] }) {
  const reduce = useReducedMotion();
  const map = useMemo(() => {
    const dotted = new DottedMap({ map: world as ConstructorParameters<typeof DottedMap>[0]["map"] });
    const place = (stop: MapStop): Pin | null => {
      const pin = dotted.getPin({ lat: stop.lat, lng: stop.lng });
      if (!pin) return null;
      const x = Math.min(dotted.image.width - 1, Math.max(1, pin.x));
      const y = Math.min(dotted.image.height - 1, Math.max(1, pin.y));
      return { ...stop, x, y };
    };
    const from = place(origin);
    const to = destinations.map(place).filter((pin): pin is Pin => pin !== null);
    return {
      svg: dotted.getSVG({
        radius: 0.22,
        color: "#0a0a0a40",
        shape: "circle",
        backgroundColor: "transparent",
      }),
      width: dotted.image.width,
      height: dotted.image.height,
      from,
      to,
    };
  }, [origin, destinations]);

  const label = [origin.label, ...destinations.map((stop) => stop.label)].join(", ");

  return (
    <div className="relative w-full overflow-hidden" role="img" aria-label={`Linien ab ${label}`}>
      <img
        alt=""
        draggable={false}
        src={`data:image/svg+xml;utf8,${encodeURIComponent(map.svg)}`}
        className="block h-auto w-full max-w-full select-none"
      />
      {map.from ? (
        <svg
          viewBox={`0 0 ${map.width} ${map.height}`}
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden
        >
          {map.to.map((stop) => (
            <motion.path
              key={stop.label}
              d={arc(map.from as Pin, stop)}
              fill="none"
              stroke="#0a0a0a"
              strokeWidth="0.35"
              initial={{ pathLength: reduce ? 1 : 0 }}
              animate={{ pathLength: 1 }}
              transition={reduce ? { duration: 0 } : { duration: 1.1, ease: EASE }}
            />
          ))}
          <circle cx={map.from.x} cy={map.from.y} r="0.7" fill="#0a0a0a" />
          {map.to.map((stop) => (
            <circle key={`${stop.label}-dot`} cx={stop.x} cy={stop.y} r="0.55" fill="#0a0a0a" />
          ))}
        </svg>
      ) : null}
    </div>
  );
}
