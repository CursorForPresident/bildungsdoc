"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { EditableImage } from "@/components/cms/editable-image";
import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";
import { cleanPublicHref } from "@/lib/cms/page-blocks";
import { sitePageIsLive } from "@/lib/cms/publish";
import { scrollPageToTop } from "@/components/scroll-reset";
import { bookingLabel, brand } from "@/lib/site-content";
import { mainNav } from "@/lib/main-nav";

const linkClass = "inline-flex min-h-11 items-center whitespace-nowrap px-0.5 text-[13px] text-foreground/80 min-[1440px]:px-1 min-[1440px]:text-sm";
const ctaClass = "btn-glass hidden whitespace-nowrap px-2.5 text-[13px] min-[1200px]:inline-flex min-[1440px]:px-4 min-[1440px]:text-sm";

type HeaderNavChild = { label: string; href: string; cmsKey?: string; children?: HeaderNavChild[] };
type HeaderNavItem = { label: string; href: string; cmsKey?: string; children?: HeaderNavChild[] };

function DesktopItem({
  item,
  open,
  onOpen,
  onClose,
  onToggle,
}: {
  item: HeaderNavItem;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  onToggle: () => void;
}) {
  const cms = useCmsOptional();
  const closeTimer = useRef<number | null>(null);
  const menuId = useId();
  const children = item.children ?? [];

  function cancelClose() {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
  }

  function openMenu() {
    cancelClose();
    onOpen();
  }

  function closeSoon() {
    cancelClose();
    closeTimer.current = window.setTimeout(onClose, 180);
  }

  useEffect(() => () => cancelClose(), []);

  if (children.length === 0) {
    if (cms?.editMode && item.cmsKey) {
      return (
        <span className="group inline-flex flex-col">
          <EditableText cmsKey={item.cmsKey} value={item.label} label={`Navigation ${item.label}`} as="span" className={linkClass} />
          {item.cmsKey.startsWith("nav.") ? (
            <EditableText cmsKey={item.cmsKey.replace(/\.label$/, ".href")} value={item.href} label={`Navigation ${item.label} Ziel`} as="span" className="hidden max-w-28 truncate text-[10px] text-muted-foreground group-hover:block group-focus-within:block" />
          ) : null}
        </span>
      );
    }
    return (
      <Link href={item.href} className={linkClass} onClick={scrollPageToTop}>
        {item.label}
      </Link>
    );
  }

  return (
    <div
      className="relative"
      onMouseEnter={openMenu}
      onMouseLeave={closeSoon}
      onFocus={openMenu}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) onClose();
      }}
    >
      <div className="flex items-center">
        {cms?.editMode && item.cmsKey ? (
          <span className="group inline-flex flex-col">
            <EditableText cmsKey={item.cmsKey} value={item.label} label={`Navigation ${item.label}`} as="span" className={linkClass} />
            {item.cmsKey.startsWith("nav.") ? (
              <EditableText cmsKey={item.cmsKey.replace(/\.label$/, ".href")} value={item.href} label={`Navigation ${item.label} Ziel`} as="span" className="hidden max-w-28 truncate text-[10px] text-muted-foreground group-hover:block group-focus-within:block" />
            ) : null}
          </span>
        ) : (
          <Link href={item.href} className={linkClass} onClick={scrollPageToTop}>
            {item.label}
          </Link>
        )}
        <button
          type="button"
          className="hidden size-8 items-center justify-center text-foreground/70 min-[1440px]:inline-flex"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label={`${item.label} Untermenü`}
          onClick={(event) => {
            if (event.detail === 0) onToggle();
            else openMenu();
          }}
        >
          <span aria-hidden className={`block h-1.5 w-1.5 border-b border-r border-current transition ${open ? "-rotate-[135deg]" : "rotate-45"}`} />
        </button>
      </div>
      {open ? (
        <div
          id={menuId}
          role="menu"
          className="absolute left-0 top-full z-[60] max-h-[min(70vh,28rem)] min-w-56 overflow-y-auto rounded-2xl border border-border bg-white py-2 shadow-sm"
        >
          {children.map((child) => (
            <div key={`${child.href}-${child.label}`}>
              {cms?.editMode && child.cmsKey ? (
                <div className="grid gap-1 px-4 py-1">
                  <EditableText
                    cmsKey={child.cmsKey}
                    value={child.label}
                    label={`Navigation ${child.label}`}
                    as="span"
                    className="flex min-h-11 items-center text-sm text-foreground/85"
                  />
                  {child.cmsKey.includes(".child.") ? (
                    <EditableText cmsKey={`${child.cmsKey.replace(/\.label$/, "")}.href`} value={child.href} label={`Navigation ${child.label} Ziel`} as="span" className="truncate text-[10px] text-muted-foreground" />
                  ) : null}
                </div>
              ) : (
                <Link
                  href={child.href}
                  role="menuitem"
                  className="flex min-h-11 items-center px-4 text-sm text-foreground/85 hover:bg-secondary"
                  onClick={() => {
                    onClose();
                    scrollPageToTop();
                  }}
                >
                  {child.label}
                </Link>
              )}
              {(child.children ?? []).map((grand) =>
                cms?.editMode && grand.cmsKey ? (
                  <div key={`${grand.href}-${grand.label}`} className="grid gap-1 px-7 py-1">
                    <EditableText cmsKey={grand.cmsKey} value={grand.label} label={`Navigation ${grand.label}`} as="span" className="flex min-h-11 items-center text-sm text-foreground/70" />
                    <EditableText cmsKey={grand.cmsKey.replace(/\.label$/, ".href")} value={grand.href} label={`Navigation ${grand.label} Ziel`} as="span" className="truncate text-xs text-muted-foreground" />
                  </div>
                ) : (
                  <Link
                    key={`${grand.href}-${grand.label}`}
                    href={grand.href}
                    role="menuitem"
                    className="flex min-h-11 items-center px-7 text-sm text-foreground/70 hover:bg-secondary"
                    onClick={() => {
                      onClose();
                      scrollPageToTop();
                    }}
                  >
                    {grand.label}
                  </Link>
                ),
              )}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function MobileItem({
  item,
  expanded,
  onToggle,
  onNavigate,
}: {
  item: HeaderNavItem;
  expanded: boolean;
  onToggle: () => void;
  onNavigate: () => void;
}) {
  const cms = useCmsOptional();
  const children = item.children ?? [];
  return (
    <div className="border-b border-border/70">
      <div className="flex items-center">
        {cms?.editMode && item.cmsKey ? (
          <div className="grid min-w-0 flex-1 gap-1 px-2 py-1">
            <EditableText cmsKey={item.cmsKey} value={item.label} label={`Navigation ${item.label}`} as="span" className="flex min-h-11 items-center text-lg" />
            {item.cmsKey.startsWith("nav.") ? (
              <EditableText cmsKey={item.cmsKey.replace(/\.label$/, ".href")} value={item.href} label={`Navigation ${item.label} Ziel`} as="span" className="truncate text-xs text-muted-foreground" />
            ) : null}
          </div>
        ) : (
          <Link href={item.href} className="flex min-h-11 flex-1 items-center px-2 text-lg" onClick={() => { onNavigate(); scrollPageToTop(); }}>
            {item.label}
          </Link>
        )}
        {children.length > 0 ? (
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center"
            aria-expanded={expanded}
            aria-label={`${item.label} Untermenü`}
            onClick={onToggle}
          >
            <span aria-hidden className={`block h-2 w-2 border-b border-r border-current transition ${expanded ? "-rotate-[135deg]" : "rotate-45"}`} />
          </button>
        ) : null}
      </div>
      {expanded && children.length > 0 ? (
        <div className="pb-2 pl-3">
          {children.map((child) =>
            cms?.editMode && child.cmsKey ? (
              <div key={child.href} className="grid gap-1 px-2 py-1">
                <EditableText cmsKey={child.cmsKey} value={child.label} label={`Navigation ${child.label}`} as="span" className="flex min-h-11 items-center text-base text-foreground/80" />
                {child.cmsKey.includes(".child.") ? (
                  <EditableText cmsKey={`${child.cmsKey.replace(/\.label$/, "")}.href`} value={child.href} label={`Navigation ${child.label} Ziel`} as="span" className="truncate text-xs text-muted-foreground" />
                ) : null}
                {(child.children ?? []).map((grand) =>
                  grand.cmsKey ? (
                    <div key={`${grand.href}-${grand.label}`} className="grid gap-1 px-3 py-1">
                      <EditableText cmsKey={grand.cmsKey} value={grand.label} label={`Navigation ${grand.label}`} as="span" className="flex min-h-11 items-center text-sm text-foreground/70" />
                      <EditableText cmsKey={grand.cmsKey.replace(/\.label$/, ".href")} value={grand.href} label={`Navigation ${grand.label} Ziel`} as="span" className="truncate text-xs text-muted-foreground" />
                    </div>
                  ) : null,
                )}
              </div>
            ) : (
              <div key={`${child.href}-${child.label}`}>
                <Link href={child.href} className="flex min-h-11 items-center px-2 text-base text-foreground/80" onClick={() => { onNavigate(); scrollPageToTop(); }}>
                  {child.label}
                </Link>
                {(child.children ?? []).map((grand) =>
                  cms?.editMode && grand.cmsKey ? (
                    <div key={`${grand.href}-${grand.label}`} className="grid gap-1 px-5 py-1">
                      <EditableText cmsKey={grand.cmsKey} value={grand.label} label={`Navigation ${grand.label}`} as="span" className="flex min-h-11 items-center text-sm text-foreground/70" />
                      <EditableText cmsKey={grand.cmsKey.replace(/\.label$/, ".href")} value={grand.href} label={`Navigation ${grand.label} Ziel`} as="span" className="truncate text-xs text-muted-foreground" />
                    </div>
                  ) : (
                    <Link key={`${grand.href}-${grand.label}`} href={grand.href} className="flex min-h-11 items-center px-5 text-sm text-foreground/70" onClick={() => { onNavigate(); scrollPageToTop(); }}>
                      {grand.label}
                    </Link>
                  ),
                )}
              </div>
            ),
          )}
        </div>
      ) : null}
    </div>
  );
}

export function Header({ overlay = false }: { overlay?: boolean }) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [desktopOpen, setDesktopOpen] = useState<string | null>(null);
  const cms = useCmsOptional();
  const extras = (cms?.sitePages ?? [])
    .filter((page) => sitePageIsLive(page) && page.inNav && !page.noindex)
    .sort((a, b) => (a.navOrder ?? 100) - (b.navOrder ?? 100) || a.title.localeCompare(b.title, "de"));
  const parentHrefs = new Set(mainNav.map((item) => item.href));
  const nav: HeaderNavItem[] = [
    ...mainNav.map((item, index) => ({
      ...item,
      cmsKey: `nav.${index}.label`,
      label: cms?.text(`nav.${index}.label`, item.label) ?? item.label,
      href: cleanPublicHref(cms?.text(`nav.${index}.href`, item.href) ?? item.href) || item.href,
      children: [
        ...(item.children ?? []).map((child, childIndex) => ({
          cmsKey: `nav.${index}.child.${childIndex}.label`,
          label: cms?.text(`nav.${index}.child.${childIndex}.label`, child.label) ?? child.label,
          href: cleanPublicHref(cms?.text(`nav.${index}.child.${childIndex}.href`, child.href) ?? child.href) || child.href,
          children: (child.children ?? []).map((grand, grandIndex) => ({
            cmsKey: `nav.${index}.child.${childIndex}.grand.${grandIndex}.label`,
            label: cms?.text(`nav.${index}.child.${childIndex}.grand.${grandIndex}.label`, grand.label) ?? grand.label,
            href: cleanPublicHref(cms?.text(`nav.${index}.child.${childIndex}.grand.${grandIndex}.href`, grand.href) ?? grand.href) || grand.href,
          })),
        })),
        ...extras
          .filter((page) => page.navParent === item.href)
          .map((page) => ({ cmsKey: `site.${page.slug}.title`, label: page.title, href: `/${page.slug}` })),
      ],
    })),
    ...extras
      .filter((page) => !page.navParent || !parentHrefs.has(page.navParent))
      .map((page) => ({ cmsKey: `site.${page.slug}.title`, label: page.title, href: `/${page.slug}` })),
  ];
  const brandName = cms?.text("brand.name", brand.name) ?? brand.name;
  const booking = (cms?.text("nav.cta", bookingLabel) ?? bookingLabel).replace(/\s*->\s*$/, "").trim() || "Beratungstermin buchen";
  const bookingHref = cleanPublicHref(cms?.text("nav.cta.href", "/kontakt") ?? "/kontakt") || "/kontakt";
  const logoSrc = cms?.image("brand.logo", brand.logo.src) ?? brand.logo.src;
  const [logoWide, setLogoWide] = useState(logoSrc !== brand.logo.src);
  const logoBoxClass = logoWide
    ? "h-12 w-[14.5rem] min-[1200px]:h-10 min-[1200px]:w-[12.25rem]"
    : "h-12 w-12 rounded-full min-[1200px]:h-10 min-[1200px]:w-10";
  const logoImageClass = logoWide
    ? "h-12 w-[14.5rem] object-contain min-[1200px]:h-10 min-[1200px]:w-[12.25rem]"
    : "h-12 w-12 rounded-full object-contain min-[1200px]:h-10 min-[1200px]:w-10";
  const logoSizes = logoWide ? "232px" : "48px";

  useEffect(() => {
    if (!open && !desktopOpen) return;
    const previous = document.body.style.overflow;
    if (open) document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      setDesktopOpen(null);
    };
    window.addEventListener("keydown", onKey);
    document.documentElement.dataset.mobileNav = open ? "open" : "closed";
    return () => {
      document.body.style.overflow = previous;
      document.documentElement.dataset.mobileNav = "closed";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, desktopOpen]);

  useEffect(() => {
    const probe = new window.Image();
    probe.onload = () => {
      if (probe.naturalHeight > 0) setLogoWide(probe.naturalWidth / probe.naturalHeight > 1.6);
    };
    probe.src = logoSrc;
  }, [logoSrc]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b border-border bg-white pt-[env(safe-area-inset-top)] text-foreground ${
        overlay ? "" : ""
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[90rem] items-center justify-between gap-2 px-3 min-[1200px]:gap-2 min-[1200px]:px-3 min-[1440px]:gap-3 min-[1440px]:px-6">
        <div className="flex min-h-11 shrink-0 items-center gap-2">
          {cms?.editMode ? (
            <span className={`relative inline-flex shrink-0 overflow-hidden bg-white ${logoBoxClass}`}>
              <EditableImage
                cmsKey="brand.logo"
                photo={brand.logo}
                label="Logo"
                sizes={logoSizes}
                fit={logoWide ? "contain" : "cover"}
                className={logoImageClass}
                frameClassName={logoBoxClass}
                pencilClassName="right-0 top-0 h-6 w-6"
              />
            </span>
          ) : (
            <Link href="/" className={`relative inline-flex min-h-11 min-w-11 shrink-0 items-center overflow-hidden bg-white ${logoBoxClass}`} onClick={() => { setOpen(false); scrollPageToTop(); }} aria-label={brandName}>
              <EditableImage
                cmsKey="brand.logo"
                photo={brand.logo}
                label="Logo"
                sizes={logoSizes}
                fit={logoWide ? "contain" : "cover"}
                className={logoImageClass}
                frameClassName={logoBoxClass}
                pencilClassName="right-0 top-0 h-6 w-6"
              />
            </Link>
          )}
          {logoWide && !cms?.editMode ? null : cms?.editMode ? (
            <EditableText cmsKey="brand.name" value={brand.name} label="Markenname" as="span" className="pr-[4.75rem] text-[1.15rem] font-medium tracking-tight min-[1200px]:text-[1.02rem]" />
          ) : (
            <Link href="/" className="inline-flex min-h-11 items-center text-[1.15rem] font-medium tracking-tight min-[1200px]:text-[1.02rem]" onClick={() => { setOpen(false); scrollPageToTop(); }}>
              {brandName}
            </Link>
          )}
        </div>

        <nav className="ml-1 hidden min-w-0 flex-1 items-center justify-center gap-0.5 min-[1200px]:flex min-[1440px]:ml-4" aria-label="Hauptnavigation">
          {nav.map((item) => (
            <DesktopItem
              key={`${item.href}-${item.label}`}
              item={item}
              open={desktopOpen === item.href}
              onOpen={() => setDesktopOpen(item.href)}
              onClose={() => setDesktopOpen((current) => (current === item.href ? null : current))}
              onToggle={() => setDesktopOpen((current) => (current === item.href ? null : item.href))}
            />
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2 pr-1 min-[1200px]:pr-0">
          {cms?.editMode ? (
            <span className="group inline-flex flex-col">
              <EditableText cmsKey="nav.cta" value={bookingLabel} label="Navigation Button" as="span" className={ctaClass} />
              <EditableText cmsKey="nav.cta.href" value="/kontakt" label="Navigation Button Ziel" as="span" className="hidden max-w-28 truncate text-[10px] text-muted-foreground group-hover:block group-focus-within:block" />
            </span>
          ) : (
            <Link href={bookingHref} className={ctaClass} onClick={scrollPageToTop}>
              {booking}
            </Link>
          )}
          {cms?.editMode ? (
            <span className="inline-flex min-[1200px]:hidden">
              <EditableText cmsKey={open ? "nav.menuClose" : "nav.menuOpen"} value={open ? "Menü schließen" : "Menü öffnen"} label="Menü Taste" as="span" className="sr-only" />
            </span>
          ) : null}
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center min-[1200px]:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((value) => !value)}
          >
            <span className="sr-only">{open ? "Menü schließen" : "Menü öffnen"}</span>
            <span aria-hidden className="flex w-5 flex-col gap-1.5">
              <span className={`block h-px w-5 bg-current transition duration-200 ${open ? "translate-y-[3.5px] rotate-45" : ""}`} />
              <span className={`block h-px w-5 bg-current transition duration-200 ${open ? "-translate-y-[3.5px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </div>

      {open
        ? createPortal(
            <nav
              id="mobile-nav"
              aria-label="Mobile Navigation"
              className="fixed inset-x-0 bottom-0 z-[70] flex flex-col bg-white text-foreground min-[1200px]:hidden"
              style={{ top: "calc(4rem + env(safe-area-inset-top))", paddingBottom: "env(safe-area-inset-bottom)" }}
            >
              <div className="flex flex-1 flex-col overflow-y-auto px-4 py-4">
                {nav.map((item) => (
                  <MobileItem
                    key={`${item.href}-${item.label}`}
                    item={item}
                    expanded={expanded === item.href}
                    onToggle={() => setExpanded((current) => (current === item.href ? null : item.href))}
                    onNavigate={() => setOpen(false)}
                  />
                ))}
                {cms?.editMode ? (
                  <span className="mt-4 grid gap-1">
                    <EditableText cmsKey="nav.cta" value={bookingLabel} label="Navigation Button" as="span" className="btn-glass inline-flex w-full" />
                    <EditableText cmsKey="nav.cta.href" value="/kontakt" label="Navigation Button Ziel" as="span" className="truncate text-xs text-muted-foreground" />
                  </span>
                ) : (
                  <Link href={bookingHref} className="btn-glass mt-4 inline-flex w-full" onClick={() => { setOpen(false); scrollPageToTop(); }}>
                    {booking}
                  </Link>
                )}
              </div>
            </nav>,
            document.body,
          )
        : null}
    </header>
  );
}
