"use client";

import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";
import { FacebookIcon, WhatsAppIcon, XIcon } from "@/components/social-icons";

function openShare(kind: "whatsapp" | "facebook" | "x") {
  const href = window.location.href;
  const title = document.title;
  const encodedUrl = encodeURIComponent(href);
  const encodedTitle = encodeURIComponent(title);
  const target =
    kind === "whatsapp"
      ? `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`
      : kind === "facebook"
        ? `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`
        : `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`;
  window.open(target, "_blank", "noopener,noreferrer");
}

export function SharePage() {
  const cms = useCmsOptional();
  const links = [
    { label: "WhatsApp", kind: "whatsapp" as const, icon: WhatsAppIcon },
    { label: "Facebook", kind: "facebook" as const, icon: FacebookIcon },
    { label: "X", kind: "x" as const, icon: XIcon },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2">
      <EditableText cmsKey="share.label" value="Teile diese Seite" label="Teilen Text" as="span" className="inline-flex min-h-11 items-center text-[13px] text-foreground/80 md:min-h-9 md:text-sm" />
      {links.map((item) => {
        const Icon = item.icon;
        const shareLabel = cms?.text(`share.${item.kind}`, `${item.label} teilen`) ?? `${item.label} teilen`;
        return (
          <span key={item.kind} className="inline-flex items-center gap-1">
            {cms?.editMode ? (
              <EditableText cmsKey={`share.${item.kind}`} value={`${item.label} teilen`} label={`${item.label} Teilen`} as="span" className="text-[11px] text-muted-foreground" />
            ) : null}
            <button
              type="button"
              className="inline-flex size-11 items-center justify-center rounded-full border border-border text-foreground"
              aria-label={shareLabel}
              onClick={() => openShare(item.kind)}
            >
              <Icon className="h-4 w-4 md:h-5 md:w-5" />
            </button>
          </span>
        );
      })}
    </div>
  );
}
