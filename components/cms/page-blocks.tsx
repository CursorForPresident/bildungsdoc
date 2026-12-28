"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";
import { pageIdFromPath, type PageBlock } from "@/lib/cms/page-blocks";
import { collectUnapprovedEmbeds } from "@/lib/cms/gdpr";
import { readingTimeMinutes, tocFromHeadings } from "@/lib/cms/reading";

const PageBlocksEditor = dynamic(() => import("@/components/cms/page-blocks-editor").then((mod) => mod.PageBlocksEditor), {
  ssr: false,
});

const PUBLIC_TEST_STUB = /Startseiten-Abschnitt|Neuer Block auf der Startseite|CMS Pruefung Blocktext/i;

function isPublicTestStub(block: PageBlock) {
  return PUBLIC_TEST_STUB.test(`${block.heading} ${block.text} ${block.question} ${block.answer}`);
}

function BlockView({ block, pageId }: { block: PageBlock; pageId: string }) {
  const prefix = `pages.${pageId}.${block.id}`;
  const split = block.split ?? 50;
  const columns = block.columns === 3 ? "md:grid-cols-3" : block.columns === 2 ? undefined : "";
  const splitStyle = block.columns === 2 ? { gridTemplateColumns: `${split}fr ${100 - split}fr` } : undefined;
  const background =
    block.background === "dark" ? "bg-neutral-900 text-white" : block.background === "muted" ? "bg-secondary" : "";
  if (block.type === "quote") {
    return (
      <blockquote className="border-l border-border pl-4">
        <EditableText cmsKey={`${prefix}.text`} value={block.text} label="Hinweis" as="p" multiline className="text-base leading-relaxed" />
      </blockquote>
    );
  }
  if (block.type === "headingText") {
    return (
      <div className={`grid gap-3 ${columns ?? ""} ${background} ${block.background && block.background !== "white" ? "rounded-3xl p-4" : ""}`} style={splitStyle}>
        <EditableText cmsKey={`${prefix}.heading`} value={block.heading} label="Überschrift" as="h2" className="font-display text-2xl font-medium tracking-[-0.03em]" />
        <EditableText cmsKey={`${prefix}.text`} value={block.text} label="Text" as="p" multiline className="text-base leading-relaxed" />
      </div>
    );
  }
  if (block.type === "imageText") {
    return (
      <div className={`grid gap-4 ${block.columns === 1 ? "" : "md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]"} md:items-start`}>
        {block.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={block.image} alt={block.imageAlt} className="max-h-72 w-full rounded-3xl object-cover object-top" />
        ) : (
          <div className="flex min-h-40 items-center justify-center rounded-3xl bg-secondary text-sm text-muted-foreground">Kein Bild</div>
        )}
        <div className="grid gap-3">
          <EditableText cmsKey={`${prefix}.heading`} value={block.heading} label="Überschrift" as="h2" className="font-display text-2xl font-medium tracking-[-0.03em]" />
          <EditableText cmsKey={`${prefix}.text`} value={block.text} label="Text" as="p" multiline className="text-base leading-relaxed" />
        </div>
      </div>
    );
  }
  if (block.type === "faqLink") {
    const href = block.href || "/kontakt";
    const external = href.startsWith("http");
    return (
      <div className="border-y border-border py-4">
        <EditableText cmsKey={`${prefix}.question`} value={block.question} label="Frage" as="h3" className="font-medium" />
        <EditableText cmsKey={`${prefix}.answer`} value={block.answer} label="Antwort" as="p" multiline className="mt-2 text-sm leading-relaxed text-muted-foreground" />
        {external ? (
          <a href={href} className="mt-3 inline-flex min-h-11 items-center text-sm underline" rel="noopener noreferrer">
            {block.label || "Mehr erfahren"}
          </a>
        ) : (
          <Link href={href} className="mt-3 inline-flex min-h-11 items-center text-sm underline">
            {block.label || "Mehr erfahren"}
          </Link>
        )}
      </div>
    );
  }
  return <EditableText cmsKey={`${prefix}.text`} value={block.text} label="Text" as="p" multiline className="text-base leading-relaxed" />;
}

export function PageBlocks({ pageId: forcedId }: { pageId?: string }) {
  const pathname = usePathname() || "/";
  const pageId = forcedId || pageIdFromPath(pathname);
  const cms = useCmsOptional();
  const storedBlocks = cms?.pageBlocks(pageId) ?? [];
  const editing = Boolean(cms?.isAdmin && cms.editMode);
  const blocks = editing ? storedBlocks : storedBlocks.filter((block) => !block.hidden && !isPublicTestStub(block));

  if (editing) return <PageBlocksEditor pageId={pageId} />;
  if (blocks.length === 0) return null;
  if (blocks.every((block) => block.hidden || isPublicTestStub(block) || !(block.heading.trim() || block.text.trim() || block.image || block.question.trim() || block.answer.trim()))) {
    return null;
  }

  const headings = blocks.map((block) => block.heading || block.question).filter(Boolean);
  const toc = tocFromHeadings(headings);
  const minutes = readingTimeMinutes(blocks.map((block) => `${block.heading} ${block.text} ${block.answer}`).join(" "));
  const embeds = collectUnapprovedEmbeds(
    blocks.flatMap((block) => [block.text, block.href, block.answer]),
    cms?.studio.approvedEmbeds ?? [],
  );

  return (
    <section className="section-wrap pb-16" aria-label="Weitere Abschnitte">
      <p className="mb-4 text-sm text-muted-foreground">Lesezeit ca. {minutes} Min.</p>
      {toc.length > 1 ? (
        <nav className="mb-6 max-w-3xl rounded-3xl border border-border p-4" aria-label="Inhalt">
          <p className="text-sm font-medium">Inhalt</p>
          <ol className="mt-2 grid gap-1 text-sm">
            {toc.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`} className="underline">
                  {item.text}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      ) : null}
      {embeds.length > 0 ? (
        <p className="mb-4 max-w-3xl rounded-2xl border border-border bg-secondary px-4 py-3 text-sm">
          DSGVO-Hinweis: Diese Seite enthält Einbettungen ({embeds.join(", ")}). Bitte nur freigegebene Dienste verwenden.
        </p>
      ) : null}
      <div className="relative grid max-w-5xl gap-8">
        {blocks.map((block) => {
          const prefix = `pages.${pageId}.${block.id}`;
          const live: PageBlock = {
            ...block,
            heading: cms?.text(`${prefix}.heading`, block.heading) ?? block.heading,
            text: cms?.text(`${prefix}.text`, block.text) ?? block.text,
            question: cms?.text(`${prefix}.question`, block.question) ?? block.question,
            answer: cms?.text(`${prefix}.answer`, block.answer) ?? block.answer,
            label: cms?.text(`${prefix}.label`, block.label) ?? block.label,
            href: cms?.text(`${prefix}.href`, block.href) ?? block.href,
            imageAlt: cms?.text(`${prefix}.imageAlt`, block.imageAlt) ?? block.imageAlt,
          };
          const headingId = toc.find((item) => item.text === (live.heading || live.question))?.id;
          return (
            <article key={block.id} id={headingId} className="relative grid gap-3">
              <BlockView block={live} pageId={pageId} />
            </article>
          );
        })}
      </div>
    </section>
  );
}
