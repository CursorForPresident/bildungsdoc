"use client";

import { useState } from "react";

export function SharePage() {
  const [note, setNote] = useState("");

  async function share() {
    const url = window.location.href;
    const title = document.title;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setNote("Link kopiert.");
    } catch {
      setNote("");
    }
  }

  return (
    <span className="inline-flex min-h-9 items-center gap-2">
      <button type="button" onClick={() => void share()} className="inline-flex min-h-9 items-center text-sm text-foreground/80">
        Teile diese Seite
      </button>
      {note ? <span className="text-xs text-muted-foreground">{note}</span> : null}
    </span>
  );
}
