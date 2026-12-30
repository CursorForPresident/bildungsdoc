"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { BlockView } from "@/components/cms/block-view";
import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";
import {
  collectBlockEmbedValues,
  pageIdFromPath,
  resolveSyncedBlocks,
  walkBlocks,
  type PageBlock,
} from "@/lib/cms/page-blocks";
import { collectUnapprovedEmbeds } from "@/lib/cms/gdpr";
import { readingTimeMinutes, tocFromHeadings } from "@/lib/cms/reading";

const PageBlocksEditor = dynamic(() => import("@/components/cms/page-blocks-editor").then((mod) => mod.PageBlocksEditor), {
  ssr: false,
});

const PUBLIC_TEST_STUB = /Startseiten-Abschnitt|Neuer Block auf der Startseite|CMS Pruefung Blocktext/i;

function isPublicTestStub(block: PageBlock) {
  return PUBLIC_TEST_STUB.test(`${block.heading} ${block.text} ${block.question} ${block.answer}`);
}

function liveBlock(
  block: PageBlock,
  pageId: string,
  text: ((key: string, fallback: string) => string) | undefined,
): PageBlock {
  const prefix = `pages.${pageId}.${block.id}`;
  return {
    ...block,
    heading: text?.(`${prefix}.heading`, block.heading) ?? block.heading,
    text: text?.(`${prefix}.text`, block.text) ?? block.text,
    question: text?.(`${prefix}.question`, block.question) ?? block.question,
    answer: text?.(`${prefix}.answer`, block.answer) ?? block.answer,
    label: text?.(`${prefix}.label`, block.label) ?? block.label,
    href: text?.(`${prefix}.href`, block.href) ?? block.href,
    imageAlt: text?.(`${prefix}.imageAlt`, block.imageAlt) ?? block.imageAlt,
    innerBlocks: (block.innerBlocks ?? []).map((child) => liveBlock(child, pageId, text)),
  };
}

export function PageBlocks({ pageId: forcedId }: { pageId?: string }) {
  const pathname = usePathname() || "/";
  const pageId = forcedId || pageIdFromPath(pathname);
  const cms = useCmsOptional();
  const storedBlocks = resolveSyncedBlocks(cms?.pageBlocks(pageId) ?? [], cms?.studio.patterns ?? []);
  const editing = Boolean(cms?.editMode);
  const blocks = editing ? storedBlocks : storedBlocks.filter((block) => !block.hidden && !isPublicTestStub(block));

  if (editing) {
    if (storedBlocks.length === 0) return null;
    return <PageBlocksEditor pageId={pageId} />;
  }
  if (blocks.length === 0) return null;

  const headings: string[] = [];
  const reading: string[] = [];
  walkBlocks(blocks, (block) => {
    if (block.heading || block.question) headings.push(block.heading || block.question);
    reading.push(`${block.heading} ${block.text} ${block.answer}`);
  });
  const toc = tocFromHeadings(headings);
  const minutes = readingTimeMinutes(reading.join(" "));
  const embeds = collectUnapprovedEmbeds(collectBlockEmbedValues(blocks), cms?.studio.approvedEmbeds ?? []);

  return (
    <section className="section-wrap pb-16" aria-label="Weitere Abschnitte" data-cms-section="page-blocks">
      <p className="mb-4 text-sm text-muted-foreground">
        <EditableText cmsKey="blocks.readingPrefix" value="Lesezeit ca." label="Abschnitte Lesezeit Präfix" as="span" /> {minutes}{" "}
        <EditableText cmsKey="blocks.readingSuffix" value="Min." label="Abschnitte Lesezeit Einheit" as="span" />
      </p>
      {toc.length > 1 ? (
        <nav className="mb-6 max-w-3xl rounded-3xl border border-border p-4" aria-label="Inhalt">
          <EditableText cmsKey="blocks.toc" value="Inhalt" label="Abschnitte Inhalt" as="p" className="text-sm font-medium" />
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
          <EditableText cmsKey="blocks.embedNotice" value="DSGVO-Hinweis: Diese Seite enthält Einbettungen" label="Abschnitte DSGVO Hinweis" as="span" /> ({embeds.join(", ")}).{" "}
          <EditableText cmsKey="blocks.embedNoticeTail" value="Bitte nur freigegebene Dienste verwenden." label="Abschnitte DSGVO Hinweis Schluss" as="span" />
        </p>
      ) : null}
      <div className="relative grid max-w-5xl gap-8">
        {blocks.map((block) => {
          const live = liveBlock(block, pageId, cms?.text);
          const headingId = toc.find((item) => item.text === (live.heading || live.question))?.id;
          return (
            <article key={block.id} id={live.htmlId || headingId} data-cms-block={block.id} className={`relative grid gap-3 ${live.cssClass}`.trim()}>
              <BlockView block={live} pageId={pageId} />
            </article>
          );
        })}
      </div>
    </section>
  );
}
