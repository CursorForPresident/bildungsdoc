const channels = [
  { label: "Facebook", href: "https://www.facebook.com/bildungsdoc" },
  { label: "Instagram", href: "https://www.instagram.com/bildungsdoc" },
  { label: "YouTube", href: "https://www.youtube.com/@bildungsdoc" },
  { label: "TikTok", href: "https://www.tiktok.com/@bildungsdoc_dresden" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/horst-rindfleisch-83111121b/" },
] as const;

export function BlogShare() {
  return (
    <div className="mt-12 border-t border-border pt-8">
      <p className="text-xs tracking-[0.14em] text-muted-foreground">BILDUNGSDOC</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {channels.map((channel) => (
          <a
            key={channel.label}
            href={channel.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm"
          >
            {channel.label}
          </a>
        ))}
      </div>
    </div>
  );
}
