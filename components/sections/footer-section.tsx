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
  const className = "inline-flex min-h-11 min-w-11 items-center text-[13px] text-foreground/80 md:min-h-9 md:text-sm";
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
      <div className="section-wrap grid grid-cols-2 gap-x-4 gap-y-3 py-4 md:gap-6 md:py-6 lg:grid-cols-4 lg:gap-10">
        <div className="col-span-2 flex flex-wrap items-baseline justify-between gap-x-3 lg:col-span-1 lg:block">
          <Link href="/" className="inline-flex min-h-11 items-center font-medium md:min-h-9">
            {brandName}
          </Link>
          <EditableText
            cmsKey="footer.note"
            value="Büro Dresden oder online."
            label="Fußzeile Hinweis"
            as="p"
            className={`text-[13px] leading-snug text-foreground/75 md:mt-1 md:text-sm md:leading-relaxed ${cms?.editMode ? "" : "hidden md:block"}`}
          />
          {cms?.editMode ? (
            <EditableText cmsKey="footer.phone" value={brand.phoneDisplay} label="Fußzeile Telefon" as="p" className="text-[13px] md:mt-2 md:text-sm" />
          ) : (
            <a href={brand.phoneHref} className="inline-flex min-h-11 items-center text-[13px] md:mt-2 md:min-h-9 md:text-sm">
              {phone}
            </a>
          )}
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title} className="col-span-2 flex flex-col md:col-span-1">
            <EditableText cmsKey={`footer.${column.key}.title`} value={column.title} label={`Fußzeile ${column.title}`} as="p" className="text-[11px] tracking-[0.12em] text-muted-foreground md:text-xs" />
            <div className="flex flex-wrap gap-x-3 md:flex-col md:gap-x-0">
              {column.links.map((item, index) => (
                <FooterLink key={item.href} cmsKey={`footer.${column.key}.${index}`} label={item.label} href={item.href} />
              ))}
            </div>
          </nav>
        ))}
        <nav aria-label="Kontakt" className="col-span-2 flex flex-row flex-wrap items-center gap-x-3 md:col-span-1 md:flex-col md:items-stretch md:gap-0">
          <p className="hidden text-xs tracking-[0.12em] text-muted-foreground md:block">Kontakt</p>
          <FooterLink cmsKey="footer.maps" label="Google Maps" href={brand.address.maps} />
          {cms?.editMode ? (
            <EditableText cmsKey="footer.email" value={brand.email} label="Fußzeile E-Mail" as="p" className="text-[13px] md:text-sm" />
          ) : (
            <a href={`mailto:${email}`} className="inline-flex min-h-11 items-center text-[13px] text-foreground/80 md:min-h-9 md:text-sm">
              {email}
            </a>
          )}
        </nav>
      </div>
      <div className="section-wrap border-t border-border py-2 md:py-4">
        <div className="flex items-center justify-between gap-3">
          <SharePage />
          <nav aria-label="Soziale Netzwerke" className="flex items-center gap-1.5 md:gap-2">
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
                  <Icon className="h-4 w-4 md:h-5 md:w-5" />
                </a>
              );
            })}
          </nav>
        </div>
        <nav aria-label="Rechtliches" className="mt-1 flex flex-wrap items-center gap-x-3 md:mt-3 md:flex-col md:items-start md:gap-1">
          <FooterLink cmsKey="footer.impressum" label="Impressum" href="/impressum" />
          <FooterLink cmsKey="footer.datenschutz" label="Datenschutz" href="/datenschutz" />
          <EditableText cmsKey="footer.copyright" value={`Copyright © 2007-${new Date().getFullYear()} bildungsdoc®`} label="Copyright" as="span" className="inline-flex min-h-11 items-center text-[13px] text-foreground/80 md:min-h-9 md:text-sm" />
        </nav>
      </div>
    </footer>
  );
}
