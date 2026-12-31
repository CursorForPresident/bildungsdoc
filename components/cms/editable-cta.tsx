"use client";

import Link from "next/link";
import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";
import { cleanPublicHref } from "@/lib/cms/page-blocks";

export function EditableCta({
  cmsKey,
  href,
  label,
  className,
  external = false,
  lockLabel = false,
}: {
  cmsKey: string;
  href: string;
  label: string;
  className?: string;
  external?: boolean;
  lockLabel?: boolean;
}) {
  const cms = useCmsOptional();
  const shown = lockLabel ? label : (cms?.text(cmsKey, label) ?? label);
  const target = cleanPublicHref(cms?.text(`${cmsKey}.href`, href) ?? href) || href;
  const editing = Boolean(cms?.editMode);
  const hidden = Boolean(cms?.isFieldHidden(cmsKey));
  if (hidden && !editing) return null;

  if (editing) {
    return (
      <span className={`inline-flex max-w-full flex-col items-stretch gap-1 ${hidden ? "opacity-40" : ""} ${className ?? ""}`}>
        <EditableText cmsKey={cmsKey} value={label} label={label} as="span" />
        <EditableText cmsKey={`${cmsKey}.href`} value={href} label={`${label} Ziel`} as="span" className="text-[11px] font-normal normal-case tracking-normal text-muted-foreground" />
      </span>
    );
  }

  if (external || target.startsWith("http") || target.startsWith("mailto:") || target.startsWith("tel:")) {
    return (
      <a href={target} className={className} rel={target.startsWith("http") ? "noopener noreferrer" : undefined} target={target.startsWith("http") ? "_blank" : undefined}>
        {shown}
      </a>
    );
  }

  return (
    <Link href={target} className={className}>
      {shown}
    </Link>
  );
}
