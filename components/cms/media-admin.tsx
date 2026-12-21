"use client";

import { useState } from "react";
import { compressionNote, uploadImageFile } from "@/components/cms/upload-file";

export function MediaAdmin() {
  const [preview, setPreview] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <section className="mt-8 rounded-3xl border border-border p-5">
      <h2 className="text-lg font-medium">Bild hochladen</h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Die Datei wird vor dem Speichern verkleinert. Danach steht die Adresse bereit, um sie am Bild auf der Website einzusetzen.
      </p>
      <label className="mt-4 inline-flex min-h-11 cursor-pointer items-center rounded-full border border-border px-4 text-sm">
        Datei wählen
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          disabled={busy}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            setBusy(true);
            setStatus("Bild wird verkleinert …");
            void uploadImageFile(file)
              .then((uploaded) => {
                setPreview(uploaded.url);
                setStatus(`${compressionNote(uploaded)} Adresse: ${uploaded.url}`);
              })
              .catch((error: Error) => setStatus(error.message))
              .finally(() => setBusy(false));
          }}
        />
      </label>
      {preview ? (
        <img src={preview} alt="Vorschau des hochgeladenen Bildes" className="mt-4 max-h-64 rounded-3xl object-cover" />
      ) : null}
      {status ? (
        <p className="mt-3 text-sm leading-relaxed" role="status">
          {status}
        </p>
      ) : null}
    </section>
  );
}
