import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/cms/auth";
import { isAllowedStoredImage } from "@/lib/cms/public-safe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Nicht angemeldet." }, { status: 401 });
  }

  const dir = path.join(process.cwd(), "public", "uploads");
  let files: string[] = [];
  try {
    files = await fs.readdir(dir);
  } catch {
    files = [];
  }

  const items = [];
  for (const name of files) {
    const url = `/uploads/${name}`;
    if (!isAllowedStoredImage(url)) continue;
    try {
      const stat = await fs.stat(path.join(dir, name));
      items.push({ url, name, bytes: stat.size, updatedAt: stat.mtime.toISOString() });
    } catch {
      // Datei ist zwischenzeitlich weg.
    }
  }

  items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return NextResponse.json({ ok: true, items });
}
