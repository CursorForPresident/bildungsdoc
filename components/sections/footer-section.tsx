"use client";

import Link from "next/link";
import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";
import { SharePage } from "@/components/share-page";
import { FacebookIcon, WhatsAppIcon, XIcon } from "@/components/social-icons";
import { cleanPublicHref } from "@/lib/cms/page-blocks";
import { brand } from "@/lib/site-content";

const columns = [
  {
    title: "Angebot",
    key: "angebot",
    links: [
      { label: "Beratung", href: "/beratung" },
      { label: "Katalog", href: "/katalog" },
      { label: "Programme", href: "/programme" },
      { label: "Versicherungen", href: "/auslandsversicherungen" },
    ],
  },
  {
    title: "Lesen",
    key: "lesen",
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

const social = [
  { label: "WhatsApp", href: "https://wa.me/4915771720859", icon: WhatsAppIcon },
  { label: "Facebook", href: "https://www.facebook.com/bildungsdoc", icon: FacebookIcon },
  { label: "X", href: "https://x.com/bildungsdoc", icon: XIcon },
] as const;

function FooterLink({ cmsKey, label, href }: { cmsKey: string; label: string; href: string }) {
  const cms = useCmsOptional();
  const shown = cms?.text(cmsKey, label) ?? label;
  const target = cleanPublicHref(cms?.text(`${cmsKey}.href`, href) ?? href) || href;
  const className = "inline-flex min-h-9 items-center text-sm text-foreground/80";
  if (cms?.editMode) {
    return <EditableText cmsKey={cmsKey} value={label} label={label} as="span" className={className} />;
  }
  if (target.startsWith("/")) {
    return (
      <Link href={target} className={className}>
        {shown}
      </Link>
    );
  }
  return (
    <a href={target} className={className} rel="noopener noreferrer">
      {shown}
    </a>
  );
}

export function FooterSection() {
  const cms = useCmsOptional();
  const phone = cms?.text("footer.phone", brand.phoneDisplay) ?? brand.phoneDisplay;
  const email = cms?.text("footer.email", brand.email) ?? brand.email;
  const brandName = cms?.text("brand.name", brand.name) ?? brand.name;

  return (
    <footer className="border-t border-border text-foreground">
      <div className="section-wrap grid grid-cols-2 gap-6 py-6 lg:grid-cols-4 lg:gap-10">
        <div className="col-span-2 lg:col-span-1">
          <Link href="/" className="inline-flex min-h-9 items-center font-medium">
            {brandName}
          </Link>
          <EditableText cmsKey="footer.note" value="Büro Dresden oder online." label="Fußzeile Hinweis" as="p" className="mt-1 text-sm leading-relaxed text-foreground/75" />
          {cms?.editMode ? (
            <EditableText cmsKey="footer.phone" value={brand.phoneDisplay} label="Fußzeile Telefon" as="p" className="mt-2 text-sm" />
          ) : (
            <a href={brand.phoneHref} className="mt-2 inline-flex min-h-9 items-center text-sm">
              {phone}
            </a>
          )}
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title} className="flex flex-col">
            <EditableText cmsKey={`footer.${column.key}.title`} value={column.title} label={`Fußzeile ${column.title}`} as="p" className="text-xs tracking-[0.12em] text-muted-foreground" />
            {column.links.map((item, index) => (
              <FooterLink key={item.href} cmsKey={`footer.${column.key}.${index}`} label={item.label} href={item.href} />
            ))}
          </nav>
        ))}
        <nav aria-label="Kontakt" className="flex flex-col">
          <p className="text-xs tracking-[0.12em] text-muted-foreground">Kontakt</p>
          <FooterLink cmsKey="footer.maps" label="Google Maps" href={brand.address.maps} />
          {cms?.editMode ? (
            <EditableText cmsKey="footer.email" value={brand.email} label="Fußzeile E-Mail" as="p" className="text-sm" />
          ) : (
            <a href={`mailto:${email}`} className="inline-flex min-h-9 items-center text-sm text-foreground/80">
              {email}
            </a>
          )}
        </nav>
      </div>
      <div className="section-wrap border-t border-border py-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SharePage />
          <nav aria-label="Soziale Netzwerke" className="flex items-center gap-2">
            {social.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className="inline-flex size-11 items-center justify-center rounded-full border border-border text-foreground"
                  rel="noopener noreferrer"
                  target="_blank"
                  aria-label={item.label}
                >
                  <Icon className="h-5 w-5" />
                </a>
              );
            })}
          </nav>
        </div>
        <nav aria-label="Rechtliches" className="mt-3 flex flex-col items-start gap-1">
          <FooterLink cmsKey="footer.impressum" label="Impressum" href="/impressum" />
          <FooterLink cmsKey="footer.datenschutz" label="Datenschutz" href="/datenschutz" />
          <EditableText cmsKey="footer.copyright" value="Copyright © 2007-2027 bildungsdoc®" label="Copyright" as="span" className="inline-flex min-h-9 items-center text-sm text-foreground/80" />
        </nav>
      </div>
    </footer>
  );
}
