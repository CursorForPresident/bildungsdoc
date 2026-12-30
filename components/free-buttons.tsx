"use client";

import { EditableCta } from "@/components/cms/editable-cta";
import { useCmsOptional } from "@/components/cms/content-provider";

const MAX_BUTTONS = 8;

function readOrder(raw: string, count: number) {
  const parsed = raw
    .split(",")
    .map((item) => Number.parseInt(item, 10))
    .filter((item) => Number.isInteger(item) && item >= 0 && item < count);
  const seen = new Set<number>();
  const order = parsed.filter((item) => {
    if (seen.has(item)) return false;
    seen.add(item);
    return true;
  });
  for (let index = 0; index < count; index += 1) {
    if (!seen.has(index)) order.push(index);
  }
  return order;
}

export function FreeButtons({ prefix }: { prefix: string }) {
  const cms = useCmsOptional();
  const count = Math.min(MAX_BUTTONS, Math.max(0, Number.parseInt(cms?.text(`${prefix}.buttons.count`, "0") ?? "0", 10) || 0));
  const order = readOrder(cms?.text(`${prefix}.buttons.order`, "") ?? "", count);
  const editing = Boolean(cms?.editMode);

  if (!editing && count === 0) return null;

  function writeCount(next: number) {
    cms?.setText(`${prefix}.buttons.count`, String(Math.min(MAX_BUTTONS, Math.max(0, next))));
  }

  function writeOrder(next: number[]) {
    cms?.setText(`${prefix}.buttons.order`, next.join(","));
  }

  function addButton(from?: number) {
    if (!cms || count >= MAX_BUTTONS) return;
    const nextIndex = count;
    const label = from === undefined ? "Mehr erfahren" : cms.text(`${prefix}.buttons.${from}.label`, "Mehr erfahren");
    const href = from === undefined ? "/kontakt" : cms.text(`${prefix}.buttons.${from}.href`, "/kontakt");
    cms.setText(`${prefix}.buttons.${nextIndex}.label`, label);
    cms.setText(`${prefix}.buttons.${nextIndex}.href`, href);
    writeCount(count + 1);
    writeOrder([...order, nextIndex]);
    cms.setToast(from === undefined ? "Textbutton angelegt." : "Textbutton dupliziert.");
  }

  function moveButton(slot: number, direction: -1 | 1) {
    const next = [...order];
    const target = slot + direction;
    if (target < 0 || target >= next.length) return;
    const current = next[slot];
    next[slot] = next[target];
    next[target] = current;
    writeOrder(next);
  }

  return (
    <div className="mt-6 flex flex-wrap items-start gap-3" data-cms-section="free-buttons">
      {order.map((index, slot) => {
        const key = `${prefix}.buttons.${index}.label`;
        if (cms?.isFieldHidden(key) && !editing) return null;
        return (
          <div key={key} className="inline-flex max-w-full flex-col gap-1">
            <EditableCta
              cmsKey={key}
              href={cms?.text(`${prefix}.buttons.${index}.href`, "/kontakt") ?? "/kontakt"}
              label="Mehr erfahren"
              className="btn-glass"
            />
            {editing ? (
              <span className="flex flex-wrap gap-1">
                <button type="button" className="rounded-full border border-border px-2 py-1 text-[11px]" onClick={() => moveButton(slot, -1)} disabled={slot === 0}>
                  Nach links
                </button>
                <button type="button" className="rounded-full border border-border px-2 py-1 text-[11px]" onClick={() => moveButton(slot, 1)} disabled={slot === order.length - 1}>
                  Nach rechts
                </button>
                <button type="button" className="rounded-full border border-border px-2 py-1 text-[11px]" onClick={() => addButton(index)}>
                  Duplizieren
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
