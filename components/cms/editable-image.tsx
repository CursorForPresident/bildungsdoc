"use client";

import dynamic from "next/dynamic";
import { useCmsOptional } from "@/components/cms/content-provider";
import { useResolvedCmsStyle } from "@/components/cms/use-resolved-style";
import { SiteImage } from "@/components/site-image";
import { imageFrameToCss, imageStyleToCss } from "@/lib/cms/styles";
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
  fit?: "cover" | "contain";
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
  fit,
}: Props) {
  const cms = useCmsOptional();
  const src = cms?.image(cmsKey, photo.src) ?? photo.src;
  const alt = cms?.text(`${cmsKey}.alt`, photo.alt) ?? photo.alt;
  const next = { ...photo, src, alt: alt || photo.alt };
  const title = label || photo.alt || cmsKey;
  const resolvedStyle = useResolvedCmsStyle(cmsKey);
  const imageStyle = { ...imageStyleToCss(resolvedStyle, photo.position), ...(fit ? { objectFit: fit } : {}) };
  const frameStyle = imageFrameToCss(resolvedStyle);
  const sized = Boolean(frameStyle.width || frameStyle.height);
  const fillClass = className?.includes("absolute") ? (sized ? "absolute left-0 top-0 max-w-full" : className) : className;

  const hidden = Boolean(cms?.isFieldHidden(cmsKey));
  if (hidden && !cms?.editMode) return null;

  if (!cms?.editMode) {
    const image = <SiteImage photo={next} priority={priority} preload={preload} sizes={sizes} className={fillClass} imageStyle={imageStyle} />;
    if (!sized) return image;
    return (
      <div className={fillClass?.includes("absolute") ? fillClass : "relative max-w-full"} style={frameStyle}>
        {image}
      </div>
    );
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
      className={`z-0 overflow-visible rounded-[inherit] ${sized ? "" : "h-full w-full"} ${fillClass?.includes("absolute") ? fillClass : ""} ${frameClassName ?? ""} ${hidden ? "opacity-40" : ""}`}
    >
      <SiteImage
        photo={next}
        priority={priority}
        preload={preload}
        sizes={sizes}
        className={fillClass?.includes("absolute") ? "absolute inset-0" : fillClass}
        imageStyle={imageStyle}
      />
    </FieldShell>
  );
}
