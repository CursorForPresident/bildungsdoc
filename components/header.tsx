"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { bookingLabel, brand } from "@/lib/site-content";
import { mainNav } from "@/lib/main-nav";

const linkClass = "inline-flex min-h-11 items-center whitespace-nowrap px-1 text-[13px] text-foreground/80";
const ctaClass =
  "min-h-11 items-center justify-center whitespace-nowrap rounded-full border border-primary bg-primary px-4 text-sm font-medium text-white";

export function Header({ overlay = false }: { overlay?: boolean }) {
  const [open, setOpen] = useState(false);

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

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b border-border bg-white pt-[env(safe-area-inset-top)] text-foreground ${
        overlay ? "" : ""
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[90rem] items-center justify-between gap-3 px-4 lg:px-6">
        <Link href="/" className="flex min-h-11 shrink-0 items-center gap-2" onClick={() => setOpen(false)}>
          <img src={brand.logo.src} alt="" width={32} height={32} className="h-8 w-8 rounded-full bg-white object-contain" />
          <span className="text-[1.02rem] font-medium tracking-tight">{brand.name}</span>
        </Link>

        <nav className="hidden min-w-0 items-center gap-1 min-[1280px]:flex" aria-label="Hauptnavigation">
          {mainNav.map((item) => (
            <Link key={item.href} href={item.href} className={linkClass}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <Link href="/kontakt" className={`${ctaClass} hidden min-[1280px]:inline-flex`}>
            {bookingLabel}
          </Link>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center min-[1280px]:hidden"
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
              className="fixed inset-x-0 bottom-0 z-[70] flex flex-col bg-white text-foreground min-[1280px]:hidden"
              style={{ top: "calc(4rem + env(safe-area-inset-top))", paddingBottom: "env(safe-area-inset-bottom)" }}
            >
              <div className="flex flex-1 flex-col gap-1 overflow-y-auto px-4 py-4">
                {mainNav.map((item) => (
                  <Link key={item.href} href={item.href} className="flex min-h-11 items-center px-2 text-lg" onClick={() => setOpen(false)}>
                    {item.label}
                  </Link>
                ))}
                <Link href="/kontakt" className={`${ctaClass} mt-4 inline-flex w-full`} onClick={() => setOpen(false)}>
                  {bookingLabel}
                </Link>
              </div>
            </nav>,
            document.body,
          )
        : null}
    </header>
  );
}
