"use client";

import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";
import { Fold } from "@/components/fold";

const MAX_POINTS = 12;
const POINTS_TITLE = "Weitere Punkte";

export function AudiencePoints({
  index,
  title,
  points,
}: {
  index: number;
  title: string;
  points: string[];
}) {
  const cms = useCmsOptional();
  const titleKey = `home.audiences.${index}.points.title`;
  const countKey = `home.audiences.${index}.points.count`;
  const storedCount = Number(cms?.text(countKey, String(points.length)) ?? points.length);
  const count = Number.isFinite(storedCount) ? Math.min(MAX_POINTS, Math.max(0, Math.round(storedCount))) : points.length;
  const items = Array.from({ length: count }, (_, pointIndex) => {
    const fallback = points[pointIndex] ?? "Neuer Punkt.";
    return {
      key: `home.audiences.${index}.points.${pointIndex}`,
      value: cms?.text(`home.audiences.${index}.points.${pointIndex}`, fallback) ?? fallback,
      fallback,
    };
  }).filter((item) => cms?.editMode || !cms?.isFieldHidden(item.key));

  const titleField = (
    <EditableText
      cmsKey={titleKey}
      value={POINTS_TITLE}
      label={`${title} Weitere Punkte Titel`}
      as="span"
      className={cms?.editMode ? "text-sm font-medium" : undefined}
    />
  );

  const list = (
    <ul className="space-y-3 text-sm leading-relaxed text-foreground/80 text-start md:text-base">
      {items.map((item, pointIndex) => (
        <li key={item.key} className="grid gap-2">
          <EditableText
            cmsKey={item.key}
            value={item.fallback}
            label={`${title} Punkt ${pointIndex + 1}`}
            as="span"
            multiline
          />
          {cms?.editMode ? (
            <button
              type="button"
              className="justify-self-start rounded-full border border-border px-3 py-1 text-xs"
              onClick={() => {
                if (!cms) return;
                if (!window.confirm("Diesen Unterpunkt löschen?")) return;
                cms.hideField(item.key, `${title} Punkt ${pointIndex + 1}`);
              }}
            >
              Punkt löschen
            </button>
          ) : null}
        </li>
      ))}
      {cms?.editMode ? (
        <li>
          <button
            type="button"
            className="rounded-full border border-border px-3 py-1 text-sm"
            onClick={() => {
              if (!cms || count >= MAX_POINTS) return;
              const nextIndex = count;
              cms.setText(countKey, String(count + 1));
              cms.setText(`home.audiences.${index}.points.${nextIndex}`, "Neuer Punkt.");
              cms.restoreField(`home.audiences.${index}.points.${nextIndex}`);
            }}
          >
            + Punkt
          </button>
        </li>
      ) : null}
    </ul>
  );

  if (cms?.editMode) {
    return (
      <div className="mt-3">
        {titleField}
        {list}
      </div>
    );
  }

  if (cms?.isFieldHidden(titleKey) && items.length === 0) return null;

  return <Fold title={titleField}>{list}</Fold>;
}
