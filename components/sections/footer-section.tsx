import Link from "next/link";
import { brand, navigation, programs } from "@/lib/site-content";

export function FooterSection() {
  return (
    <footer className="border-t border-border pb-[env(safe-area-inset-bottom)]">
      <div className="section-wrap grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4 lg:py-20">
        <div>
          <Link href="/" className="inline-flex min-h-11 items-center gap-2">
            <img src={brand.logo.src} alt="" width={32} height={32} className="h-8 w-8" />
            <span className="font-medium">{brand.name}</span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
            Persönliche Auslandsberatung in Dresden oder online. Seit {brand.counselingSince}, gegründet {brand.founded}.
          </p>
          <p className="mt-4 text-sm leading-relaxed">
            {brand.address.lines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </p>
          <a href={brand.phoneHref} className="mt-3 nav-link inline-flex min-h-11 min-w-11 items-center text-sm">
            {brand.phoneDisplay}
          </a>
          <a href={`mailto:${brand.email}`} className="nav-link inline-flex min-h-11 min-w-11 items-center text-sm">
            {brand.email}
          </a>
        </div>
        <div>
          <h2 className="text-sm font-medium">Seiten</h2>
          <ul className="mt-3 space-y-1">
            {navigation.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="nav-link inline-flex min-h-11 min-w-11 items-center text-sm text-muted-foreground">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/beratung" className="nav-link inline-flex min-h-11 min-w-11 items-center text-sm text-muted-foreground">
                Beratung
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-medium">Programme</h2>
          <ul className="mt-3 space-y-1">
            <li>
              <Link href="/programme/usa-classic" className="nav-link inline-flex min-h-11 min-w-11 items-center text-sm text-muted-foreground">
                USA Classic
              </Link>
            </li>
            {programs
              .filter((program) => program.slug !== "usa-classic")
              .slice(0, 6)
              .map((program) => (
              <li key={program.slug}>
                <Link href={`/programme/${program.slug}`} className="nav-link inline-flex min-h-11 min-w-11 items-center text-sm text-muted-foreground">
                  {program.nav}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-medium">Weiter</h2>
          <ul className="mt-3 space-y-1">
            <li>
              <a href={brand.catalogUrl} className="nav-link inline-flex min-h-11 min-w-11 items-center text-sm text-muted-foreground">
                Katalog
              </a>
            </li>
            <li>
              <a href={brand.filmUrl} className="nav-link inline-flex min-h-11 min-w-11 items-center text-sm text-muted-foreground">
                Film auf YouTube
              </a>
            </li>
            <li>
              <a href={brand.address.maps} className="nav-link inline-flex min-h-11 min-w-11 items-center text-sm text-muted-foreground">
                Google Maps
              </a>
            </li>
            <li>
              <Link href="/impressum" className="nav-link inline-flex min-h-11 min-w-11 items-center text-sm text-muted-foreground">
                Impressum
              </Link>
            </li>
            <li>
              <Link href="/datenschutz" className="nav-link inline-flex min-h-11 min-w-11 items-center text-sm text-muted-foreground">
                Datenschutz
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="section-wrap border-t border-border py-6 text-xs text-muted-foreground">
        {brand.legalName}. Inh. {brand.owner}. Beratungszeiten Mo–Fr 10:00–20:00, Sa 09:30–16:00.
      </div>
    </footer>
  );
}
