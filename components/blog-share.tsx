"use client";

import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";
import { FacebookIcon, WhatsAppIcon, XIcon } from "@/components/social-icons";
import { cleanPublicHref } from "@/lib/cms/page-blocks";

const channels = [
  { key: "whatsapp", label: "WhatsApp", href: "https://wa.me/4915771720859", icon: WhatsAppIcon },
  { key: "facebook", label: "Facebook", href: "https://www.facebook.com/bildungsdoc", icon: FacebookIcon },
  { key: "x", label: "X", href: "https://x.com/bildungsdoc", icon: XIcon },
] as const;

export function BlogShare() {
  const cms = useCmsOptional();
  return (
    <div className="mt-12 border-t border-border pt-8">
      <EditableText cmsKey="blog.shareBrand" value="BILDUNGSDOC" label="Blog Teilen Marke" as="p" className="text-xs tracking-[0.14em] text-muted-foreground" />
      <div className="mt-4 flex flex-wrap gap-2">
        {channels.map((channel) => {
          const Icon = channel.icon;
          const href = cleanPublicHref(cms?.text(`footer.social.${channel.key}.href`, channel.href) ?? channel.href) || channel.href;
          const shareLabel = cms?.text(`blog.share.${channel.key}`, channel.label) ?? channel.label;
          if (cms?.editMode) {
            return (
              <span key={channel.key} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-3">
                <Icon className="h-5 w-5" />
                <EditableText cmsKey={`blog.share.${channel.key}`} value={channel.label} label={`${channel.label} Name`} as="span" className="text-sm" />
                <EditableText cmsKey={`footer.social.${channel.key}.href`} value={channel.href} label={`${channel.label} Adresse`} as="span" className="text-[11px]" />
              </span>
            );
          }
          return (
            <a
              key={channel.key}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={shareLabel}
              className="inline-flex size-11 items-center justify-center rounded-full border border-border"
            >
              <Icon className="h-5 w-5" />
            </a>
          );
        })}
      </div>
    </div>
  );
}
