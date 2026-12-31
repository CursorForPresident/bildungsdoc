"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import type { Photo } from "@/lib/photos";

type Props = {
  photo: Photo;
  className?: string;
  sizes?: string;
  priority?: boolean;
  preload?: boolean;
  imageStyle?: CSSProperties;
};

export function canOptimizeImage(src: string) {
  if (src.startsWith("/")) return true;
  try {
    const host = new URL(src).hostname;
    return host === "www.bildungsdoc.de" || host === "images.pexels.com" || host.endsWith(".vercel-storage.com");
  } catch {
    return false;
  }
}

function ImageFallback({ photo, className }: { photo: Photo; className?: string }) {
  return (
    <span
      role="img"
      aria-label={photo.alt || "Bild nicht verfügbar"}
      className={`flex h-full w-full items-center justify-center bg-secondary px-3 text-center text-sm text-muted-foreground ${className ?? ""}`}
    >
      {photo.alt || "Bild nicht verfügbar"}
    </span>
  );
}

export function SiteImage({ photo, className, sizes = "100vw", priority = false, preload = priority, imageStyle }: Props) {
  const [failed, setFailed] = useState(false);
  const position = String(imageStyle?.objectPosition ?? photo.position);
  const contain = imageStyle?.objectFit === "contain";
  const top = /\btop\b/.test(position);
  const fitClass = contain ? "object-contain" : top ? "object-cover object-top" : "object-cover";

  function markFailed() {
    setFailed(true);
  }

  if (failed || !photo.src) {
    return <ImageFallback photo={photo} className={className} />;
  }

  if (!canOptimizeImage(photo.src)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        key={photo.src}
        src={photo.src}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
        className={`h-full w-full ${fitClass} ${className ?? ""}`}
        style={{ objectPosition: position, ...imageStyle }}
        onError={markFailed}
        onLoad={(event) => {
          if (event.currentTarget.naturalWidth === 0) markFailed();
        }}
      />
    );
  }
  const frame = className?.includes("absolute") ? className : `relative block h-full w-full ${className ?? ""}`;
  return (
    <span className={frame}>
      <Image
        key={photo.src}
        src={photo.src}
        alt={photo.alt}
        fill
        preload={preload}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        sizes={sizes}
        className={fitClass}
        style={{ objectPosition: position, objectFit: imageStyle?.objectFit, ...imageStyle }}
        onError={markFailed}
        onLoad={(event) => {
          if (event.currentTarget.naturalWidth === 0) markFailed();
        }}
      />
    </span>
  );
}
