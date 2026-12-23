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
    <span className="inline-flex min-h-11 items-center gap-2 md:min-h-9">
      <button type="button" onClick={() => void share()} className="inline-flex min-h-11 items-center text-[13px] text-foreground/80 md:min-h-9 md:text-sm">
        Teile diese Seite
      </button>
      {note ? <span className="text-xs text-muted-foreground">{note}</span> : null}
    </span>
  );
}
