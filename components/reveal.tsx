"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

const delays = [0, 40, 75, 110, 145, 180, 210, 240];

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
      requestAnimationFrame(() => node.setAttribute("data-visible", "true"));
    };
    node.setAttribute("data-pending", "true");
    const rect = node.getBoundingClientRect();
    const inView = rect.top < window.innerHeight * 0.92 && rect.bottom > 0;
    if (inView) {
      show();
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        show();
        observer.disconnect();
      },
      { threshold: 0.01, rootMargin: "0px 0px -4% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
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
