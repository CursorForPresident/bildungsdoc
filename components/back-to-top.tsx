"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { scrollPageToTop } from "@/components/scroll-reset";

const CLEAR_SELECTOR = "form, footer, button:not(.back-to-top), a.card-link, main h2, main h3";

function overlapsClearZone() {
  const probe = {
    left: 8,
    right: 70,
    top: window.innerHeight - 130,
    bottom: window.innerHeight - 8,
  };
  for (const node of document.querySelectorAll(CLEAR_SELECTOR)) {
    const rect = node.getBoundingClientRect();
    if (rect.width < 4 || rect.height < 4) continue;
    const hit = !(rect.right < probe.left || rect.left > probe.right || rect.bottom < probe.top || rect.top > probe.bottom);
    if (hit) return true;
  }
  return false;
}

export function BackToTop() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    let frame = 0;
    const sync = () => {
      frame = 0;
      setVisible(window.scrollY > 280);
      setBlocked(overlapsClearZone());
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

  if (!pathname || pathname.startsWith("/admin") || !visible || blocked) return null;

  return (
    <button
      type="button"
      className="back-to-top"
      aria-label="Zum Seitenanfang"
      onClick={scrollPageToTop}
    >
      <span aria-hidden>↑</span>
    </button>
  );
}
