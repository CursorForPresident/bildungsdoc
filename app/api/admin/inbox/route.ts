import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/cms/auth";
import { readContactInbox } from "@/lib/contact-inbox";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Nicht angemeldet." }, { status: 401 });
  }
  const items = await readContactInbox();
  return NextResponse.json({ ok: true, items });
}
