import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/cms/guard";
import { readOverrides } from "@/lib/cms/store";
import { searchAdmin } from "@/lib/cms/search";


export const dynamic = "force-dynamic";
export const revalidate = 0;
export async function GET(request: Request) {
  const denied = await requireAdminSession();
  if (denied) return denied;
  const query = new URL(request.url).searchParams.get("q") ?? "";
  const overrides = await readOverrides();
  const hits = await searchAdmin(overrides, query);
  return NextResponse.json({ ok: true, hits });
}
