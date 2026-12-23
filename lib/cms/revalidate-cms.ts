import { revalidatePath } from "next/cache";
import type { CmsOverrides } from "@/lib/cms/overrides";

export function revalidateCms(overrides: CmsOverrides, previous?: CmsOverrides | null) {
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
  revalidatePath("/blog");
  const slugs = new Set<string>();
  for (const page of overrides.sitePages) slugs.add(page.slug);
  for (const page of previous?.sitePages ?? []) slugs.add(page.slug);
  for (const slug of slugs) revalidatePath(`/${slug}`);
  for (const rule of overrides.studio.redirects) {
    revalidatePath(rule.from);
    revalidatePath(rule.to);
  }
}
