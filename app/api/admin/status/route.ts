import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/cms/auth";
import { readOverrides } from "@/lib/cms/store";
import { hasBlobStore } from "@/lib/durable-json";
import { readContactInbox } from "@/lib/contact-inbox";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Nicht angemeldet." }, { status: 401 });
  }

  const overrides = await readOverrides();
  const inbox = await readContactInbox();
  return NextResponse.json({
    ok: true,
    store: hasBlobStore() ? "blob" : "datei",
    updatedAt: overrides.updatedAt ?? null,
    texts: Object.keys(overrides.texts).length,
    images: Object.keys(overrides.images).length,
    styles: Object.keys(overrides.styles ?? {}).length,
    pages: Object.keys(overrides.pages ?? {}).length,
    inbox: inbox.length,
    mail: Boolean(process.env.RESEND_API_KEY),
    inboxPrivate: true,
  });
}
