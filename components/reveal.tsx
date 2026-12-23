"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

const delays = [0, 50, 90, 130, 170, 210, 250, 280];

export function RevealGroup({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      node.setAttribute("data-visible", "true");
      return;
    }

    const show = () => {
      node.setAttribute("data-visible", "true");
      node.removeAttribute("data-pending");
    };

    const rect = node.getBoundingClientRect();
    const collapsed = rect.width === 0 && rect.height === 0;
    if (collapsed) {
      show();
      return;
    }

    const inView = rect.top < window.innerHeight * 1.08 && rect.bottom > -48;
    if (inView) {
      show();
      return;
    }
    node.setAttribute("data-pending", "true");

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        show();
        observer.disconnect();
      },
      { threshold: 0, rootMargin: "96px 0px 96px 0px" },
    );
    observer.observe(node);

    const maybeShow = () => {
      const later = node.getBoundingClientRect();
      if (later.width === 0 && later.height === 0) return;
      if (later.top < window.innerHeight * 1.02 && later.bottom > -24) {
        show();
        observer.disconnect();
      }
    };

    window.addEventListener("scroll", maybeShow, { passive: true });
    window.addEventListener("resize", maybeShow);
    const fallback = window.setTimeout(maybeShow, 900);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", maybeShow);
      window.removeEventListener("resize", maybeShow);
      window.clearTimeout(fallback);
    };
  }, []);

  return (
    <div ref={ref} className={className ? `reveal-group ${className}` : "reveal-group"}>
      {children}
    </div>
  );
}

export function RevealItem({
  index,
  className,
  children,
}: {
  index: number;
  className?: string;
  children: ReactNode;
}) {
  const delay = delays[Math.min(index, delays.length - 1)];
  return (
    <div className={className ? `reveal ${className}` : "reveal"} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}
