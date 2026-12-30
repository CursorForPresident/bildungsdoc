"use client";

import { FormEvent, useEffect, useState } from "react";
import { compressionNote, uploadImageFile } from "@/components/cms/upload-file";
import { adminHeaders } from "@/lib/cms/client";
import type { BlogBlock, BlogPost } from "@/lib/blog";

const empty = (): BlogPost => ({
  slug: "",
  title: "",
  summary: "",
  category: "Allgemein",
  date: new Date().toISOString().slice(0, 10),
  image: "",
  paragraphs: [],
  blocks: [{ kind: "text", text: "" }],
  published: true,
  noindex: false,
});

async function uploadImage(file: File) {
  const uploaded = await uploadImageFile(file);
  return uploaded;
}

export function BlogAdmin() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [draft, setDraft] = useState<BlogPost>(empty());
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [openedPost, setOpenedPost] = useState<BlogPost | null>(null);

  useEffect(() => {
    if (!openedPost?.slug) return;
    const id = window.setInterval(() => {
      void fetch(`/api/admin/blog?slug=${encodeURIComponent(openedPost.slug)}`, { credentials: "same-origin", cache: "no-store" })
        .then((response) => response.json())
        .then((data: { ok?: boolean; post?: BlogPost }) => {
          if (!data.ok || !data.post) return;
          if (JSON.stringify(data.post) === JSON.stringify(openedPost)) return;
          setDraft((current) => {
            const base = openedPost;
            const remote = { ...data.post!, blocks: data.post!.blocks?.length ? data.post!.blocks : [{ kind: "text" as const, text: "" }] };
            if (JSON.stringify(current) === JSON.stringify(base)) return remote;
            return {
              ...remote,
              title: current.title !== base.title ? current.title : remote.title,
              summary: current.summary !== base.summary ? current.summary : remote.summary,
              category: current.category !== base.category ? current.category : remote.category,
              date: current.date !== base.date ? current.date : remote.date,
              image: current.image !== base.image ? current.image : remote.image,
              published: current.published !== base.published ? current.published : remote.published,
              noindex: current.noindex !== base.noindex ? current.noindex : remote.noindex,
              blocks: JSON.stringify(current.blocks) !== JSON.stringify(base.blocks) ? current.blocks : remote.blocks,
            };
          });
          setOpenedPost({ ...data.post!, blocks: data.post!.blocks?.length ? data.post!.blocks : [{ kind: "text" as const, text: "" }] });
          setStatus("Gleichzeitige Blog-Änderungen wurden übernommen.");
        })
        .catch(() => undefined);
    }, 8000);
    return () => window.clearInterval(id);
  }, [openedPost]);

  useEffect(() => {
    const params = new URLSearchParams({ page: String(page), pageSize: "8" });
    if (query.trim()) params.set("q", query.trim());
    let cancelled = false;
    void fetch(`/api/admin/blog?${params.toString()}`, { credentials: "same-origin", cache: "no-store" })
      .then((response) => response.json())
      .then((data: { posts?: BlogPost[]; pages?: number }) => {
        if (cancelled) return;
        setPosts(data.posts ?? []);
        setPages(data.pages ?? 1);
      })
      .catch(() => {
        if (!cancelled) setStatus("Blog konnte nicht geladen werden.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [page, query]);

  function moveBlock(index: number, direction: number) {
    const target = index + direction;
    if (target < 0 || target >= draft.blocks.length) return;
    const next = [...draft.blocks];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    setDraft({ ...draft, blocks: next });
  }

  function setBlock(index: number, block: BlogBlock) {
    setDraft((current) => ({
      ...current,
      blocks: current.blocks.map((item, itemIndex) => (itemIndex === index ? block : item)),
    }));
  }

  async function save(post: BlogPost) {
    setBusy(true);
    setStatus("Speichern …");
    try {
      const response = await fetch("/api/admin/blog", {
        method: "PUT",
        credentials: "same-origin",
        headers: adminHeaders(),
        body: JSON.stringify({ post, basePost: openedPost }),
      });
      const data = (await response.json().catch(() => ({}))) as { ok?: boolean; post?: BlogPost; error?: string };
      if (!data.ok || !data.post) {
        setStatus(data.error || "Speichern fehlgeschlagen.");
        return;
      }
      setDraft(empty());
      setOpenedPost(null);
      setStatus("Beitrag ist gespeichert.");
      setQuery("");
      setPage(1);
      const refresh = await fetch("/api/admin/blog?page=1&pageSize=8", { credentials: "same-origin", cache: "no-store" });
      const list = (await refresh.json().catch(() => ({}))) as { posts?: BlogPost[]; pages?: number };
      setPosts(list.posts ?? [data.post as BlogPost]);
      setPages(list.pages ?? 1);
    } catch {
      setStatus("Speichern fehlgeschlagen.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(slug: string) {
    setBusy(true);
    setStatus("Löschen …");
    try {
      const response = await fetch("/api/admin/blog", {
        method: "PUT",
        credentials: "same-origin",
        headers: adminHeaders(),
        body: JSON.stringify({ deleteSlug: slug }),
      });
      const data = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!data.ok) {
        setStatus(data.error || "Löschen fehlgeschlagen.");
        return;
      }
      setPosts((current) => current.filter((item) => item.slug !== slug));
      setStatus("Beitrag ist gelöscht.");
    } catch {
      setStatus("Löschen fehlgeschlagen.");
    } finally {
      setBusy(false);
    }
  }

  async function openPost(slug: string) {
    setStatus("Beitrag wird geladen …");
    const response = await fetch(`/api/admin/blog?slug=${encodeURIComponent(slug)}`, {
      credentials: "same-origin",
      cache: "no-store",
    });
    const data = (await response.json().catch(() => ({}))) as { ok?: boolean; post?: BlogPost; error?: string };
    if (!data.ok || !data.post) {
      setStatus(data.error || "Beitrag konnte nicht geladen werden.");
      return null;
    }
    const next = { ...data.post, blocks: data.post.blocks?.length ? data.post.blocks : [{ kind: "text" as const, text: "" }] };
    setDraft(next);
    setOpenedPost(next);
    setStatus("");
    return next;
  }

  function onCreate(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const slug = (draft.slug || draft.title).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const blocks = draft.blocks.filter((block) => {
      if (block.kind === "text" || block.kind === "heading") return block.text.trim().length > 0;
      if (block.kind === "image") return block.url.length > 0;
      if (block.kind === "video") return block.href.trim().length > 0;
      return block.label.trim().length > 0 && block.href.trim().length > 0;
    });
    const nextPost = { ...draft, slug, blocks };
    void save(nextPost);
  }

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl font-medium tracking-[-0.03em]">Beiträge</h2>
          <p className="mt-1 text-sm text-muted-foreground">Titel, Text, Bild und Link. Ein Klick speichert den Beitrag.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setStatus("");
            setDraft(empty());
          }}
          className="inline-flex min-h-11 items-center rounded-full border border-primary bg-primary px-4 text-sm text-white"
        >
          + Neuer Beitrag
        </button>
      </div>
      {status ? (
        <p className="mt-4 rounded-2xl border border-border bg-secondary px-4 py-3 text-sm" role="status">
          {status}
        </p>
      ) : null}

      <input
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setPage(1);
        }}
        placeholder="Beitrag suchen …"
        className="mt-6 min-h-11 w-full max-w-xl rounded-2xl border border-border px-3 text-sm"
      />
      {loading ? <p className="mt-4 text-sm text-muted-foreground">Beiträge werden geladen …</p> : null}
      <ul className="mt-4 grid max-h-[28rem] gap-3 overflow-y-auto">
          {posts.map((post) => (
            <li key={post.slug} className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-border px-4 py-3">
              <div>
                <p className="text-sm font-medium">{post.title}</p>
                <p className="text-xs text-muted-foreground">
                  {post.date} · {post.published ? "Sichtbar" : "Entwurf"}
                </p>
              </div>
              <span className="flex gap-2">
                <button type="button" className="rounded-full border border-border px-3 py-2 text-sm" onClick={() => void openPost(post.slug)}>
                  Bearbeiten
                </button>
                <button
                  type="button"
                  className="rounded-full border border-border px-3 py-2 text-sm"
                  onClick={() => {
                    void openPost(post.slug).then((loaded) => {
                      if (!loaded) return;
                      setDraft({
                        ...loaded,
                        slug: "",
                        title: loaded.title ? `${loaded.title} (Kopie)` : loaded.title,
                        published: false,
                      });
                      setStatus("Kopie ist geladen. Speichern legt einen neuen Beitrag an.");
                    });
                  }}
                >
                  Duplizieren
                </button>
                <button
                  type="button"
                  className="rounded-full border border-border px-3 py-2 text-sm"
                  onClick={() => {
                    if (window.confirm(`„${post.title}“ löschen?`)) void remove(post.slug);
                  }}
                >
                  Löschen
                </button>
              </span>
            </li>
          ))}
          {!loading && posts.length === 0 ? <li className="text-sm text-muted-foreground">Noch kein Beitrag. Unten ausfüllen.</li> : null}
        </ul>
        <div className="mt-3 flex items-center gap-3 text-sm">
          <button type="button" className="rounded-full border border-border px-3 py-2 disabled:opacity-50" disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>
            Zurück
          </button>
          <span className="text-muted-foreground">
            Seite {page} von {pages}
          </span>
          <button type="button" className="rounded-full border border-border px-3 py-2 disabled:opacity-50" disabled={page >= pages} onClick={() => setPage((value) => value + 1)}>
            Weiter
          </button>
        </div>
        <form onSubmit={onCreate} className="mt-6 grid gap-4 rounded-3xl border border-border p-4">
          <label className="grid gap-2 text-sm">
            Titel
            <input
              required
              value={draft.title}
              onChange={(event) => setDraft({ ...draft, title: event.target.value })}
              className="min-h-11 rounded-2xl border border-border px-3"
            />
          </label>
          <label className="grid gap-2 text-sm">
            Kurzer Vorspann
            <input
              value={draft.summary}
              onChange={(event) => setDraft({ ...draft, summary: event.target.value })}
              className="min-h-11 rounded-2xl border border-border px-3"
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="grid gap-2 text-sm">
              Rubrik
              <input
                value={draft.category}
                onChange={(event) => setDraft({ ...draft, category: event.target.value })}
                className="min-h-11 rounded-2xl border border-border px-3"
              />
            </label>
            <label className="grid gap-2 text-sm">
              Datum
              <input
                type="date"
                value={draft.date}
                onChange={(event) => setDraft({ ...draft, date: event.target.value })}
                className="min-h-11 rounded-2xl border border-border px-3"
              />
            </label>
            <label className="flex min-h-11 items-end gap-2 pb-3 text-sm">
              <input
                type="checkbox"
                checked={draft.published}
                onChange={(event) => setDraft({ ...draft, published: event.target.checked })}
              />
              Auf der Website zeigen
            </label>
            <label className="flex min-h-11 items-end gap-2 pb-3 text-sm">
              <input
                type="checkbox"
                checked={draft.noindex}
                onChange={(event) => setDraft({ ...draft, noindex: event.target.checked })}
              />
              Nicht indexieren (noindex)
            </label>
          </div>

          <div className="rounded-3xl border border-border p-4">
            <p className="text-sm font-medium">Titelbild</p>
            <input
              type="file"
              accept="image/*"
              className="mt-3 block text-sm"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                setStatus("Bild wird verkleinert …");
                void uploadImage(file)
                  .then((uploaded) => {
                    setDraft({ ...draft, image: uploaded.url });
                    setStatus(`${compressionNote(uploaded)} Beitrag noch speichern.`);
                  })
                  .catch((error: Error) => setStatus(error.message));
              }}
            />
            {draft.image ? <img src={draft.image} alt="" className="mt-3 h-40 w-full rounded-2xl object-cover" /> : null}
          </div>

          <div className="grid gap-3">
            {draft.blocks.map((block, index) => (
              <div key={`${block.kind}-${index}`} className="rounded-3xl border border-border p-4">
                <div className="mb-3 flex items-center justify-between text-sm">
                  <span>
                  {block.kind === "heading"
                    ? "Zwischenüberschrift"
                    : block.kind === "text"
                      ? "Text"
                      : block.kind === "image"
                        ? "Bild"
                        : block.kind === "video"
                          ? "Video"
                          : "Link"}
                </span>
                  <span className="flex flex-wrap gap-2">
                    <button type="button" className="underline" onClick={() => moveBlock(index, -1)} disabled={index === 0}>
                      Hoch
                    </button>
                    <button type="button" className="underline" onClick={() => moveBlock(index, 1)} disabled={index === draft.blocks.length - 1}>
                      Runter
                    </button>
                    <button
                      type="button"
                      className="underline"
                      onClick={() => setDraft({ ...draft, blocks: draft.blocks.filter((_, itemIndex) => itemIndex !== index) })}
                    >
                      Entfernen
                    </button>
                  </span>
                </div>
                {block.kind === "heading" ? (
                  <input
                    value={block.text}
                    onChange={(event) => setBlock(index, { kind: "heading", text: event.target.value })}
                    className="min-h-11 w-full rounded-2xl border border-border px-3 text-sm"
                  />
                ) : null}
                {block.kind === "video" ? (
                  <input
                    value={block.href}
                    onChange={(event) => setBlock(index, { kind: "video", href: event.target.value })}
                    className="min-h-11 w-full rounded-2xl border border-border px-3 text-sm"
                  />
                ) : null}
                {block.kind === "text" ? (
                  <textarea
                    value={block.text}
                    rows={5}
                    onChange={(event) => setBlock(index, { kind: "text", text: event.target.value })}
                    className="w-full rounded-2xl border border-border px-3 py-2 text-sm"
                    placeholder="Absatz"
                  />
                ) : null}
                {block.kind === "image" ? (
                  <div className="grid gap-2">
                    <input
                      type="file"
                      accept="image/*"
                      className="text-sm"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (!file) return;
                        setStatus("Bild wird verkleinert …");
                        void uploadImage(file)
                          .then((uploaded) => {
                            setBlock(index, { ...block, url: uploaded.url });
                            setStatus(`${compressionNote(uploaded)} Beitrag noch speichern.`);
                          })
                          .catch((error: Error) => setStatus(error.message));
                      }}
                    />
                    <input
                      value={block.caption}
                      onChange={(event) => setBlock(index, { ...block, caption: event.target.value })}
                      placeholder="Bildunterschrift, optional"
                      className="min-h-11 rounded-2xl border border-border px-3 text-sm"
                    />
                    {block.url ? <img src={block.url} alt="" className="h-36 w-full rounded-2xl object-cover" /> : null}
                  </div>
                ) : null}
                {block.kind === "link" ? (
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      value={block.label}
                      onChange={(event) => setBlock(index, { ...block, label: event.target.value })}
                      placeholder="Beschriftung, z. B. Zur Beratung"
                      className="min-h-11 rounded-2xl border border-border px-3 text-sm"
                    />
                    <input
                      value={block.href}
                      onChange={(event) => setBlock(index, { ...block, href: event.target.value })}
                      placeholder="https://… oder /beratung"
                      className="min-h-11 rounded-2xl border border-border px-3 text-sm"
                    />
                  </div>
                ) : null}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="rounded-full border border-border px-4 py-2 text-sm"
              onClick={() => setDraft({ ...draft, blocks: [...draft.blocks, { kind: "heading", text: "" }] })}
            >
              + Überschrift
            </button>
            <button
              type="button"
              className="rounded-full border border-border px-4 py-2 text-sm"
              onClick={() => setDraft({ ...draft, blocks: [...draft.blocks, { kind: "text", text: "" }] })}
            >
              + Text
            </button>
            <button
              type="button"
              className="rounded-full border border-border px-4 py-2 text-sm"
              onClick={() => setDraft({ ...draft, blocks: [...draft.blocks, { kind: "video", href: "" }] })}
            >
              + Video
            </button>
            <button
              type="button"
              className="rounded-full border border-border px-4 py-2 text-sm"
              onClick={() => setDraft({ ...draft, blocks: [...draft.blocks, { kind: "image", url: "", caption: "" }] })}
            >
              + Bild
            </button>
            <button
              type="button"
              className="rounded-full border border-border px-4 py-2 text-sm"
              onClick={() => setDraft({ ...draft, blocks: [...draft.blocks, { kind: "link", label: "", href: "" }] })}
            >
              + Link
            </button>
          </div>

          <div className="flex gap-2">
            <button type="submit" disabled={busy} className="rounded-full bg-primary px-4 py-2 text-sm text-white disabled:opacity-50">
              Beitrag speichern
            </button>
            <button type="button" onClick={() => setDraft(empty())} className="rounded-full border border-border px-4 py-2 text-sm">
              Leeren
            </button>
          </div>
        </form>
    </section>
  );
}
