"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useCmsOptional } from "@/components/cms/content-provider";
import { cleanPublicHref } from "@/lib/cms/page-blocks";
import { bookingLabel, brand } from "@/lib/site-content";
import { mainNav, type NavItem } from "@/lib/main-nav";

const linkClass = "inline-flex min-h-11 items-center whitespace-nowrap px-0.5 text-[13px] text-foreground/80 min-[1440px]:px-1 min-[1440px]:text-sm";
const ctaClass = "btn-glass hidden whitespace-nowrap px-2.5 text-[13px] min-[1200px]:inline-flex min-[1440px]:px-4 min-[1440px]:text-sm";

function DesktopItem({
  item,
  open,
  onOpen,
  onClose,
  onToggle,
}: {
  item: NavItem;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  onToggle: () => void;
}) {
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
    return (
      <Link href={item.href} className={linkClass}>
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
        <Link href={item.href} className={linkClass}>
          {item.label}
        </Link>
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
            <Link
              key={child.href}
              href={child.href}
              role="menuitem"
              className="flex min-h-11 items-center px-4 text-sm text-foreground/85 hover:bg-secondary"
              onClick={onClose}
            >
              {child.label}
            </Link>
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
  item: NavItem;
  expanded: boolean;
  onToggle: () => void;
  onNavigate: () => void;
}) {
  const children = item.children ?? [];
  return (
    <div className="border-b border-border/70">
      <div className="flex items-center">
        <Link href={item.href} className="flex min-h-11 flex-1 items-center px-2 text-lg" onClick={onNavigate}>
          {item.label}
        </Link>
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
          {children.map((child) => (
            <Link key={child.href} href={child.href} className="flex min-h-11 items-center px-2 text-base text-foreground/80" onClick={onNavigate}>
              {child.label}
            </Link>
          ))}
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
  const nav: NavItem[] = [
    ...mainNav.map((item, index) => ({
      ...item,
      label: cms?.text(`nav.${index}.label`, item.label) ?? item.label,
      href: cleanPublicHref(cms?.text(`nav.${index}.href`, item.href) ?? item.href) || item.href,
    })),
    ...(cms?.sitePages ?? [])
      .filter((page) => page.published && page.inNav && !page.noindex)
      .map((page) => ({ label: page.title, href: `/${page.slug}` })),
  ];
  const brandName = cms?.text("brand.name", brand.name) ?? brand.name;
  const logoSrc = cms?.image("brand.logo", brand.logo.src) ?? brand.logo.src;
  const logoAlt = brand.logo.alt;
  const booking = cms?.text("nav.cta", bookingLabel) ?? bookingLabel;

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

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b border-border bg-white pt-[env(safe-area-inset-top)] text-foreground ${
        overlay ? "" : ""
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[90rem] items-center justify-between gap-2 px-3 min-[1200px]:gap-2 min-[1200px]:px-3 min-[1440px]:gap-3 min-[1440px]:px-6">
        <Link href="/" className="flex min-h-11 shrink-0 items-center gap-2" onClick={() => setOpen(false)}>
          <img src={logoSrc} alt={logoAlt} width={32} height={32} className="h-8 w-8 rounded-full bg-white object-contain" />
          <span className="text-[1.02rem] font-medium tracking-tight">{brandName}</span>
        </Link>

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

        <div className="flex shrink-0 items-center gap-2">
          <Link href="/kontakt" className={ctaClass}>
            {booking}
          </Link>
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
                <Link href="/kontakt" className="btn-glass mt-4 inline-flex w-full" onClick={() => setOpen(false)}>
                  {booking}
                </Link>
              </div>
            </nav>,
            document.body,
          )
        : null}
    </header>
  );
}
