"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function scrollPageToTop() {
  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

export function ScrollReset() {
  const pathname = usePathname();

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  useEffect(() => {
    if (window.location.hash) return;
    scrollPageToTop();
    const frame = window.requestAnimationFrame(scrollPageToTop);
    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);

  return null;
}
