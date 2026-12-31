"use client";

import Link from "next/link";
import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";
import { openCookieSettings } from "@/components/cookie-banner";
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
  { key: "whatsapp", label: "WhatsApp", href: "https://wa.me/4915771720859", icon: WhatsAppIcon },
  { key: "facebook", label: "Facebook", href: "https://www.facebook.com/bildungsdoc", icon: FacebookIcon },
  { key: "x", label: "X", href: "https://x.com/bildungsdoc", icon: XIcon },
] as const;

function FooterLink({ cmsKey, label, href }: { cmsKey: string; label: string; href: string }) {
  const cms = useCmsOptional();
  const shown = cms?.text(cmsKey, label) ?? label;
  const target = cleanPublicHref(cms?.text(`${cmsKey}.href`, href) ?? href) || href;
  const className = `inline-flex min-h-11 min-w-11 items-center text-[13px] text-foreground/80 md:min-h-9 md:text-sm ${cms?.editMode ? "pr-16" : ""}`;
  if (cms?.editMode) {
    return (
      <span className="inline-flex max-w-full flex-col gap-1">
        <EditableText cmsKey={cmsKey} value={label} label={label} as="span" className={className} />
        <EditableText cmsKey={`${cmsKey}.href`} value={href} label={`${label} Ziel`} as="span" className="truncate text-[11px] text-muted-foreground" />
      </span>
    );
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
  const phone = cms?.text("footer.phone", "+49 (0) 351 – 25 43 405") ?? "+49 (0) 351 – 25 43 405";
  const email = cms?.text("footer.email", brand.email) ?? brand.email;
  const legalName = cms?.text("footer.legalName", brand.legalName) ?? brand.legalName;
  const mapsHref = cleanPublicHref(cms?.text("footer.maps.href", brand.address.maps) ?? brand.address.maps) || brand.address.maps;
  const phoneHref = cleanPublicHref(cms?.text("footer.phoneHref", brand.phoneHref) ?? brand.phoneHref) || brand.phoneHref;

  return (
    <footer className="border-t border-border text-foreground">
      <div className="section-wrap grid grid-cols-2 gap-x-4 gap-y-3 py-4 text-center md:gap-6 md:py-6 lg:grid-cols-4 lg:gap-10">
        <div className="col-span-2 flex flex-col items-center lg:col-span-1">
          {cms?.editMode ? (
            <EditableText cmsKey="footer.legalName" value={brand.legalName} label="Fußzeile Name" as="p" className="pr-16 font-medium" />
          ) : (
            <a href={mapsHref} className="inline-flex min-h-11 items-center font-medium md:min-h-9" rel="noopener noreferrer" target="_blank">
              {legalName}
            </a>
          )}
          <FooterLink cmsKey="footer.maps" label="Google Maps" href={brand.address.maps} />
          <EditableText
            cmsKey="footer.street"
            value="ABAKUS BC, Blasewitzer Straße 41"
            label="Fußzeile Straße"
            as="p"
            className={`text-[13px] leading-snug text-foreground/80 md:text-sm ${cms?.editMode ? "pr-16" : ""}`}
          />
          <EditableText
            cmsKey="footer.city"
            value="01307 Dresden"
            label="Fußzeile Ort"
            as="p"
            className={`text-[13px] leading-snug text-foreground/80 md:text-sm ${cms?.editMode ? "pr-16" : ""}`}
          />
          {cms?.editMode ? (
            <span className="grid gap-1">
              <EditableText cmsKey="footer.phone" value="+49 (0) 351 – 25 43 405" label="Fußzeile Telefon" as="p" className="pr-16 text-[13px] md:text-sm" />
              <EditableText cmsKey="footer.phoneHref" value={brand.phoneHref} label="Fußzeile Telefon Ziel" as="span" className="truncate text-[11px] text-muted-foreground" />
            </span>
          ) : (
            <a href={phoneHref} className="inline-flex min-h-11 items-center text-[13px] md:min-h-9 md:text-sm">
              <EditableText cmsKey="footer.phonePrefix" value="Fon:" label="Fußzeile Telefon-Präfix" as="span" /> {phone}
            </a>
          )}
          {cms?.editMode ? (
            <EditableText cmsKey="footer.email" value={brand.email} label="Fußzeile E-Mail" as="p" className="pr-16 text-[13px] md:text-sm" />
          ) : (
            <a href={`mailto:${email}`} className="inline-flex min-h-11 items-center text-[13px] text-foreground/80 md:min-h-9 md:text-sm">
              <EditableText cmsKey="footer.emailPrefix" value="E-Mail:" label="Fußzeile E-Mail-Präfix" as="span" /> {email}
            </a>
          )}
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title} className="col-span-2 flex flex-col items-center md:col-span-1">
            <EditableText cmsKey={`footer.${column.key}.title`} value={column.title} label={`Fußzeile ${column.title}`} as="p" className={`text-[11px] tracking-[0.12em] text-muted-foreground md:text-xs ${cms?.editMode ? "pr-16" : ""}`} />
            <div className="flex flex-wrap justify-center gap-x-3 md:flex-col md:items-center md:gap-x-0">
              {column.links.map((item, index) => (
                <FooterLink key={item.href} cmsKey={`footer.${column.key}.${index}`} label={item.label} href={item.href} />
              ))}
            </div>
          </nav>
        ))}
        <nav aria-label="Kontakt" className="col-span-2 flex flex-row flex-wrap items-center justify-center gap-x-3 md:col-span-1 md:flex-col md:items-center md:gap-0">
          <EditableText cmsKey="footer.kontakt.title" value="Kontakt" label="Fußzeile Kontakt" as="p" className={`text-xs tracking-[0.12em] text-muted-foreground ${cms?.editMode ? "pr-16" : ""}`} />
          {cms?.editMode ? (
            <EditableText cmsKey="footer.email" value={brand.email} label="Fußzeile E-Mail" as="p" className="pr-16 text-[13px] md:text-sm" />
          ) : (
            <a href={`mailto:${email}`} className="inline-flex min-h-11 items-center text-[13px] text-foreground/80 md:min-h-9 md:text-sm">
              {email}
            </a>
          )}
        </nav>
      </div>
      <div className="section-wrap border-t border-border py-2 md:py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SharePage />
          <nav aria-label="Soziale Netzwerke" className={`flex gap-1.5 md:gap-2 ${cms?.editMode ? "w-full flex-col items-stretch" : "items-center"}`}>
            {social.map((item) => {
              const Icon = item.icon;
              const href = cleanPublicHref(cms?.text(`footer.social.${item.key}.href`, item.href) ?? item.href) || item.href;
              const socialLabel = cms?.text(`footer.social.${item.key}`, item.label) ?? item.label;
              if (cms?.editMode) {
                return (
                  <span key={item.key} className="flex min-h-11 w-full min-w-0 items-center gap-1 rounded-2xl border border-border px-2 pr-20">
                    <Icon className="h-4 w-4 shrink-0 md:h-5 md:w-5" />
                    <span className="grid min-w-0 flex-1 gap-1">
                      <EditableText cmsKey={`footer.social.${item.key}`} value={item.label} label={`${item.label} Name`} as="span" className="text-[12px]" />
                      <EditableText cmsKey={`footer.social.${item.key}.href`} value={item.href} label={`${item.label} Adresse`} as="span" className="min-w-0 truncate pr-16 text-[11px]" />
                    </span>
                  </span>
                );
              }
              return (
                <a
                  key={item.key}
                  href={href}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-border px-3 text-foreground md:size-11 md:px-0"
                  rel="noopener noreferrer"
                  target="_blank"
                  aria-label={socialLabel}
                >
                  <Icon className="h-4 w-4 md:h-5 md:w-5" />
                  <span className="text-[13px] md:hidden">{socialLabel}</span>
                </a>
              );
            })}
          </nav>
        </div>
        <nav aria-label="Rechtliches" className="mt-1 flex flex-wrap items-center justify-center gap-x-3 md:mt-3 md:justify-center md:gap-4">
          <FooterLink cmsKey="footer.impressum" label="Impressum" href="/impressum" />
          <FooterLink cmsKey="footer.datenschutz" label="Datenschutz" href="/datenschutz" />
          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center text-[13px] text-foreground/80 md:text-sm"
            aria-label="Cookie-Einstellungen öffnen"
            onClick={() => openCookieSettings()}
          >
            Cookie-Einstellungen
          </button>
          <EditableText cmsKey="footer.copyright" value="Copyright © 2007-2027 bildungsdoc®" label="Copyright" as="span" className={`inline-flex min-h-11 items-center text-[13px] text-foreground/80 md:min-h-9 md:text-sm ${cms?.editMode ? "pr-16" : ""}`} />
        </nav>
      </div>
    </footer>
  );
}
