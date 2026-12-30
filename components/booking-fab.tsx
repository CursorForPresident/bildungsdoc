"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";
import { cleanPublicHref } from "@/lib/cms/page-blocks";
import { brand, bookingLabel } from "@/lib/site-content";

const CLEAR_SELECTOR = "form, footer, button, a.card-link, main h2, main h3, [data-fab-clear]";

function fabProbe() {
  const admin = document.documentElement.dataset.adminBar === "true";
  const mobile = window.innerWidth < 768;
  const width = Math.min(mobile ? 200 : 228, window.innerWidth - 28);
  const height = 48;
  const right = 14;
  const bottom = admin ? (window.innerWidth >= 1200 ? 108 : 102) : 14;
  return {
    left: window.innerWidth - right - width,
    right: window.innerWidth - right,
    top: window.innerHeight - bottom - height,
    bottom: window.innerHeight - bottom,
  };
}

function overlapsPrimary() {
  const probe = fabProbe();
  for (const node of document.querySelectorAll(CLEAR_SELECTOR)) {
    const rect = node.getBoundingClientRect();
    if (rect.width < 4 || rect.height < 4) continue;
    if (node instanceof HTMLElement && node.closest(".booking-fab, .back-to-top")) continue;
    const hit = !(rect.right < probe.left || rect.left > probe.right || rect.bottom < probe.top || rect.top > probe.bottom);
    if (hit) return true;
  }
  return false;
}

export function BookingFab() {
  const pathname = usePathname();
  const cms = useCmsOptional();
  const [navOpen, setNavOpen] = useState(false);
  const [afterHero, setAfterHero] = useState(false);
  const [formFocus, setFormFocus] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const cmsLabel = cms?.text("nav.cta", bookingLabel) ?? bookingLabel;
  const label = cmsLabel.replace(/\s*->\s*$/, "").trim() || brand.ctaShort;
  const href = cleanPublicHref(cms?.text("nav.cta.href", "/kontakt") ?? "/kontakt") || "/kontakt";

  useEffect(() => {
    const sync = () => setNavOpen(document.documentElement.dataset.mobileNav === "open");
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mobile-nav"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setAfterHero(window.scrollY > Math.min(window.innerHeight * 0.38, 260));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  useEffect(() => {
    const isField = (node: EventTarget | null) =>
      node instanceof HTMLElement && Boolean(node.closest("input, textarea, select, form"));
    const onFocus = (event: FocusEvent) => setFormFocus(isField(event.target));
    const onBlur = () => {
      window.setTimeout(() => setFormFocus(isField(document.activeElement)), 0);
    };
    document.addEventListener("focusin", onFocus);
    document.addEventListener("focusout", onBlur);
    return () => {
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("focusout", onBlur);
    };
  }, []);

  useEffect(() => {
    let frame = 0;
    const sync = () => {
      frame = 0;
      setBlocked(overlapsPrimary());
    };
    const schedule = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(sync);
    };
    sync();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname]);

  if (!pathname || pathname.startsWith("/admin") || pathname === "/kontakt" || navOpen || !afterHero || formFocus || blocked) {
    return null;
  }

  return (
    <>
      <div className="booking-fab-safe" aria-hidden />
      {cms?.editMode ? (
        <span className="booking-fab flex-col gap-1">
          <EditableText cmsKey="nav.cta" value={bookingLabel} label="Buchungsbutton" as="span" />
          <EditableText cmsKey="nav.cta.href" value="/kontakt" label="Buchungsbutton Ziel" as="span" className="text-[10px] text-muted-foreground" />
        </span>
      ) : (
        <Link href={href} className="booking-fab" aria-label={label}>
          {label}
        </Link>
      )}
    </>
  );
}
