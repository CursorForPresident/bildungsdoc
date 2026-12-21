import { NextResponse } from "next/server";
import { CSRF_COOKIE, assertSameOrigin, isAdminAuthenticated, verifyCsrf } from "@/lib/cms/auth";
import { deletePost, readPost, readPostList, savePost, type BlogSummary } from "@/lib/blog";
import { ReadonlyStoreError, STORE_READONLY_MESSAGE } from "@/lib/durable-json";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get("slug");
  const admin = await isAdminAuthenticated();
  if (slug) {
    const post = await readPost(slug);
    if (!post || (!admin && !post.published)) {
      return NextResponse.json({ ok: false, error: "Beitrag nicht gefunden." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, post });
  }
  const posts = await readPostList();
  const visible: BlogSummary[] = admin ? posts : posts.filter((post) => post.published);
  return NextResponse.json({ ok: true, posts: visible });
}

async function authorized(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Nicht angemeldet." }, { status: 401 });
  }
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Ungültige Herkunft." }, { status: 403 });
  }
  const csrfCookie = request.headers.get("cookie")?.match(new RegExp(`${CSRF_COOKIE}=([^;]+)`))?.[1];
  const decoded = csrfCookie ? decodeURIComponent(csrfCookie) : undefined;
  if (!verifyCsrf(request, decoded)) {
    return NextResponse.json({ ok: false, error: "CSRF-Token ungültig. Seite neu laden." }, { status: 403 });
  }
  return null;
}

export async function PUT(request: Request) {
  const denied = await authorized(request);
  if (denied) return denied;
  const body = (await request.json().catch(() => null)) as { post?: unknown; deleteSlug?: string } | null;
  try {
    if (body?.deleteSlug) {
      await deletePost(body.deleteSlug);
      return NextResponse.json({ ok: true });
    }
    const post = await savePost(body?.post);
    if (!post) return NextResponse.json({ ok: false, error: "Titel fehlt." }, { status: 400 });
    return NextResponse.json({ ok: true, post });
  } catch (error) {
    if (error instanceof ReadonlyStoreError) {
      return NextResponse.json({ ok: false, error: STORE_READONLY_MESSAGE }, { status: 503 });
    }
    return NextResponse.json({ ok: false, error: "Speichern fehlgeschlagen." }, { status: 500 });
  }
}
