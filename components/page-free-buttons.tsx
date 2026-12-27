"use client";

import { usePathname } from "next/navigation";
import { FreeButtons } from "@/components/free-buttons";
import { pageIdFromPath } from "@/lib/cms/page-blocks";

export function PageFreeButtons({ prefix }: { prefix?: string }) {
  const pathname = usePathname() || "/";
  return (
    <div className="section-wrap pb-8">
      <FreeButtons prefix={prefix || `page.${pageIdFromPath(pathname)}.free`} />
    </div>
  );
}
