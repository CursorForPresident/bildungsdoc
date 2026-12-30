"use client";

import { useState } from "react";
import { MediaPicker } from "@/components/cms/media-picker";
import { uploadImageFile } from "@/components/cms/upload-file";
import { BLOCK_LAYOUTS, newBlockId, textBlockFromLayout, type BlockLayout, type PageBlock } from "@/lib/cms/page-blocks";

const LAYOUT_LABEL: Record<BlockLayout, string> = {
  stack: "1-spaltig",
  split: "2-spaltig",
  imageLeft: "Text + Bild links",
  imageRight: "Text + Bild rechts",
  card: "Karte",
};

export function TextFieldCreate({
  onCreate,
  onCancel,
}: {
  onCreate: (block: PageBlock) => void;
  onCancel: () => void;
}) {
  const [layout, setLayout] = useState<BlockLayout>("stack");
  const [imageOn, setImageOn] = useState(false);
  const [image, setImage] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [busy, setBusy] = useState(false);
  const wantsImage = imageOn || layout === "imageLeft" || layout === "imageRight";

  return (
    <div className="grid gap-3 rounded-3xl border border-border p-4">
      <p className="text-sm font-medium">Neues Textfeld</p>
      <fieldset className="grid gap-2">
        <legend className="text-sm">Layout</legend>
        <div className="flex flex-wrap gap-2">
          {BLOCK_LAYOUTS.map((item) => (
            <button
              key={item}
              type="button"
              className={`rounded-full border px-3 py-1 text-sm ${layout === item ? "border-primary bg-primary text-white" : "border-border"}`}
              onClick={() => {
                setLayout(item);
                if (item === "imageLeft" || item === "imageRight") setImageOn(true);
              }}
            >
              {LAYOUT_LABEL[item]}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="flex min-h-11 items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={wantsImage}
          onChange={(event) => {
            setImageOn(event.target.checked);
            if (!event.target.checked && (layout === "imageLeft" || layout === "imageRight")) setLayout("stack");
          }}
        />
        Bild anzeigen
      </label>
      {wantsImage ? (
        <div className="grid gap-2">
          <label className="grid gap-2 text-sm">
            Bild
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="text-sm"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                setBusy(true);
                void uploadImageFile(file)
                  .then((uploaded) => setImage(uploaded.url))
                  .finally(() => setBusy(false));
              }}
            />
          </label>
          <MediaPicker onPick={(url) => setImage(url)} />
          <label className="grid gap-1 text-sm">
            Alt-Text
            <input
              value={imageAlt}
              onChange={(event) => setImageAlt(event.target.value)}
              className="min-h-11 rounded-2xl border border-border px-3 text-sm"
            />
          </label>
          {busy ? <p className="text-sm text-muted-foreground">Bild wird übernommen …</p> : null}
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt={imageAlt} className="max-h-32 w-full max-w-xs rounded-2xl object-cover object-top" />
          ) : null}
        </div>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="inline-flex min-h-11 items-center rounded-full border border-primary bg-primary px-4 text-sm text-white"
          onClick={() => onCreate(textBlockFromLayout(newBlockId(), layout, wantsImage, image, imageAlt))}
        >
          Textfeld einfügen
        </button>
        <button type="button" className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm" onClick={onCancel}>
          Abbrechen
        </button>
      </div>
    </div>
  );
}
