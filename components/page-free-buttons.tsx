"use client";

import { usePathname } from "next/navigation";
import { FreeButtons } from "@/components/free-buttons";
import { useCmsOptional } from "@/components/cms/content-provider";
import { pageIdFromPath } from "@/lib/cms/page-blocks";

export function PageFreeButtons({ prefix }: { prefix?: string }) {
  const pathname = usePathname() || "/";
  const cms = useCmsOptional();
  const key = prefix || `page.${pageIdFromPath(pathname)}.free`;
  const count = Math.max(0, Number.parseInt(cms?.text(`${key}.buttons.count`, "0") ?? "0", 10) || 0);
  if (!cms?.editMode && count === 0) return null;
  return (
    <div className="section-wrap pb-8">
      <FreeButtons prefix={key} />
    </div>
  );
}
