"use client";

import dynamic from "next/dynamic";
import { useCmsOptional } from "@/components/cms/content-provider";

const AdminChrome = dynamic(() => import("@/components/cms/admin-chrome").then((mod) => mod.AdminChrome), {
  ssr: false,
});

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const cms = useCmsOptional();
  if (!cms?.isAdmin) return <>{children}</>;
  return <AdminChrome>{children}</AdminChrome>;
}
