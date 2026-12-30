import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/cms/auth";
import { readDraftOverrides, readOverrides } from "@/lib/cms/store";
import { hasBlobStore, readPrivateJson, readSealedJson, readStoredJson } from "@/lib/durable-json";
import { readContactInbox } from "@/lib/contact-inbox";


export const dynamic = "force-dynamic";
export const revalidate = 0;
async function inboxIsPrivate() {
  const privateItems = await readPrivateJson<unknown>("contact-inbox.json");
  if (Array.isArray(privateItems)) return true;
  const sealedItems = await readSealedJson<unknown>("contact-inbox.json");
  if (Array.isArray(sealedItems)) return true;
  const publicItems = await readStoredJson<unknown>("contact-inbox.json");
  if (Array.isArray(publicItems) && publicItems.length > 0) return false;
  return true;
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Nicht angemeldet." }, { status: 401 });
  }

  const overrides = await readOverrides();
  const draft = await readDraftOverrides();
  const inbox = await readContactInbox();
  return NextResponse.json({
    ok: true,
    store: hasBlobStore() ? "blob" : "datei",
    updatedAt: overrides.updatedAt ?? null,
    draftUpdatedAt: draft?.updatedAt && (!overrides.updatedAt || draft.updatedAt > overrides.updatedAt) ? draft.updatedAt : null,
    texts: Object.keys(overrides.texts).length,
    images: Object.keys(overrides.images).length,
    styles: Object.keys(overrides.styles ?? {}).length,
    pages: Object.keys(overrides.pages ?? {}).length,
    sitePages: overrides.sitePages.length,
    inbox: inbox.length,
    mail: Boolean(process.env.RESEND_API_KEY),
    inboxPrivate: await inboxIsPrivate(),
  });
}
