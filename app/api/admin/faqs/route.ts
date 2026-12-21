import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { CSRF_COOKIE, assertSameOrigin, isAdminAuthenticated, verifyCsrf } from "@/lib/cms/auth";
import { ReadonlyStoreError, STORE_READONLY_MESSAGE } from "@/lib/durable-json";
import { deleteExtraFaq, hideSeedFaq, readPublicFaqs, saveExtraFaq } from "@/lib/faq-store";

export const runtime = "nodejs";

async function authorized(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Nicht angemeldet." }, { status: 401 });
  }
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Ungültige Herkunft." }, { status: 403 });
  }
  const csrfCookie = request.headers.get("cookie")?.match(new RegExp(`${CSRF_COOKIE}=([^;]+)`))?.[1];
  if (!verifyCsrf(request, csrfCookie ? decodeURIComponent(csrfCookie) : undefined)) {
    return NextResponse.json({ ok: false, error: "CSRF-Token ungültig. Seite neu laden." }, { status: 403 });
  }
  return null;
}

export async function GET() {
  const faqs = await readPublicFaqs();
  return NextResponse.json({ ok: true, faqs });
}

export async function POST(request: Request) {
  const denied = await authorized(request);
  if (denied) return denied;
  const body = (await request.json().catch(() => null)) as {
    category?: unknown;
    question?: unknown;
    answer?: unknown;
    deleteId?: string;
    hidePraxisId?: string;
    hideQuestionId?: string;
  } | null;
  try {
    if (body?.hidePraxisId) {
      const hidden = await hideSeedFaq(String(body.hidePraxisId), "praxis");
      if (!hidden) return NextResponse.json({ ok: false, error: "Praxis-Eintrag konnte nicht gelöscht werden." }, { status: 400 });
    } else if (body?.hideQuestionId) {
      const hidden = await hideSeedFaq(String(body.hideQuestionId), "question");
      if (!hidden) return NextResponse.json({ ok: false, error: "Frage konnte nicht gelöscht werden." }, { status: 400 });
    } else if (body?.deleteId) {
      await deleteExtraFaq(String(body.deleteId));
    } else {
      const saved = await saveExtraFaq(body ?? {});
      if (!saved) return NextResponse.json({ ok: false, error: "Frage und Antwort sind zu kurz oder die Kategorie fehlt." }, { status: 400 });
    }
    revalidatePath("/faq");
    return NextResponse.json({ ok: true, faqs: await readPublicFaqs() });
  } catch (error) {
    if (error instanceof ReadonlyStoreError) {
      return NextResponse.json({ ok: false, error: STORE_READONLY_MESSAGE }, { status: 503 });
    }
    return NextResponse.json({ ok: false, error: "Speichern fehlgeschlagen." }, { status: 500 });
  }
}
