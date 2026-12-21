import { FacebookIcon, WhatsAppIcon, XIcon } from "@/components/social-icons";

const channels = [
  { label: "WhatsApp", href: "https://wa.me/4915771720859", icon: WhatsAppIcon },
  { label: "Facebook", href: "https://www.facebook.com/bildungsdoc", icon: FacebookIcon },
  { label: "X", href: "https://x.com/bildungsdoc", icon: XIcon },
] as const;

export function BlogShare() {
  return (
    <div className="mt-12 border-t border-border pt-8">
      <p className="text-xs tracking-[0.14em] text-muted-foreground">BILDUNGSDOC</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {channels.map((channel) => {
          const Icon = channel.icon;
          return (
            <a
              key={channel.label}
              href={channel.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={channel.label}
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
