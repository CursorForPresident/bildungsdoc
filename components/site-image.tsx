import type { Photo } from "@/lib/photos";

type SiteImageProps = {
  photo: Photo;
  priority?: boolean;
  sizes?: string;
  className?: string;
};

export function SiteImage({
  photo,
  priority = false,
  sizes = "(max-width: 768px) 100vw, (max-width: 1440px) 50vw, 720px",
  className = "",
}: SiteImageProps) {
  return (
    <img
      src={photo.src}
      alt={photo.alt}
      width={photo.width}
      height={photo.height}
      sizes={sizes}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      className={`h-full w-full object-cover ${className}`}
      style={{ objectPosition: photo.position }}
    />
  );
}
