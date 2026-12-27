import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/cms/guard";
import { readOverrides } from "@/lib/cms/store";
import { readRevisions } from "@/lib/cms/revisions-store";


export const dynamic = "force-dynamic";
export const revalidate = 0;
export async function GET() {
  const denied = await requireAdminSession();
  if (denied) return denied;
  const overrides = await readOverrides();
  const revisions = await readRevisions();
  return NextResponse.json({
    ok: true,
    exportedAt: new Date().toISOString(),
    overrides,
    revisions: revisions.map((item) => ({ id: item.id, savedAt: item.savedAt, label: item.label, summary: item.summary })),
  });
}
