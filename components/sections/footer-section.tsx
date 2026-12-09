import Link from "next/link";
import { bookingLabel, brand, navigation, programMenu } from "@/lib/site-content";

const extra = [
  { label: "Beratung", href: "/beratung" },
  { label: "Katalog", href: brand.catalogUrl },
  { label: "Film auf YouTube", href: brand.filmUrl },
  { label: "Google Maps", href: brand.address.maps },
  { label: "Impressum", href: "/impressum" },
  { label: "Datenschutz", href: "/datenschutz" },
] as const;

function FooterLink({ label, href }: { label: string; href: string }) {
  const className = "inline-flex min-h-11 items-center whitespace-normal text-sm";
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
    <footer className="border-t border-[#E5E5E5] text-[#111111]">
      <div className="section-wrap grid gap-6 py-8 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="inline-flex min-h-11 items-center font-medium">
            {brand.name}
          </Link>
          <p className="text-sm leading-relaxed">Büro Dresden oder online.</p>
        </div>
        <nav aria-label="Programme in der Fußzeile" className="flex flex-col">
          <p className="flex min-h-11 items-center text-sm font-medium">Programme</p>
          {programMenu.map((item) => (
            <FooterLink key={item.href} label={item.label} href={item.href} />
          ))}
        </nav>
        <nav aria-label="Seiten in der Fußzeile" className="flex flex-col">
          {navigation.map((item) => (
            <FooterLink key={item.href} label={item.label} href={item.href} />
          ))}
          <FooterLink label={bookingLabel} href="/beratung" />
        </nav>
        <nav aria-label="Weiteres in der Fußzeile" className="flex flex-col">
          {extra.map((item) => (
            <FooterLink key={item.label} label={item.label} href={item.href} />
          ))}
        </nav>
      </div>
    </footer>
  );
}
