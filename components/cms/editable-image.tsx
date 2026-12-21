"use client";

import { FieldShell } from "@/components/cms/field-shell";
import { useCmsOptional } from "@/components/cms/content-provider";
import { SiteImage } from "@/components/site-image";
import { imageStyleToCss } from "@/lib/cms/styles";
import type { Photo } from "@/lib/photos";

type Props = {
  cmsKey: string;
  photo: Photo;
  label?: string;
  priority?: boolean;
  sizes?: string;
  className?: string;
  frameClassName?: string;
  pencilClassName?: string;
};

export function EditableImage({
  cmsKey,
  photo,
  label,
  priority,
  sizes,
  className,
  frameClassName,
  pencilClassName,
}: Props) {
  const cms = useCmsOptional();
  const src = cms?.image(cmsKey, photo.src) ?? photo.src;
  const alt = cms?.text(`${cmsKey}.alt`, photo.alt) ?? photo.alt;
  const next = { ...photo, src, alt: alt || photo.alt };
  const title = label || photo.alt || cmsKey;
  const imageStyle = imageStyleToCss(cms?.style(cmsKey), photo.position);

  if (!cms?.editMode) {
    return <SiteImage photo={next} priority={priority} sizes={sizes} className={className} imageStyle={imageStyle} />;
  }

  return (
    <FieldShell
      label={title}
      fieldKey={cmsKey}
      kind="image"
      value={src}
      fallback={photo.src}
      styleValue={cms.style(cmsKey)}
      onChange={(value) => cms.setImage(cmsKey, value)}
      onStyleChange={(value) => cms.setStyle(cmsKey, value)}
      pencilClassName={pencilClassName}
      className={`z-0 h-full w-full overflow-hidden rounded-[inherit] ${className?.includes("absolute") ? className : ""} ${frameClassName ?? ""}`}
    >
      <SiteImage
        photo={next}
        priority={priority}
        sizes={sizes}
        className={className?.includes("absolute") ? "absolute inset-0" : className}
        imageStyle={imageStyle}
      />
    </FieldShell>
  );
}
