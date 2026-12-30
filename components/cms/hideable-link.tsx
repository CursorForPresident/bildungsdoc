"use client";

import Link from "next/link";
import { Trash2 } from "lucide-react";
import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";
import { cleanPublicHref } from "@/lib/cms/page-blocks";

export function HideableLink({
  cmsKey,
  href,
  label,
  className,
  children,
}: {
  cmsKey: string;
  href: string;
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  const cms = useCmsOptional();
  const hidden = Boolean(cms?.isFieldHidden(cmsKey));
  const shown = cms?.text(cmsKey, label) ?? label;
  const target = cleanPublicHref(cms?.text(`${cmsKey}.href`, href) ?? href) || href;
  if (hidden && !cms?.editMode) return null;

  return (
    <div className={`group/link relative inline-flex items-center ${hidden ? "opacity-40" : ""}`} data-cms-key={cmsKey}>
      {cms?.editMode ? (
        <span className="inline-flex max-w-full flex-col gap-1">
          <EditableText cmsKey={cmsKey} value={label} label={label} as="span" className={className} />
          <EditableText cmsKey={`${cmsKey}.href`} value={href} label={`${label} Ziel`} as="span" className="text-[11px] text-muted-foreground" />
        </span>
      ) : (
        <Link href={target} className={className}>
          {shown || children}
        </Link>
      )}
      {cms?.editMode ? (
        <button
          type="button"
          aria-label={hidden ? `${label} wiederherstellen` : `${label} löschen`}
          data-cms-pencil
          className="ml-1 inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-white opacity-0 shadow-md transition-opacity group-hover/link:opacity-100 group-focus-within/link:opacity-100"
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            if (hidden) {
              cms.restoreField(cmsKey);
              return;
            }
            if (!window.confirm("Dieses Feld löschen? Du kannst es über Rückgängig oder den Papierkorb wiederherstellen.")) return;
            cms.hideField(cmsKey, label);
          }}
        >
          <Trash2 className="h-3.5 w-3.5" strokeWidth={2} />
        </button>
      ) : null}
    </div>
  );
}
