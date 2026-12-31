"use client";

import { useState } from "react";
import { useMediaConsent } from "@/components/cookie-banner";
import { safeYoutubeId } from "@/lib/cms/embed";

export function YoutubeEmbed({
  id,
  title,
  className,
  autoplay = false,
}: {
  id: string;
  title: string;
  className?: string;
  autoplay?: boolean;
}) {
  const media = useMediaConsent();
  const [clicked, setClicked] = useState(false);
  const videoId = safeYoutubeId(id);
  const allowed = Boolean(videoId) && (media || clicked);

  if (!videoId) {
    return (
      <div className={`flex h-full min-h-40 w-full items-center justify-center bg-neutral-900 px-4 py-6 text-center text-sm text-white ${className ?? ""}`}>
        Dieses Video kann gerade nicht geladen werden.
      </div>
    );
  }

  if (allowed) {
    return (
      <iframe
        title={title}
        src={`https://www.youtube-nocookie.com/embed/${videoId}${autoplay ? "?autoplay=1&rel=0" : ""}`}
        className={className ?? "h-full w-full border-0"}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
    );
  }

  return (
    <div className={`relative flex h-full min-h-40 w-full flex-col items-center justify-center gap-3 bg-neutral-900 px-4 py-6 text-center text-white ${className ?? ""}`}>
      <p className="relative z-10 max-w-md text-sm leading-relaxed">
        Dieses Video kommt von YouTube. Beim Laden wird Ihre IP-Adresse an YouTube übermittelt.
      </p>
      <button
        type="button"
        className="btn btn-light relative z-10 min-h-11 min-w-11"
        aria-label="YouTube-Video laden"
        onClick={() => setClicked(true)}
      >
        Video laden
      </button>
    </div>
  );
}
