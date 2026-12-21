import Link from "next/link";
import { EditableText } from "@/components/cms/editable-text";
import { SharePage } from "@/components/share-page";
import { brand } from "@/lib/site-content";

const columns = [
  {
    title: "Angebot",
    links: [
      { label: "Beratung", href: "/beratung" },
      { label: "Katalog", href: "/katalog" },
      { label: "Programme", href: "/programme" },
      { label: "Versicherungen", href: "/auslandsversicherungen" },
    ],
  },
  {
    title: "Lesen",
    links: [
      { label: "Ablauf", href: "/ablauf" },
      { label: "Blog", href: "/blog" },
      { label: "FAQ", href: "/faq" },
      { label: "Podcast", href: "/podcast" },
      { label: "Über uns", href: "/ueber-uns" },
      { label: "Veranstaltungen", href: "/veranstaltungen" },
      { label: "Videos", href: "/videos" },
    ],
  },
] as const;

const legal = [
  { label: "Datenschutz", href: "/datenschutz" },
  { label: "Impressum", href: "/impressum" },
] as const;

const social = [
  { label: "Facebook", href: "https://www.facebook.com/bildungsdoc" },
  { label: "Instagram", href: "https://www.instagram.com/bildungsdoc" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/horst-rindfleisch-83111121b/" },
  { label: "TikTok", href: "https://www.tiktok.com/@bildungsdoc_dresden" },
  { label: "YouTube", href: "https://www.youtube.com/@bildungsdoc" },
] as const;

function FooterLink({ label, href }: { label: string; href: string }) {
  const className = "inline-flex min-h-9 items-center text-sm text-foreground/80";
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={className}>
        {label}
      </Link>
    );
  }
  return (
    <a href={href} className={className} rel="noopener noreferrer">
      {label}
    </a>
  );
}

export function FooterSection() {
  return (
    <footer className="border-t border-border text-foreground">
      <div className="section-wrap grid grid-cols-2 gap-6 py-6 lg:grid-cols-4 lg:gap-10">
        <div className="col-span-2 lg:col-span-1">
          <Link href="/" className="inline-flex min-h-9 items-center font-medium">
            {brand.name}
          </Link>
          <EditableText cmsKey="footer.note" value="Büro Dresden oder online." label="Fußzeile Hinweis" as="p" className="mt-1 text-sm leading-relaxed text-foreground/75" />
          <a href={brand.phoneHref} className="mt-2 inline-flex min-h-9 items-center text-sm">
            {brand.phoneDisplay}
          </a>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title} className="flex flex-col">
            <p className="text-xs tracking-[0.12em] text-muted-foreground">{column.title}</p>
            {column.links.map((item) => (
              <FooterLink key={item.href} label={item.label} href={item.href} />
            ))}
          </nav>
        ))}
        <nav aria-label="Kontakt" className="flex flex-col">
          <p className="text-xs tracking-[0.12em] text-muted-foreground">Kontakt</p>
          <FooterLink label="Google Maps" href={brand.address.maps} />
          <a href={`mailto:${brand.email}`} className="inline-flex min-h-9 items-center text-sm text-foreground/80">
            {brand.email}
          </a>
        </nav>
      </div>
      <div className="section-wrap flex flex-col gap-3 border-t border-border py-4 sm:flex-row sm:items-center sm:justify-between">
        <nav aria-label="Rechtliches" className="flex flex-wrap items-center gap-x-4">
          <SharePage />
          {legal.map((item) => (
            <FooterLink key={item.href} label={item.label} href={item.href} />
          ))}
          <span className="inline-flex min-h-9 items-center text-sm text-foreground/80">Copyright © 2007-2027 bildungsdoc®</span>
        </nav>
        <nav aria-label="Soziale Netzwerke" className="flex flex-wrap gap-x-4">
          {social.map((item) => (
            <FooterLink key={item.href} label={item.label} href={item.href} />
          ))}
        </nav>
      </div>
    </footer>
  );
}
