"use client";

import Link from "next/link";
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import {
  COOKIE_SETTINGS_EVENT,
  openCookieSettings,
  readConsent,
  subscribeConsent,
  writeConsent,
  type CookieConsent,
} from "@/lib/cookie-consent";

type CookieConsentContextValue = {
  consent: CookieConsent | null;
  media: boolean;
  ready: boolean;
};

const CookieConsentContext = createContext<CookieConsentContextValue>({
  consent: null,
  media: false,
  ready: false,
});

function emptySubscribe() {
  return () => {};
}

export function CookieConsentProvider({ children }: { children: ReactNode }) {
  const ready = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const consent = useSyncExternalStore(subscribeConsent, readConsent, () => null);
  const value = useMemo(
    () => ({
      consent,
      media: Boolean(consent?.media),
      ready,
    }),
    [consent, ready],
  );
  return <CookieConsentContext.Provider value={value}>{children}</CookieConsentContext.Provider>;
}

export function useCookieConsent() {
  return useContext(CookieConsentContext);
}

export function useMediaConsent() {
  const ctx = useCookieConsent();
  return ctx.ready ? ctx.media : false;
}

export { openCookieSettings };

const equalBtn =
  "btn inline-flex min-h-11 w-full items-center justify-center border border-foreground bg-white px-3 text-sm text-foreground";

function focusableIn(node: HTMLElement | null) {
  if (!node) return [];
  return [...node.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex='-1'])")].filter(
    (el) => !el.hasAttribute("disabled") && el.getAttribute("aria-hidden") !== "true",
  );
}

export function CookieBanner() {
  const { consent, ready } = useCookieConsent();
  const [reopened, setReopened] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [mediaChoice, setMediaChoice] = useState(false);
  const dialogRef = useRef<HTMLElement>(null);
  const detailsId = useId();
  const titleId = useId();
  const textId = useId();
  const visible = ready && (!consent || reopened);

  useEffect(() => {
    const open = () => {
      setMediaChoice(Boolean(readConsent()?.media));
      setDetailsOpen(false);
      setReopened(true);
    };
    window.addEventListener(COOKIE_SETTINGS_EVENT, open);
    return () => window.removeEventListener(COOKIE_SETTINGS_EVENT, open);
  }, []);

  useEffect(() => {
    if (!visible) {
      delete document.documentElement.dataset.cookieBannerOpen;
      return;
    }
    document.documentElement.dataset.cookieBannerOpen = "true";
    const previously = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const frame = window.requestAnimationFrame(() => {
      dialogRef.current?.focus();
    });
    return () => {
      window.cancelAnimationFrame(frame);
      delete document.documentElement.dataset.cookieBannerOpen;
      previously?.focus();
    };
  }, [visible]);

  if (!visible) return null;

  function decide(media: boolean) {
    writeConsent(media);
    setReopened(false);
    setDetailsOpen(false);
  }

  function onDialogKeyDown(event: ReactKeyboardEvent<HTMLElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      if (consent) {
        setReopened(false);
        setDetailsOpen(false);
        return;
      }
      const active = document.activeElement;
      if (active instanceof HTMLElement && dialogRef.current?.contains(active)) active.focus();
      else focusableIn(dialogRef.current)[0]?.focus();
      return;
    }
    if (event.key !== "Tab") return;
    const items = focusableIn(dialogRef.current);
    if (items.length === 0) return;
    const index = items.indexOf(document.activeElement as HTMLElement);
    if (event.shiftKey && index <= 0) {
      event.preventDefault();
      items[items.length - 1]?.focus();
    } else if (!event.shiftKey && (index === items.length - 1 || index === -1)) {
      event.preventDefault();
      items[0]?.focus();
    }
  }

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[85] px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
      data-cookie-banner=""
    >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={textId}
        aria-label="Cookie-Einwilligung"
        tabIndex={-1}
        onKeyDown={onDialogKeyDown}
        className="pointer-events-auto mx-auto max-w-3xl rounded-2xl border border-border bg-white px-3 py-3 text-foreground shadow-[0_-6px_20px_rgba(0,0,0,0.08)] md:px-4"
      >
        <h2 id={titleId} className="font-display text-base tracking-[-0.03em] md:text-lg">
          Cookie-Einstellungen
        </h2>
        <p id={textId} className="mt-1 text-[13px] leading-snug text-muted-foreground md:text-sm">
          Wir verwenden technisch notwendige Speicherung, damit die Seite funktioniert. Externe Medien wie YouTube laden
          wir nur mit Ihrer Zustimmung.
        </p>
        <Link
          href="/datenschutz"
          className="mt-1 inline-flex min-h-11 items-center text-[13px] underline md:text-sm"
          aria-label="Datenschutzerklärung öffnen"
        >
          Datenschutzerklärung
        </Link>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button type="button" className={equalBtn} aria-label="Nur notwendige Speicherung erlauben" onClick={() => decide(false)}>
            Nur notwendige
          </button>
          <button type="button" className={equalBtn} aria-label="Alle Cookies und externen Medien akzeptieren" onClick={() => decide(true)}>
            Alle akzeptieren
          </button>
        </div>
        <button
          type="button"
          className="mt-1 inline-flex min-h-11 items-center text-sm underline"
          aria-expanded={detailsOpen}
          aria-controls={detailsId}
          aria-label={detailsOpen ? "Cookie-Einstellungen zuklappen" : "Cookie-Einstellungen aufklappen"}
          onClick={() => setDetailsOpen((value) => !value)}
        >
          Einstellungen
        </button>
        {detailsOpen ? (
          <div id={detailsId} className="mt-1 border-t border-border pt-2">
            <label className="flex min-h-11 items-start gap-2 text-sm leading-snug">
              <input
                type="checkbox"
                className="form-check mt-1"
                checked={mediaChoice}
                aria-label="Externe Medien und YouTube erlauben"
                onChange={(event) => setMediaChoice(event.target.checked)}
              />
              <span>
                <span className="font-medium">Externe Medien / YouTube</span>
                <span className="mt-0.5 block text-[13px] text-muted-foreground">
                  Erlaubt das Laden eingebetteter YouTube-Filme. Ohne Zustimmung bleibt das Vorschaubild sichtbar; ein Klick
                  lädt das Video erst danach.
                </span>
              </span>
            </label>
            <button
              type="button"
              className={`${equalBtn} mt-2`}
              aria-label="Gewählte Cookie-Einstellungen speichern"
              onClick={() => decide(mediaChoice)}
            >
              Auswahl speichern
            </button>
          </div>
        ) : null}
      </section>
    </div>
  );
}
