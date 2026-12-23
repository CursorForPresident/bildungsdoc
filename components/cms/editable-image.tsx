"use client";

import dynamic from "next/dynamic";
import { useCmsOptional } from "@/components/cms/content-provider";
import { useResolvedCmsStyle } from "@/components/cms/use-resolved-style";
import { SiteImage } from "@/components/site-image";
import { imageStyleToCss } from "@/lib/cms/styles";
import type { Photo } from "@/lib/photos";

const FieldShell = dynamic(() => import("@/components/cms/field-shell").then((mod) => mod.FieldShell), { ssr: false });

type Props = {
  cmsKey: string;
  photo: Photo;
  label?: string;
  priority?: boolean;
  preload?: boolean;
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
  preload,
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
  const imageStyle = imageStyleToCss(useResolvedCmsStyle(cmsKey), photo.position);

  const hidden = Boolean(cms?.isFieldHidden(cmsKey));
  if (hidden && !cms?.editMode) return null;

  if (!cms?.editMode) {
    return <SiteImage photo={next} priority={priority} preload={preload} sizes={sizes} className={className} imageStyle={imageStyle} />;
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
      className={`z-0 h-full w-full overflow-visible rounded-[inherit] ${className?.includes("absolute") ? className : ""} ${frameClassName ?? ""} ${hidden ? "opacity-40" : ""}`}
    >
      <SiteImage
        photo={next}
        priority={priority}
        preload={preload}
        sizes={sizes}
        className={className?.includes("absolute") ? "absolute inset-0" : className}
        imageStyle={imageStyle}
      />
    </FieldShell>
  );
}
