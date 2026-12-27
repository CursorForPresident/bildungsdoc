import { revalidatePath } from "next/cache";
import { revalidateCms } from "@/lib/cms/revalidate-cms";
import { readOverrides } from "@/lib/cms/store";
import { NextResponse } from "next/server";
import { CSRF_COOKIE, assertSameOrigin, isAdminAuthenticated, verifyCsrf } from "@/lib/cms/auth";
import { ReadonlyStoreError, STORE_READONLY_MESSAGE } from "@/lib/durable-json";
import {
  deleteExtraFaq,
  hideSeedFaq,
  readAdminFaqs,
  restoreExtraFaq,
  saveExtraFaq,
  seedFaqById,
  unhideSeedFaq,
  updateExtraFaq,
} from "@/lib/faq-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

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
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Nicht angemeldet." }, { status: 401 });
  }
  const faqs = await readAdminFaqs();
  return NextResponse.json({ ok: true, faqs }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const denied = await authorized(request);
  if (denied) return denied;
  const body = (await request.json().catch(() => null)) as {
    category?: unknown;
    question?: unknown;
    answer?: unknown;
    deleteId?: string;
    updateId?: string;
    hidePraxisId?: string;
    hideQuestionId?: string;
    restoreFaq?: {
      id?: string;
      category?: string;
      question?: string;
      answer?: string;
      source?: string;
      hidePart?: "question" | "praxis";
    };
  } | null;
  try {
    let deleted: {
      id: string;
      category: string;
      question: string;
      answer: string;
      source: "redaktion" | "ergaenzung";
      hidePart?: "question" | "praxis";
    } | null = null;
    if (body?.restoreFaq) {
      if (body.restoreFaq.source === "redaktion") {
        const restored = await unhideSeedFaq(String(body.restoreFaq.id ?? ""), body.restoreFaq.hidePart === "praxis" ? "praxis" : "question");
        if (!restored) return NextResponse.json({ ok: false, error: "Frage konnte nicht wiederhergestellt werden." }, { status: 400 });
      } else {
        const restored = await restoreExtraFaq(body.restoreFaq);
        if (!restored) return NextResponse.json({ ok: false, error: "Frage konnte nicht wiederhergestellt werden." }, { status: 400 });
      }
    } else if (body?.hidePraxisId) {
      const seed = seedFaqById(String(body.hidePraxisId));
      const hidden = await hideSeedFaq(String(body.hidePraxisId), "praxis");
      if (!hidden || !seed) return NextResponse.json({ ok: false, error: "Praxis-Eintrag konnte nicht gelöscht werden." }, { status: 400 });
      deleted = { id: seed.id, category: seed.category, question: seed.question, answer: seed.answer, source: "redaktion", hidePart: "praxis" };
    } else if (body?.hideQuestionId) {
      const seed = seedFaqById(String(body.hideQuestionId));
      const hidden = await hideSeedFaq(String(body.hideQuestionId), "question");
      if (!hidden || !seed) return NextResponse.json({ ok: false, error: "Frage konnte nicht gelöscht werden." }, { status: 400 });
      deleted = { id: seed.id, category: seed.category, question: seed.question, answer: seed.answer, source: "redaktion", hidePart: "question" };
    } else if (body?.deleteId) {
      const removed = await deleteExtraFaq(String(body.deleteId));
      if (!removed) return NextResponse.json({ ok: false, error: "Frage konnte nicht gelöscht werden." }, { status: 400 });
      deleted = { id: removed.id, category: removed.category, question: removed.question, answer: removed.answer, source: "ergaenzung" };
    } else if (body?.updateId) {
      const saved = await updateExtraFaq({ ...body, id: body.updateId });
      if (!saved) return NextResponse.json({ ok: false, error: "Frage konnte nicht geändert werden." }, { status: 400 });
    } else {
      const saved = await saveExtraFaq(body ?? {});
      if (!saved) return NextResponse.json({ ok: false, error: "Frage und Antwort sind zu kurz oder die Kategorie fehlt." }, { status: 400 });
    }
    revalidatePath("/faq");
    revalidateCms(await readOverrides());
    return NextResponse.json({ ok: true, faqs: await readAdminFaqs(), deleted }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof ReadonlyStoreError) {
      return NextResponse.json({ ok: false, error: STORE_READONLY_MESSAGE }, { status: 503 });
    }
    return NextResponse.json({ ok: false, error: "Speichern fehlgeschlagen." }, { status: 500 });
  }
}
