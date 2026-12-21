"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { adminHeaders } from "@/lib/cms/client";
import { publicImageSrc, publicText } from "@/lib/cms/public-safe";
import type { PageBlock } from "@/lib/cms/page-blocks";
import type { SitePage } from "@/lib/cms/site-pages";
import type { CmsStyle } from "@/lib/cms/styles";
import { emptyOverrides, normalizeOverrides, type CmsOverrides } from "@/lib/cms/overrides";

const EDIT_FLAG = "bd_cms_edit";
const FOCUS_FLAG = "bd_cms_focus";

type CmsContextValue = {
  ready: boolean;
  isAdmin: boolean;
  editMode: boolean;
  setEditMode: (value: boolean) => void;
  focusMode: boolean;
  setFocusMode: (value: boolean) => void;
  selectedKey: string | null;
  setSelectedKey: (key: string | null) => void;
  overrides: CmsOverrides;
  text: (key: string, fallback: string) => string;
  image: (key: string, fallback: string) => string;
  style: (key: string) => CmsStyle | undefined;
  setText: (key: string, value: string) => void;
  setImage: (key: string, value: string) => void;
  setStyle: (key: string, value: CmsStyle | undefined) => void;
  pageBlocks: (pageId: string) => PageBlock[];
  setPageBlocks: (pageId: string, blocks: PageBlock[]) => void;
  sitePages: SitePage[];
  setSitePages: (pages: SitePage[]) => void;
  save: () => Promise<{ ok: boolean; error?: string }>;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
  startWebsiteEdit: () => void;
  dirty: boolean;
  undo: () => void;
};

const CmsContext = createContext<CmsContextValue | null>(null);

const empty: CmsOverrides = emptyOverrides();

