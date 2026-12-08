"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { FlowButton } from "@/components/ui/flow-button";
import { brand, navigation } from "@/lib/site-content";

export function Header({ overlay = false }: { overlay?: boolean }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const light = open || scrolled || !overlay;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)] ${
        light
          ? "border-b border-black/5 bg-white/80 text-foreground backdrop-blur-xl"
          : "bg-black/30 text-white backdrop-blur-md"
      }`}
    >
      <div className="section-wrap flex h-16 items-center justify-between gap-3">
        <Link href="/" className="flex min-h-11 items-center gap-2.5" onClick={() => setOpen(false)}>
          <img
            src={brand.logo.src}
            alt=""
            width={36}
            height={36}
            className="h-9 w-9 shrink-0 rounded-full bg-white object-contain"
          />
          <span className="text-[1.05rem] font-medium tracking-tight">{brand.name}</span>
        </Link>

        <nav className="hidden items-center gap-4 xl:gap-8 lg:flex" aria-label="Hauptnavigation">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-link inline-flex min-h-11 min-w-11 items-center px-1 text-sm ${light ? "text-foreground/70" : "text-white/85"}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <FlowButton
            href="/beratung"
            text={brand.ctaShort}
            tone={light ? "default" : "inverse"}
            className="hidden lg:inline-flex"
          />
          <button
            type="button"
            className="btn btn-ghost lg:hidden"
            style={{ width: 44, height: 44, padding: 0, display: "flex", alignItems: "center", justifyContent: "center" }}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((value) => !value)}
          >
            <span className="sr-only">{open ? "Menü schließen" : "Menü öffnen"}</span>
            <span aria-hidden className="flex w-5 flex-col gap-1.5">
              <span className={`block h-px w-5 bg-current ${open ? "translate-y-[3.5px] rotate-45" : ""}`} />
              <span className={`block h-px w-5 bg-current ${open ? "-translate-y-[3.5px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </div>

      {mounted
        ? createPortal(
            <>
              <button
                type="button"
                aria-label="Menü schließen"
                data-open={open}
                className={`drawer-backdrop fixed inset-0 z-[60] bg-black/45 lg:hidden ${open ? "" : "pointer-events-none"}`}
                onClick={() => setOpen(false)}
              />
              <nav
                id="mobile-nav"
                data-open={open}
                aria-label="Mobile Navigation"
                className={`drawer-panel fixed inset-y-0 right-0 z-[70] flex w-full max-w-[22rem] flex-col bg-white text-foreground shadow-2xl lg:hidden ${
                  open ? "" : "pointer-events-none"
                }`}
                style={{ paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)" }}
              >
                <div className="flex h-16 items-center justify-between px-4">
                  <span className="text-sm text-muted-foreground">Menü</span>
                  <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>
                    Schließen
                  </button>
                </div>
                <div className="flex flex-1 flex-col gap-1 overflow-y-auto overscroll-contain px-3 pb-8">
                  {navigation.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="nav-link flex min-h-11 items-center rounded-2xl px-3 text-lg"
                      onClick={() => setOpen(false)}
                    >
                      {item.label}
                    </Link>
                  ))}
                  <FlowButton
                    href="/beratung"
                    text={brand.ctaShort}
                    className="mt-4 w-full"
                    onClick={() => setOpen(false)}
                  />
                </div>
              </nav>
            </>,
            document.body,
          )
        : null}
    </header>
  );
}
