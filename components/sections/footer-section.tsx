import Link from "next/link";
import { brand } from "@/lib/site-content";

const links = [
  { label: "Programme", href: "/programme" },
  { label: "Ablauf", href: "/ablauf" },
  { label: "Über uns", href: "/ueber-uns" },
  { label: "FAQ", href: "/faq" },
  { label: "Videos", href: "/videos" },
  { label: "Beratung", href: "/beratung" },
  { label: "Katalog", href: brand.catalogUrl },
  { label: "Film auf YouTube", href: brand.filmUrl },
  { label: "Google Maps", href: brand.address.maps },
  { label: "Impressum", href: "/impressum" },
  { label: "Datenschutz", href: "/datenschutz" },
] as const;

export function FooterSection() {
  return (
    <footer className="border-t border-[#E5E5E5] text-[#111111]">
      <div className="section-wrap flex flex-wrap items-center gap-x-5 gap-y-1 py-6">
        <Link href="/" className="inline-flex min-h-11 items-center font-medium">
          {brand.name}
        </Link>
        <nav aria-label="Fußzeile" className="flex flex-wrap gap-x-4">
          {links.map((item) =>
            item.href.startsWith("/") ? (
              <Link key={item.label} href={item.href} className="inline-flex min-h-11 items-center text-sm">
                {item.label}
              </Link>
            ) : (
              <a key={item.label} href={item.href} className="inline-flex min-h-11 items-center text-sm" rel="noopener noreferrer">
                {item.label}
              </a>
            ),
          )}
        </nav>
      </div>
    </footer>
  );
}