export function ContentProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [editMode, setEditModeState] = useState(false);
  const [focusMode, setFocusModeState] = useState(false);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [overrides, setOverrides] = useState<CmsOverrides>(empty);
  const [baseline, setBaseline] = useState<CmsOverrides>(empty);

  const setEditMode = useCallback((value: boolean) => {
    setEditModeState(value);
    try {
      sessionStorage.setItem(EDIT_FLAG, value ? "1" : "0");
    } catch {
      // ignore
    }
  }, []);

  const setFocusMode = useCallback((value: boolean) => {
    setFocusModeState(value);
    if (!value) setSelectedKey(null);
    try {
      if (value) sessionStorage.setItem(FOCUS_FLAG, "1");
      else sessionStorage.removeItem(FOCUS_FLAG);
    } catch {
      // ignore
    }
  }, []);

  const startWebsiteEdit = useCallback(() => {
    setEditModeState(true);
    try {
      sessionStorage.setItem(EDIT_FLAG, "1");
    } catch {
      // ignore
    }
    router.push("/");
  }, [router]);

  const refresh = useCallback(async () => {
    try {
      const [sessionRes, contentRes] = await Promise.all([
        fetch("/api/admin/session", { credentials: "same-origin", cache: "no-store" }),
        fetch("/api/admin/content", { credentials: "same-origin", cache: "no-store" }),
      ]);
      const session = (await sessionRes.json().catch(() => ({}))) as { ok?: boolean };
      const content = (await contentRes.json().catch(() => ({}))) as { overrides?: CmsOverrides };
      const ok = Boolean(session.ok);
      setIsAdmin(ok);
      const next = normalizeOverrides(content.overrides);
      setOverrides(next);
      setBaseline(next);
      if (ok) {
        try {
          // Stifte standardmäßig an, außer explizit ausgeschaltet.
          const editFlag = sessionStorage.getItem(EDIT_FLAG);
          if (editFlag !== "0") {
            setEditModeState(true);
            sessionStorage.setItem(EDIT_FLAG, "1");
          }
          if (sessionStorage.getItem(FOCUS_FLAG) === "1") setFocusModeState(true);
        } catch {
          setEditModeState(true);
        }
      }
    } catch {
      setIsAdmin(false);
      setOverrides(empty);
      setBaseline(empty);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      void refresh();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [refresh]);

  useEffect(() => {
    if (!isAdmin) return;
    let stayUntil = 0;
    const armStay = () => {
      stayUntil = Date.now() + 2000;
    };
    const onNavigate = (event: Event) => {
      const nav = event as Event & { navigationType?: string; destination?: { url?: string } };
      let same = false;
      try {
        same = Boolean(nav.destination?.url && new URL(nav.destination.url).origin === window.location.origin);
      } catch {
        same = false;
      }
      if (nav.navigationType === "reload" || same) armStay();
    };
    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as Element | null)?.closest?.("a");
      if (!anchor) return;
      try {
        const url = new URL(anchor.href, window.location.href);
        if (url.origin === window.location.origin) armStay();
      } catch {
        // ignore
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "F5" || (event.key.toLowerCase() === "r" && (event.ctrlKey || event.metaKey))) armStay();
    };
    const onHide = (event: PageTransitionEvent) => {
      if (event.persisted || Date.now() < stayUntil) return;
      try {
        sessionStorage.removeItem(EDIT_FLAG);
        sessionStorage.removeItem(FOCUS_FLAG);
      } catch {
        // ignore
      }
      const body = new Blob([JSON.stringify({ reason: "leave" })], { type: "application/json" });
      if (!navigator.sendBeacon("/api/admin/logout", body)) {
        void fetch("/api/admin/logout", {
          method: "POST",
          credentials: "same-origin",
          headers: { "content-type": "application/json" },
          body: "{}",
          keepalive: true,
        });
      }
    };
    const navigation = (window as Window & { navigation?: EventTarget }).navigation;
    navigation?.addEventListener("navigate", onNavigate);
    document.addEventListener("click", onClick, true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pagehide", onHide);
    return () => {
      navigation?.removeEventListener("navigate", onNavigate);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pagehide", onHide);
    };
  }, [isAdmin]);

  const value = useMemo<CmsContextValue>(
    () => ({
      ready,
      isAdmin,
      editMode: isAdmin && editMode,
      setEditMode,
      focusMode: isAdmin && focusMode,
      setFocusMode,
      selectedKey,
      setSelectedKey,
      overrides,
      text: (key, fallback) => publicText(overrides.texts[key], fallback),
      image: (key, fallback) => publicImageSrc(overrides.images[key], fallback),
      style: (key) => overrides.styles[key],
      setText: (key, next) => {
        setOverrides((prev) => ({ ...prev, texts: { ...prev.texts, [key]: next } }));
      },
      setImage: (key, next) => {
        setOverrides((prev) => ({ ...prev, images: { ...prev.images, [key]: next } }));
      },
      setStyle: (key, next) => {
        setOverrides((prev) => {
          const styles = { ...prev.styles };
          if (!next || Object.keys(next).length === 0) delete styles[key];
          else styles[key] = next;
          return { ...prev, styles };
        });
      },
      pageBlocks: (pageId) => overrides.pages[pageId] ?? [],
      setPageBlocks: (pageId, blocks) => {
        setOverrides((prev) => {
          const pages = { ...prev.pages };
          if (blocks.length === 0) delete pages[pageId];
          else pages[pageId] = blocks;
          return { ...prev, pages };
        });
      },
      sitePages: overrides.sitePages,
      setSitePages: (sitePages) => {
        setOverrides((prev) => ({ ...prev, sitePages }));
      },
      save: async () => {
        try {
          const response = await fetch("/api/admin/content", {
            method: "PUT",
            credentials: "same-origin",
            headers: adminHeaders(),
            body: JSON.stringify(overrides),
          });
          const data = (await response.json().catch(() => ({}))) as {
            ok?: boolean;
            error?: string;
            overrides?: CmsOverrides;
          };
          if (data.overrides) {
            const next = normalizeOverrides(data.overrides);
            setOverrides(next);
            setBaseline(next);
          }
          return { ok: Boolean(data.ok), error: data.error };
        } catch {
          return { ok: false, error: "Netzwerkfehler beim Speichern." };
        }
      },
      refresh,
      logout: async () => {
        try {
          sessionStorage.removeItem(EDIT_FLAG);
          sessionStorage.removeItem(FOCUS_FLAG);
        } catch {
          // ignore
        }
        try {
          await fetch("/api/admin/logout", {
            method: "POST",
            credentials: "same-origin",
            headers: adminHeaders(),
          });
        } catch {
          // ignore
        }
        setIsAdmin(false);
        setEditModeState(false);
        setFocusModeState(false);
        setSelectedKey(null);
      },
      startWebsiteEdit,
      dirty: JSON.stringify(overrides) !== JSON.stringify(baseline),
      undo: () => setOverrides(baseline),
    }),
    [
      baseline,
      editMode,
      focusMode,
      isAdmin,
      overrides,
      ready,
      refresh,
      selectedKey,
      setEditMode,
      setFocusMode,
      startWebsiteEdit,
    ],
  );

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
}

export function useCms() {
  const ctx = useContext(CmsContext);
  if (!ctx) throw new Error("useCms needs ContentProvider");
  return ctx;
}

export function useCmsOptional() {
  return useContext(CmsContext);
}
