"use client";

import Link from "next/link";
import { EditableText } from "@/components/cms/editable-text";
import { EmbedConsent } from "@/components/cms/embed-consent";
import { RichText } from "@/components/cms/rich-text";
import { useCmsOptional } from "@/components/cms/content-provider";
import { listItems, type PageBlock } from "@/lib/cms/page-blocks";

function alignClass(block: PageBlock) {
  if (block.align === "center") return "mx-auto max-w-3xl text-center";
  if (block.align === "right") return "ml-auto max-w-3xl text-right";
  if (block.align === "full") return "w-full max-w-none";
  if (block.align === "left") return "mr-auto max-w-3xl text-left";
  return "max-w-5xl";
}

function InnerBlocks({ blocks, pageId }: { blocks: PageBlock[]; pageId: string }) {
  if (blocks.length === 0) return null;
  return (
    <div className="grid gap-3">
      {blocks
        .filter((child) => child && !child.hidden)
        .map((child) => (
          <div key={child.id} data-cms-block={child.id}>
            <BlockView block={child} pageId={pageId} />
          </div>
        ))}
    </div>
  );
}

export function BlockView({ block, pageId }: { block: PageBlock; pageId: string }) {
  const cms = useCmsOptional();
  const editing = Boolean(cms?.editMode);
  const prefix = `pages.${pageId}.${block.id}`;
  const innerBlocks = block.innerBlocks ?? [];
  const gallery = block.gallery ?? [];
  const tableRows = block.tableRows ?? [];
  const split = block.split ?? 50;
  const layout = block.layout ?? (block.type === "imageText" ? "imageLeft" : "stack");
  const columns = block.columns === 3 ? "md:grid-cols-3" : block.columns === 2 || layout === "split" ? undefined : "";
  const splitStyle =
    block.columns === 2 || layout === "split" ? { gridTemplateColumns: `${split}fr ${100 - split}fr` } : undefined;
  const background =
    block.background === "dark" || layout === "card"
      ? layout === "card" && block.background !== "dark"
        ? "bg-secondary"
        : "bg-neutral-900 text-white"
      : block.background === "muted"
        ? "bg-secondary"
        : "";
  const cardClass = layout === "card" || (block.background && block.background !== "white") ? "rounded-3xl p-4 md:p-6" : "";
  const showImage = Boolean(block.imageOn || block.type === "imageText" || block.type === "cover" || layout === "imageLeft" || layout === "imageRight");
  const imageRight = block.imageSide === "right" || layout === "imageRight";
  const typeStyle = {
    fontSize: block.fontSize || undefined,
    paddingTop: block.paddingY || undefined,
    paddingBottom: block.paddingY || undefined,
  };

  if (block.type === "separator") {
    return (
      <div className={alignClass(block)} style={typeStyle}>
        <hr className="border-border" />
      </div>
    );
  }
  if (block.type === "spacer") {
    return <div className={alignClass(block)} style={{ minHeight: block.paddingY || "48px" }} aria-hidden />;
  }
  if (block.type === "group") {
    return (
      <div className={`grid gap-3 rounded-3xl border border-dashed border-border p-3 ${background} ${alignClass(block)}`} style={typeStyle}>
        {block.heading ? (
          <EditableText cmsKey={`${prefix}.heading`} value={block.heading} label="Gruppenname" as="h2" className="font-display text-2xl font-medium tracking-[-0.03em]" />
        ) : null}
        {innerBlocks.length === 0 && editing ? <p className="text-sm text-muted-foreground">Leere Gruppe. Füge innen Blöcke ein.</p> : null}
        <InnerBlocks blocks={innerBlocks} pageId={pageId} />
      </div>
    );
  }
  if (block.type === "gallery") {
    const cols = block.columns === 2 ? "sm:grid-cols-2" : block.columns === 1 ? "" : "sm:grid-cols-2 lg:grid-cols-3";
    return (
      <div className={`grid gap-3 ${alignClass(block)}`} style={typeStyle}>
        {block.heading ? (
          <EditableText cmsKey={`${prefix}.heading`} value={block.heading} label="Galerie-Überschrift" as="h2" className="font-display text-2xl font-medium tracking-[-0.03em]" />
        ) : null}
        {gallery.length === 0 ? (
          editing ? <p className="rounded-2xl bg-secondary px-4 py-6 text-sm text-muted-foreground">Noch keine Bilder. Wähle nur vorhandene Bestands- oder Mediathek-Bilder.</p> : null
        ) : (
          <div className={`grid gap-3 ${cols}`}>
            {gallery.map((item) => (
              <figure key={item.url} className="overflow-hidden rounded-3xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.url} alt={item.alt} className="h-48 w-full object-cover" />
                {item.alt ? <figcaption className="mt-2 text-sm text-muted-foreground">{item.alt}</figcaption> : null}
              </figure>
            ))}
          </div>
        )}
      </div>
    );
  }
  if (block.type === "table") {
    return (
      <div className={`grid gap-3 overflow-x-auto ${alignClass(block)}`} style={typeStyle}>
        {block.heading ? (
          <EditableText cmsKey={`${prefix}.heading`} value={block.heading} label="Tabellen-Überschrift" as="h2" className="font-display text-2xl font-medium tracking-[-0.03em]" />
        ) : null}
        <table className="w-full min-w-[20rem] border-collapse text-left text-sm">
          <tbody>
            {(tableRows.length > 0 ? tableRows : [[""]]).map((row, rowIndex) => (
              <tr key={`row-${rowIndex}`} className="border-b border-border">
                {row.map((cell, cellIndex) => (
                  <td key={`cell-${rowIndex}-${cellIndex}`} className="px-3 py-2 align-top">
                    {cell || (editing ? "…" : "")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  if (block.type === "embed") {
    return (
      <div className={`grid gap-3 ${alignClass(block)}`} style={typeStyle}>
        {block.heading ? (
          <EditableText cmsKey={`${prefix}.heading`} value={block.heading} label="Einbettungstitel" as="h2" className="font-display text-2xl font-medium tracking-[-0.03em]" />
        ) : null}
        <EmbedConsent href={block.href} approved={cms?.studio.approvedEmbeds ?? []} title={block.heading || block.label} />
      </div>
    );
  }
  if (block.type === "cover") {
    return (
      <div className={`relative overflow-hidden rounded-3xl ${alignClass(block)}`} style={typeStyle}>
        {block.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={block.image} alt={block.imageAlt} className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="absolute inset-0 bg-neutral-900" />
        )}
        <div className="relative grid min-h-64 content-end gap-3 bg-black/45 p-6 text-white md:min-h-80 md:p-10">
          <EditableText cmsKey={`${prefix}.heading`} value={block.heading} label="Cover-Überschrift" as="h2" className="font-display text-3xl font-medium tracking-[-0.03em]" />
          <EditableText cmsKey={`${prefix}.text`} value={block.text} label="Cover-Text" as="p" multiline className="max-w-2xl text-base leading-relaxed" />
          <InnerBlocks blocks={innerBlocks} pageId={pageId} />
        </div>
      </div>
    );
  }
  if (block.type === "quote") {
    return (
      <blockquote className={`border-l border-border pl-4 ${alignClass(block)}`} style={typeStyle}>
        <EditableText cmsKey={`${prefix}.text`} value={block.text} label="Hinweis" as="p" multiline className="text-base leading-relaxed" />
      </blockquote>
    );
  }
  if (block.type === "list") {
    const items = listItems(block.text);
    return (
      <div className={`grid gap-3 ${cardClass} ${background} ${alignClass(block)}`} style={typeStyle}>
        {block.heading ? (
          <EditableText cmsKey={`${prefix}.heading`} value={block.heading} label="Überschrift" as="h2" className="font-display text-2xl font-medium tracking-[-0.03em]" />
        ) : null}
        {editing ? (
          <EditableText cmsKey={`${prefix}.text`} value={block.text} label="Liste" as="p" multiline className="text-base leading-relaxed" />
        ) : (
          <ul className="grid list-disc gap-2 pl-5 text-base leading-relaxed">
            {items.map((item, index) => (
              <li key={`${index}-${item}`} className="whitespace-pre-wrap">
                <RichText value={item} />
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }
  if (block.type === "headingText") {
    return (
      <div className={`grid gap-3 ${columns ?? ""} ${background} ${cardClass} ${alignClass(block)}`} style={{ ...splitStyle, ...typeStyle }}>
        <EditableText cmsKey={`${prefix}.heading`} value={block.heading} label="Überschrift" as="h2" className="font-display text-2xl font-medium tracking-[-0.03em]" />
        <EditableText cmsKey={`${prefix}.text`} value={block.text} label="Text" as="p" multiline className="text-base leading-relaxed" />
      </div>
    );
  }
  if (block.type === "imageText" || showImage) {
    const imageNode = block.image ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={block.image} alt={block.imageAlt} className="max-h-72 w-full rounded-3xl object-cover object-top" />
    ) : editing ? (
      <div className="flex min-h-40 items-center justify-center rounded-3xl bg-secondary text-sm text-muted-foreground">Kein Bild</div>
    ) : null;
    const textNode = (
      <div className="grid gap-3">
        {block.heading ? (
          <EditableText cmsKey={`${prefix}.heading`} value={block.heading} label="Überschrift" as="h2" className="font-display text-2xl font-medium tracking-[-0.03em]" />
        ) : null}
        <EditableText cmsKey={`${prefix}.text`} value={block.text} label="Text" as="p" multiline className="text-base leading-relaxed" />
      </div>
    );
    return (
      <div
        className={`grid gap-4 ${block.columns === 1 && layout !== "imageLeft" && layout !== "imageRight" && !showImage ? "" : "md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]"} md:items-start ${background} ${cardClass} ${alignClass(block)}`}
        style={typeStyle}
      >
        {imageRight ? (
          <>
            {textNode}
            {imageNode}
          </>
        ) : (
          <>
            {imageNode}
            {textNode}
          </>
        )}
      </div>
    );
  }
  if (block.type === "faqLink") {
    const href = block.href || "/kontakt";
    const external = href.startsWith("http");
    const style = block.buttonStyle ?? "link";
    const color = block.buttonColor || "#0A0A0A";
    const radius = block.buttonRadius || "999px";
    const ctaClass =
      style === "solid"
        ? "mt-3 inline-flex min-h-11 items-center px-5 text-sm text-white"
        : style === "outline"
          ? "mt-3 inline-flex min-h-11 items-center border px-5 text-sm"
          : "mt-3 inline-flex min-h-11 items-center text-sm underline";
    const ctaStyle =
      style === "solid"
        ? { backgroundColor: color, borderRadius: radius }
        : style === "outline"
          ? { color, borderColor: color, borderRadius: radius }
          : { color, borderRadius: radius };
    const labelHidden = Boolean(cms?.isFieldHidden(`${prefix}.label`));
    const label = (
      <EditableText cmsKey={`${prefix}.label`} value={block.label || "Mehr erfahren"} label="Button-Text" as="span" />
    );
    return (
      <div className={`border-y border-border py-4 ${alignClass(block)}`} style={typeStyle}>
        <EditableText cmsKey={`${prefix}.question`} value={block.question} label="Frage" as="h3" className="font-medium" />
        <EditableText cmsKey={`${prefix}.answer`} value={block.answer} label="Antwort" as="p" multiline className="mt-2 text-sm leading-relaxed text-muted-foreground" />
        {labelHidden && !editing ? null : external ? (
          <a href={href} className={ctaClass} style={ctaStyle} rel="noopener noreferrer">
            {label}
          </a>
        ) : (
          <Link href={href} className={ctaClass} style={ctaStyle}>
            {label}
          </Link>
        )}
      </div>
    );
  }
  return (
    <div className={`grid gap-3 ${layout === "split" ? "md:grid-cols-2" : ""} ${background} ${cardClass} ${alignClass(block)}`} style={{ ...splitStyle, ...typeStyle }}>
      {block.heading ? (
        <EditableText cmsKey={`${prefix}.heading`} value={block.heading} label="Überschrift" as="h2" className="font-display text-2xl font-medium tracking-[-0.03em]" />
      ) : null}
      <EditableText
        cmsKey={`${prefix}.text`}
        value={block.text}
        label="Text"
        as="p"
        multiline
        className={`text-base leading-relaxed ${layout === "split" ? "md:col-span-2 md:columns-2 md:gap-8" : ""}`}
      />
    </div>
  );
}
