import fs from "node:fs";

const file = "app/globals.css";
const css = fs.readFileSync(file, "utf8");
const marker = "@layer base {";
const index = css.indexOf(marker);
if (index < 0) throw new Error("marker missing");

const tail = `@layer base {
  * {
    @apply border-border outline-ring/50;
  }

  html {
    -webkit-tap-highlight-color: transparent;
    -webkit-text-size-adjust: 100%;
    scroll-behavior: smooth;
  }

  body {
    @apply bg-background text-foreground antialiased;
    overflow-x: clip;
    font-size: 1.0625rem;
    line-height: 1.6;
    text-wrap: pretty;
  }

  input,
  textarea,
  select {
    font-size: 16px;
  }

  button,
  a,
  [role="button"] {
    touch-action: manipulation;
  }

  button,
  [role="button"] {
    user-select: none;
    -webkit-user-select: none;
  }

  ::selection {
    background: #0a0a0a;
    color: #fff;
  }

  @media (prefers-reduced-motion: reduce) {
    html {
      scroll-behavior: auto;
    }
  }
}

.section-wrap {
  width: min(1440px, 100%);
  margin-inline: auto;
  padding-inline: 1.25rem;
}

@media (min-width: 390px) {
  .section-wrap {
    padding-inline: 1.25rem;
  }
}

@media (min-width: 768px) {
  .section-wrap {
    padding-inline: 2.5rem;
  }
}

@media (min-width: 1024px) {
  .section-wrap {
    padding-inline: 4rem;
  }
}

@media (min-width: 1440px) {
  .section-wrap {
    padding-inline: 5rem;
  }
}

.display {
  font-family: var(--font-display), Georgia, serif;
  font-size: clamp(2.6rem, 8vw, 6.75rem);
  line-height: 0.95;
  letter-spacing: -0.03em;
  font-weight: 450;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  min-width: 44px;
  padding: 0.7rem 1.15rem;
  border-radius: 999px;
  font-size: 0.95rem;
  line-height: 1.25;
  font-weight: 560;
  text-align: center;
  transition:
    transform 160ms var(--ease-out),
    background-color 160ms var(--ease-out),
    color 160ms var(--ease-out);
}

.btn:active {
  transform: scale(0.97);
}

.btn-solid {
  background: #0a0a0a;
  color: #fff;
}

.btn-light {
  background: #fff;
  color: #0a0a0a;
}

.btn-ghost {
  background: transparent;
  color: inherit;
}

@media (hover: hover) and (pointer: fine) {
  .btn-solid:hover {
    background: #262626;
  }

  .btn-light:hover {
    background: #f5f5f5;
  }

  .card-media {
    transition: transform 200ms var(--ease-out);
  }

  .group:hover .card-media {
    transform: scale(1.03);
  }
}

.drawer-panel {
  transform: translateX(100%);
  transition: transform 320ms var(--ease-drawer);
}

.drawer-panel[data-open="true"] {
  transform: translateX(0);
}

.drawer-backdrop {
  opacity: 0;
  transition: opacity 250ms var(--ease-out);
}

.drawer-backdrop[data-open="true"] {
  opacity: 1;
}

@media (prefers-reduced-motion: reduce) {
  .drawer-panel,
  .btn,
  .card-media {
    transition: opacity 200ms ease;
    transform: none;
  }

  .drawer-panel[data-open="false"] {
    opacity: 0;
    visibility: hidden;
  }
}

.snap-gallery {
  scroll-snap-type: x mandatory;
  overscroll-behavior-x: contain;
}

.snap-gallery > * {
  scroll-snap-align: start;
}
`;

fs.writeFileSync(file, css.slice(0, index) + tail);
console.log("css patched", fs.statSync(file).size);
