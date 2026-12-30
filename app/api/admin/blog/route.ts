import { NextResponse } from "next/server";
import { CSRF_COOKIE, assertSameOrigin, isAdminAuthenticated, verifyCsrf } from "@/lib/cms/auth";
import { deletePost, readPost, readPostList, savePost, type BlogPost, type BlogSummary } from "@/lib/blog";
import { mergeBlogPost } from "@/lib/cms/merge-blog";
import { ReadonlyStoreError, STORE_READONLY_MESSAGE } from "@/lib/durable-json";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Nicht angemeldet." }, { status: 401 });
  }
  const slug = new URL(request.url).searchParams.get("slug");
  if (slug) {
    const post = await readPost(slug);
    if (!post) {
      return NextResponse.json({ ok: false, error: "Beitrag nicht gefunden." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, post });
  }
  const posts = await readPostList();
  const visible: BlogSummary[] = posts;

  const url = new URL(request.url);
  const query = (url.searchParams.get("q") ?? "").trim().toLowerCase();
  const pageSize = Math.min(20, Math.max(1, Number(url.searchParams.get("pageSize") ?? "8") || 8));
  const filtered = query
    ? visible.filter((post) => `${post.title} ${post.category} ${post.summary}`.toLowerCase().includes(query))
    : visible;
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(pages, Math.max(1, Number(url.searchParams.get("page") ?? "1") || 1));
  return NextResponse.json({
    ok: true,
    posts: filtered.slice((page - 1) * pageSize, page * pageSize),
    total: filtered.length,
    page,
    pages,
  });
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
  const body = (await request.json().catch(() => null)) as { post?: unknown; deleteSlug?: string; basePost?: BlogPost } | null;
  try {
    if (body?.deleteSlug) {
      await deletePost(body.deleteSlug);
      return NextResponse.json({ ok: true });
    }
    let incoming = body?.post;
    const slug =
      incoming && typeof incoming === "object" && "slug" in incoming && typeof (incoming as { slug?: unknown }).slug === "string"
        ? (incoming as { slug: string }).slug
        : "";
    if (slug && body?.basePost) {
      const current = await readPost(slug);
      if (current && JSON.stringify(current) !== JSON.stringify(body.basePost)) {
        incoming = mergeBlogPost(body.basePost, incoming as BlogPost, current);
      }
    }
    const post = await savePost(incoming);
    if (!post) return NextResponse.json({ ok: false, error: "Titel fehlt." }, { status: 400 });
    return NextResponse.json({ ok: true, post });
  } catch (error) {
    if (error instanceof ReadonlyStoreError) {
      return NextResponse.json({ ok: false, error: STORE_READONLY_MESSAGE }, { status: 503 });
    }
    return NextResponse.json({ ok: false, error: "Speichern fehlgeschlagen." }, { status: 500 });
  }
}
