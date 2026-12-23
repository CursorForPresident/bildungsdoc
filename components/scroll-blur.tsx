"use client";

import { useEffect } from "react";

export function ScrollBlur() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lastY = window.scrollY;
    let lastT = performance.now();
    let timer = 0;

    const clear = () => {
      document.documentElement.dataset.scrollFast = "false";
    };

    const onScroll = () => {
      if (reduce.matches) {
        clear();
        return;
      }
      const now = performance.now();
      const speed = Math.abs(window.scrollY - lastY) / Math.max(now - lastT, 16);
      lastY = window.scrollY;
      lastT = now;
      document.documentElement.dataset.scrollFast = speed > 1.35 ? "true" : "false";
      window.clearTimeout(timer);
      timer = window.setTimeout(clear, 140);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(timer);
      clear();
    };
  }, []);

  return null;
}
