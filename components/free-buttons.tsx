"use client";

import Link from "next/link";
import { useState } from "react";
import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";

const MAX_BUTTONS = 8;

function readOrder(raw: string, count: number, hidden: (slot: number) => boolean) {
  const parsed = raw
    .split(",")
    .map((item) => Number.parseInt(item, 10))
    .filter((item) => Number.isInteger(item) && item >= 0 && item < count);
  const seen = new Set<number>();
  const order = parsed.filter((item) => {
    if (seen.has(item) || hidden(item)) return false;
    seen.add(item);
    return true;
  });
  for (let index = 0; index < count; index += 1) {
    if (!seen.has(index) && !hidden(index)) order.push(index);
  }
  return order;
}

export function FreeButtons({ prefix }: { prefix: string }) {
  const cms = useCmsOptional();
  const count = Math.min(MAX_BUTTONS, Math.max(0, Number.parseInt(cms?.text(`${prefix}.buttons.count`, "0") ?? "0", 10) || 0));
  const order = readOrder(cms?.text(`${prefix}.buttons.order`, "") ?? "", count, (slot) => Boolean(cms?.isFieldHidden(`${prefix}.buttons.${slot}.label`)));
  const editing = Boolean(cms?.isAdmin && cms.editMode);
  const [dragFrom, setDragFrom] = useState<number | null>(null);

  if (!editing && count === 0) return null;

  function writeCount(next: number) {
    cms?.setText(`${prefix}.buttons.count`, String(Math.min(MAX_BUTTONS, Math.max(0, next))));
  }

  function writeOrder(next: number[]) {
    cms?.setText(`${prefix}.buttons.order`, next.join(","));
  }

  function addButton(from?: number) {
    if (!cms || count >= MAX_BUTTONS) return;
    const label = from === undefined ? "Mehr erfahren" : cms.text(`${prefix}.buttons.${from}.label`, "Mehr erfahren");
    const href = from === undefined ? "/kontakt" : cms.text(`${prefix}.buttons.${from}.href`, "/kontakt");
    cms.setText(`${prefix}.buttons.${count}.label`, label);
    cms.setText(`${prefix}.buttons.${count}.href`, href);
    writeCount(count + 1);
    writeOrder([...order, count]);
    cms.setToast(from === undefined ? "Textbutton angelegt." : "Textbutton dupliziert.");
  }

  function move(from: number, to: number) {
    if (to < 0 || to >= order.length || from === to) return;
    const next = [...order];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    writeOrder(next);
  }

  function remove(position: number) {
    if (!cms) return;
    const nextOrder = order.filter((_, index) => index !== position);
    const removed = order[position];
    cms.hideField(`${prefix}.buttons.${removed}.label`, "Textbutton");
    writeOrder(nextOrder);
    cms.setToast("Textbutton gelöscht.");
  }

  return (
    <div className="mt-6 flex flex-wrap items-start gap-3" data-cms-section="free-buttons">
      {order.map((slot, position) => {
        const labelKey = `${prefix}.buttons.${slot}.label`;
        const href = cms?.text(`${prefix}.buttons.${slot}.href`, "/kontakt") ?? "/kontakt";
        const label = cms?.text(labelKey, "Mehr erfahren") ?? "Mehr erfahren";
        if (cms?.isFieldHidden(labelKey) && !editing) return null;
        return (
          <div
            key={labelKey}
            className="inline-flex max-w-full flex-col gap-1"
            draggable={editing}
            onDragStart={() => setDragFrom(position)}
            onDragOver={(event) => {
              if (!editing) return;
              event.preventDefault();
            }}
            onDrop={() => {
              if (dragFrom === null) return;
              move(dragFrom, position);
              setDragFrom(null);
            }}
          >
            <Link href={href || "/kontakt"} className="btn-glass">
              <EditableText cmsKey={labelKey} value={label} label="Textbutton" as="span" />
            </Link>
            {editing ? (
              <span className="flex flex-wrap gap-1">
                <button type="button" className="rounded-full border border-border px-2 py-1 text-[11px]" onClick={() => move(position, position - 1)} disabled={position === 0}>
                  Hoch
                </button>
                <button type="button" className="rounded-full border border-border px-2 py-1 text-[11px]" onClick={() => move(position, position + 1)} disabled={position === order.length - 1}>
                  Runter
                </button>
                <button type="button" className="rounded-full border border-border px-2 py-1 text-[11px]" onClick={() => addButton(slot)}>
                  Duplizieren
                </button>
                <button type="button" className="rounded-full border border-border px-2 py-1 text-[11px]" onClick={() => remove(position)}>
                  Löschen
                </button>
              </span>
            ) : null}
          </div>
        );
      })}
      {editing ? (
        <button type="button" className="rounded-full border border-border px-3 py-2 text-sm" onClick={() => addButton()} disabled={count >= MAX_BUTTONS}>
          Textbutton hinzufügen
        </button>
      ) : null}
    </div>
  );
}
