"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { bookingLabel, brand, navigation, programMenu } from "@/lib/site-content";

const linkClass = "nav-link inline-flex min-h-11 items-center whitespace-normal px-1 text-sm";
const ctaClass =
  "min-h-11 items-center justify-center whitespace-normal rounded-full border border-[#111111] bg-[#111111] px-4 text-center text-sm font-medium leading-snug text-white";

export function Header({ overlay = false }: { overlay?: boolean }) {
  const [open, setOpen] = useState(false);
  const [programsOpen, setProgramsOpen] = useState(false);
  const [mobilePrograms, setMobilePrograms] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const programPanelId = useId();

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

  useEffect(() => {
    if (!programsOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setProgramsOpen(false);
    };
    const onPointer = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setProgramsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [programsOpen]);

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
        <Link href="/" className="flex min-h-11 min-w-0 items-center gap-2.5" onClick={() => setOpen(false)}>
          <img
            src={brand.logo.src}
            alt=""
            width={36}
            height={36}
            className="h-9 w-9 shrink-0 rounded-full bg-white object-contain"
          />
          <span className="text-[1.05rem] font-medium tracking-tight">{brand.name}</span>
        </Link>

        <nav className="hidden min-w-0 items-center gap-3 lg:flex" aria-label="Hauptnavigation">
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              className={`${linkClass} gap-1 ${light ? "text-foreground/70" : "text-white/85"}`}
              aria-expanded={programsOpen}
              aria-controls={programPanelId}
              onClick={() => setProgramsOpen((value) => !value)}
            >
              Programme
              <span aria-hidden className="text-xs">{programsOpen ? "–" : "+"}</span>
            </button>
            {programsOpen ? (
              <div
                id={programPanelId}
                className="absolute left-0 top-full z-50 mt-2 w-64 rounded-3xl border border-[#E5E5E5] bg-white p-2 text-[#111111] shadow-sm"
              >
                {programMenu.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex min-h-11 items-center rounded-2xl px-3 text-sm whitespace-normal"
                    onClick={() => setProgramsOpen(false)}
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  href="/programme"
                  className="flex min-h-11 items-center rounded-2xl px-3 text-sm"
                  onClick={() => setProgramsOpen(false)}
                >
                  Alle Programme
                </Link>
              </div>
            ) : null}
          </div>
          {navigation.map((item) => (
            <Link key={item.href} href={item.href} className={`${linkClass} ${light ? "text-foreground/70" : "text-white/85"}`}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <Link href="/beratung" className={`${ctaClass} hidden shrink-0 lg:inline-flex`}>
            {bookingLabel}
          </Link>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center lg:hidden"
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

      {mounted
        ? createPortal(
            <nav
              id="mobile-nav"
              data-open={open}
              aria-label="Mobile Navigation"
              className={`drawer-panel fixed inset-x-0 bottom-0 z-[70] flex flex-col bg-white text-[#111111] shadow-2xl lg:hidden ${
                open ? "" : "pointer-events-none"
              }`}
              style={{ top: "calc(4rem + env(safe-area-inset-top))", paddingBottom: "env(safe-area-inset-bottom)" }}
            >
              <div className="flex flex-1 flex-col gap-1 overflow-y-auto overscroll-contain px-4 py-4">
                <button
                  type="button"
                  className="flex min-h-11 items-center justify-between rounded-2xl px-3 text-left text-lg"
                  aria-expanded={mobilePrograms}
                  onClick={() => setMobilePrograms((value) => !value)}
                >
                  Programme
                  <span aria-hidden>{mobilePrograms ? "–" : "+"}</span>
                </button>
                {mobilePrograms ? (
                  <>
                    {programMenu.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="flex min-h-11 items-center rounded-2xl px-6 text-base whitespace-normal"
                        onClick={() => setOpen(false)}
                      >
                        {item.label}
                      </Link>
                    ))}
                    <Link href="/programme" className="flex min-h-11 items-center rounded-2xl px-6 text-base" onClick={() => setOpen(false)}>
                      Alle Programme
                    </Link>
                  </>
                ) : null}
                {navigation.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex min-h-11 items-center rounded-2xl px-3 text-lg whitespace-normal"
                    onClick={() => setOpen(false)}
                  >
                    {item.label}
                  </Link>
                ))}
                <Link href="/beratung" className={`${ctaClass} mt-4 inline-flex w-full`} onClick={() => setOpen(false)}>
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
