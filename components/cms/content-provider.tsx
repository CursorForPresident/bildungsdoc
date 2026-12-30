"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { adminHeaders } from "@/lib/cms/client";
import { ADMIN_UI_COOKIE, AUTOSAVE_HEARTBEAT_MS, AUTOSAVE_MS } from "@/lib/cms/constants";
import { publicImageSrc, publicText } from "@/lib/cms/public-safe";
import { lockPinnedCopy } from "@/lib/cms/locked-copy";
import { sanitizeBlockList, type PageBlock } from "@/lib/cms/page-blocks";
import type { SitePage } from "@/lib/cms/site-pages";
import type { CmsStyle } from "@/lib/cms/styles";
import { emptyOverrides, normalizeOverrides, type CmsOverrides } from "@/lib/cms/overrides";
import { expandVariables } from "@/lib/cms/variables";
import type { CmsStudio } from "@/lib/cms/studio";
import { safeInternalPath, writeLastEditPath } from "@/lib/cms/edit-path";
import { isPreviewMode, type PreviewMode } from "@/lib/cms/preview-mode";
import { firstMappedStyle, firstMappedValue, keysWithAlias, writeAliasedStyle, writeAliasedValue } from "@/lib/cms/image-aliases";
import { newStudioId, trashExpiry } from "@/lib/cms/studio";
import { pageIdFromPath } from "@/lib/cms/page-blocks";
import { mergeOverrides } from "@/lib/cms/merge-overrides";

const EDIT_FLAG = "bd_cms_edit";
const FOCUS_FLAG = "bd_cms_focus";
const COMMENT_FLAG = "bd_cms_comment";
const HOLDER_FLAG = "bd_cms_holder";
const LOCAL_AUTOSAVE = "bd_cms_autosave_local";
const HISTORY_LIMIT = 40;
const TOAST_MS = 4000;

function mergeKeepingLocal(base: CmsOverrides, local: CmsOverrides, remote: CmsOverrides) {
  return mergeOverrides(base, remote, local);
}

type LocalAutosave = { savedAt: string; overrides: CmsOverrides };

function readLocalAutosave(): LocalAutosave | null {
  try {
    const raw = localStorage.getItem(LOCAL_AUTOSAVE);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LocalAutosave;
    if (!parsed?.savedAt || !parsed.overrides) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeLocalAutosave(overrides: CmsOverrides) {
  try {
    localStorage.setItem(LOCAL_AUTOSAVE, JSON.stringify({ savedAt: new Date().toISOString(), overrides }));
  } catch {
    // ignore
  }
}

function clearLocalAutosave() {
  try {
    localStorage.removeItem(LOCAL_AUTOSAVE);
  } catch {
    // ignore
  }
}

type CmsContextValue = {
  ready: boolean;
  isAdmin: boolean;
  role: "admin" | "editor" | null;
  editMode: boolean;
  setEditMode: (value: boolean) => void;
  commentMode: boolean;
  setCommentMode: (value: boolean) => void;
  commentsOpen: boolean;
  setCommentsOpen: (value: boolean) => void;
  focusMode: boolean;
  setFocusMode: (value: boolean) => void;
  selectedKey: string | null;
  setSelectedKey: (key: string | null) => void;
  overrides: CmsOverrides;
  studio: CmsStudio;
  text: (key: string, fallback: string) => string;
  image: (key: string, fallback: string) => string;
  style: (key: string) => CmsStyle | undefined;
  setText: (key: string, value: string) => void;
  setImage: (key: string, value: string) => void;
  setStyle: (key: string, value: CmsStyle | undefined) => void;
  isFieldHidden: (key: string) => boolean;
  hideField: (key: string, title: string) => void;
  restoreField: (key: string) => void;
  pageBlocks: (pageId: string) => PageBlock[];
  setPageBlocks: (pageId: string, blocks: PageBlock[]) => void;
  sitePages: SitePage[];
  setSitePages: (pages: SitePage[]) => void;
  setStudio: (studio: CmsStudio | ((prev: CmsStudio) => CmsStudio)) => void;
  replaceOverrides: (next: CmsOverrides) => void;
  save: (next?: CmsOverrides) => Promise<{ ok: boolean; error?: string }>;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
  startWebsiteEdit: (href?: string) => void;
  dirty: boolean;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  discard: () => void;
  preview: PreviewMode;
  setPreview: (mode: PreviewMode) => void;
  simpleMode: boolean;
  setSimpleMode: (value: boolean) => void;
  lockHint: string;
  autosaveAt: string;
  draftAvailable: boolean;
  restoreDraft: () => void;
  toast: string;
  setToast: (value: string) => void;
};

const CmsContext = createContext<CmsContextValue | null>(null);

function hasAdminHint() {
  if (typeof document === "undefined") return false;
  return document.cookie.split(";").some((part) => part.trim().startsWith(`${ADMIN_UI_COOKIE}=`));
}

function holderId() {
  try {
    const existing = sessionStorage.getItem(HOLDER_FLAG);
    if (existing) return existing;
    const next = `h${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
    sessionStorage.setItem(HOLDER_FLAG, next);
    return next;
  } catch {
    return "local";
  }
}

export function ContentProvider({
  children,
  initialOverrides,
}: {
  children: React.ReactNode;
  initialOverrides?: CmsOverrides;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const seeded = normalizeOverrides(initialOverrides ?? emptyOverrides());
  const [ready, setReady] = useState(Boolean(initialOverrides));
  const [isAdmin, setIsAdmin] = useState(false);
  const [role, setRole] = useState<"admin" | "editor" | null>(null);
  const [editMode, setEditModeState] = useState(false);
  const [commentMode, setCommentModeState] = useState(false);
  const [commentsOpen, setCommentsOpenState] = useState(false);
  const [focusMode, setFocusModeState] = useState(false);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [overrides, setOverridesState] = useState<CmsOverrides>(seeded);
  const [baseline, setBaseline] = useState<CmsOverrides>(seeded);
  const [past, setPast] = useState<CmsOverrides[]>([]);
  const [future, setFuture] = useState<CmsOverrides[]>([]);
  const [preview, setPreviewState] = useState<PreviewMode>("off");
  const [simpleMode, setSimpleModeState] = useState(true);
  const [lockHint, setLockHint] = useState("");
  const [autosaveAt, setAutosaveAt] = useState("");
  const [draft, setDraft] = useState<CmsOverrides | null>(null);
  const [toast, setToast] = useState("");
  const dirtyRef = useRef(false);
  const overridesRef = useRef(overrides);
  const baselineRef = useRef(baseline);
  const draftStampRef = useRef(seeded.updatedAt || "");
  const editEpoch = useRef(0);
  const restoredDraftRef = useRef(false);
  const autosaveBusyRef = useRef(false);
  const saveBusyRef = useRef(false);
  const saveLockUntilRef = useRef(0);

  useEffect(() => {
    overridesRef.current = overrides;
    baselineRef.current = baseline;
    dirtyRef.current = JSON.stringify(overrides) !== JSON.stringify(baseline);
  }, [baseline, overrides]);

  const pushHistory = useCallback((current: CmsOverrides) => {
    setPast((items) => [...items.slice(-(HISTORY_LIMIT - 1)), current]);
    setFuture([]);
  }, []);

  const commit = useCallback(
    (updater: (prev: CmsOverrides) => CmsOverrides) => {
      setOverridesState((prev) => {
        const next = updater(prev);
        if (JSON.stringify(next) === JSON.stringify(prev)) return prev;
        pushHistory(prev);
        return next;
      });
    },
    [pushHistory],
  );

  const setEditMode = useCallback((value: boolean) => {
    editEpoch.current += 1;
    setEditModeState(value);
    try {
      sessionStorage.setItem(EDIT_FLAG, value ? "1" : "0");
    } catch {
      // ignore
    }
  }, []);

  const setCommentMode = useCallback((value: boolean) => {
    setCommentModeState(value);
    if (value) setSelectedKey(null);
    try {
      sessionStorage.setItem(COMMENT_FLAG, value ? "1" : "0");
    } catch {
      // ignore
    }
  }, []);

  const setCommentsOpen = useCallback((value: boolean) => {
    setCommentsOpenState(value);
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

  const setPreview = useCallback((mode: PreviewMode) => {
    setPreviewState(mode);
    if (typeof document === "undefined") return;
    if (mode === "off") delete document.documentElement.dataset.cmsPreview;
    else document.documentElement.dataset.cmsPreview = mode;
    try {
      if (window.parent !== window) {
        window.parent.postMessage({ type: "cms-viewport", mode }, window.location.origin);
      }
    } catch {
      // ignore
    }
  }, []);

  const setSimpleMode = useCallback((value: boolean) => {
    setSimpleModeState(value);
    try {
      sessionStorage.setItem("bd_cms_simple", value ? "1" : "0");
    } catch {
      // ignore
    }
  }, []);

  const startWebsiteEdit = useCallback((href = "/") => {
    const target = safeInternalPath(href);
    editEpoch.current += 1;
    setEditModeState(true);
    try {
      sessionStorage.setItem(EDIT_FLAG, "1");
    } catch {
      // ignore
    }
    writeLastEditPath(target);
    const join = target.includes("?") ? "&" : "?";
    router.push(`${target}${join}bearbeiten=1`);
  }, [router]);

  const refresh = useCallback(async () => {
    const epoch = editEpoch.current;
    if (saveBusyRef.current || autosaveBusyRef.current) return;
    const onAdmin = pathname?.startsWith("/admin");
    if (!onAdmin && !hasAdminHint()) {
      setIsAdmin(false);
      setRole(null);
      setEditModeState(false);
      setCommentModeState(false);
      setCommentsOpenState(false);
      setFocusModeState(false);
      setReady(true);
      return;
    }
    try {
      const sessionRes = await fetch("/api/admin/session", { credentials: "same-origin", cache: "no-store" });
      const session = (await sessionRes.json().catch(() => ({}))) as { ok?: boolean; role?: "admin" | "editor" };
      const ok = Boolean(session.ok);
      setIsAdmin(ok);
      setRole(ok ? session.role ?? "admin" : null);
      if (!ok) {
        setEditModeState(false);
        setCommentModeState(false);
        setCommentsOpenState(false);
        setFocusModeState(false);
        return;
      }
      const contentRes = await fetch(`/api/admin/content?t=${Date.now()}`, { credentials: "same-origin", cache: "no-store" });
      if (contentRes.status === 401) {
        setIsAdmin(false);
        return;
      }
      if (contentRes.ok) {
        const content = (await contentRes.json().catch(() => ({}))) as { overrides?: CmsOverrides; draft?: CmsOverrides | null };
        const next = normalizeOverrides(content.overrides);
        const nextDraft = content.draft ? normalizeOverrides(content.draft) : null;
        if (saveLockUntilRef.current > Date.now() || saveBusyRef.current) {
          return;
        }
        setDraft(nextDraft);
        const remoteStamp = next.updatedAt || "";
        const localStamp = baselineRef.current.updatedAt || "";
        if (remoteStamp && localStamp && remoteStamp < localStamp) {
          return;
        }
        if (!dirtyRef.current) {
          const localBackup = readLocalAutosave();
          const backupStamp = localBackup?.overrides?.updatedAt || "";
          if (remoteStamp && (!backupStamp || backupStamp <= remoteStamp)) clearLocalAutosave();
          setOverridesState(next);
          setBaseline(next);
          draftStampRef.current = remoteStamp;
          setPast([]);
          setFuture([]);
        } else if (remoteStamp && remoteStamp !== localStamp) {
          const merged = mergeKeepingLocal(baselineRef.current, overridesRef.current, next);
          setOverridesState(merged);
          setBaseline(next);
          setToast("Gleichzeitige Änderungen wurden übernommen.");
        } else if (nextDraft?.updatedAt && nextDraft.updatedAt !== draftStampRef.current) {
          const merged = mergeKeepingLocal(baselineRef.current, overridesRef.current, nextDraft);
          setOverridesState(merged);
          draftStampRef.current = nextDraft.updatedAt;
          setToast("Gleichzeitige Entwurfsänderungen wurden übernommen.");
        }
      } else {
        setToast("Der gespeicherte Stand konnte nicht geladen werden. Die Stifte bleiben trotzdem aktiv.");
      }
      if (editEpoch.current !== epoch) return;
      try {
        const requested = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("bearbeiten") === "1";
        if (requested) {
          sessionStorage.setItem(EDIT_FLAG, "1");
          const url = new URL(window.location.href);
          url.searchParams.delete("bearbeiten");
          router.replace(`${url.pathname}${url.search}${url.hash}`);
        }
        setEditModeState(requested || sessionStorage.getItem(EDIT_FLAG) === "1");
        if (sessionStorage.getItem(COMMENT_FLAG) === "1") setCommentModeState(true);
        if (sessionStorage.getItem(FOCUS_FLAG) === "1") setFocusModeState(true);
        if (sessionStorage.getItem("bd_cms_simple") === "0") setSimpleModeState(false);
        const frameMode = new URLSearchParams(window.location.search).get("cmsViewport");
        if (isPreviewMode(frameMode) && frameMode !== "off") setPreview(frameMode);
      } catch {
        setEditModeState(false);
      }
    } catch {
      if (!onAdmin && !hasAdminHint()) setIsAdmin(false);
    } finally {
      setReady(true);
    }
  }, [pathname, router]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      void refresh();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [refresh]);

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    writeLastEditPath(pathname);
  }, [pathname]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(""), TOAST_MS);
    return () => window.clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    if (!isAdmin) return;
    const onLeave = (event: BeforeUnloadEvent) => {
      if (JSON.stringify(overrides) === JSON.stringify(baseline)) return;
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, [baseline, isAdmin, overrides]);

  const autosaveNow = useCallback(async (keepalive = false, checkpoint = false) => {
    if (!dirtyRef.current || autosaveBusyRef.current || saveBusyRef.current) return;
    autosaveBusyRef.current = true;
    writeLocalAutosave(overridesRef.current);
    try {
      const response = await fetch("/api/admin/autosave", {
        method: "PUT",
        credentials: "same-origin",
        headers: adminHeaders(),
        keepalive,
        body: JSON.stringify({
          ...overridesRef.current,
          baseUpdatedAt: draftStampRef.current || baselineRef.current.updatedAt || "",
          checkpoint,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        savedAt?: string;
        draft?: CmsOverrides;
        merged?: boolean;
      };
      if (!(data.ok && data.savedAt)) {
        setToast(data.error || "Automatisches Speichern fehlgeschlagen.");
        return;
      }
      setAutosaveAt(data.savedAt);
      draftStampRef.current = data.savedAt;
      if (data.merged && data.draft) {
        const remote = normalizeOverrides(data.draft);
        setOverridesState((current) => mergeKeepingLocal(baselineRef.current, current, remote));
        setToast("Gleichzeitige Entwurfsänderungen wurden übernommen.");
      }
    } catch {
      setToast("Automatisches Speichern fehlgeschlagen. Der lokale Stand bleibt erhalten.");
    } finally {
      autosaveBusyRef.current = false;
    }
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    if (JSON.stringify(overrides) === JSON.stringify(baseline)) return;
    writeLocalAutosave(overrides);
    const id = window.setTimeout(() => {
      void autosaveNow();
    }, AUTOSAVE_MS);
    return () => window.clearTimeout(id);
  }, [autosaveNow, baseline, isAdmin, overrides]);

  useEffect(() => {
    if (!isAdmin) return;
    const id = window.setInterval(() => {
      void autosaveNow();
    }, AUTOSAVE_HEARTBEAT_MS);
    return () => window.clearInterval(id);
  }, [autosaveNow, isAdmin]);

  useEffect(() => {
    if (!isAdmin) return;
    const flush = () => {
      if (!dirtyRef.current) return;
      writeLocalAutosave(overridesRef.current);
      void autosaveNow(true, true);
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [autosaveNow, isAdmin]);

  useEffect(() => {
    if (!isAdmin) return;
    const id = window.setInterval(() => {
      void refresh();
    }, 8000);
    return () => window.clearInterval(id);
  }, [isAdmin, refresh]);

  useEffect(() => {
    if (!isAdmin || !editMode) return;
    const holder = holderId();
    const beat = () => {
      void fetch("/api/admin/lock", {
        method: "PUT",
        credentials: "same-origin",
        headers: adminHeaders(),
        body: JSON.stringify({ holder, label: "Canvas" }),
      })
        .then((response) => response.json())
        .then((data: { locked?: boolean; lock?: { label?: string } | null }) => {
          setLockHint(data.locked ? `Hinweis: ${data.lock?.label || "eine andere Sitzung"} bearbeitet gerade.` : "");
        })
        .catch(() => undefined);
    };
    beat();
    const id = window.setInterval(beat, 30_000);
    return () => {
      window.clearInterval(id);
      void fetch("/api/admin/lock", {
        method: "PUT",
        credentials: "same-origin",
        headers: adminHeaders(),
        body: JSON.stringify({ holder, release: true }),
      }).catch(() => undefined);
    };
  }, [editMode, isAdmin]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!isAdmin) return;
      if (!(event.ctrlKey || event.metaKey)) return;
      if (event.key.toLowerCase() === "z" && !event.shiftKey) {
        event.preventDefault();
        setPast((items) => {
          const previous = items[items.length - 1];
          if (!previous) return items;
          setFuture((next) => [overridesRef.current, ...next].slice(0, HISTORY_LIMIT));
          setOverridesState(previous);
          return items.slice(0, -1);
        });
      }
      if (event.key.toLowerCase() === "y" || (event.key.toLowerCase() === "z" && event.shiftKey)) {
        event.preventDefault();
        setFuture((items) => {
          const next = items[0];
          if (!next) return items;
          setPast((prev) => [...prev, overridesRef.current].slice(-HISTORY_LIMIT));
          setOverridesState(next);
          return items.slice(1);
        });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isAdmin]);

  const value = useMemo<CmsContextValue>(
    () => ({
      ready,
      isAdmin,
      role,
      editMode: isAdmin && editMode,
      setEditMode,
      commentMode: isAdmin && commentMode,
      setCommentMode,
      commentsOpen: isAdmin && commentsOpen,
      setCommentsOpen,
      focusMode: isAdmin && focusMode,
      setFocusMode,
      selectedKey,
      setSelectedKey,
      overrides,
      studio: overrides.studio,
      text: (key, fallback) =>
        expandVariables(lockPinnedCopy(key, publicText(firstMappedValue(overrides.texts, key), fallback)), overrides.studio.variables),
      image: (key, fallback) => {
        const stored = firstMappedValue(overrides.images, key);
        const mapped = overrides.studio.mediaMap[stored || fallback];
        return publicImageSrc(mapped || stored, fallback);
      },
      style: (key) => firstMappedStyle(overrides.styles, key),
      setText: (key, next) => {
        if (commentMode) return;
        commit((prev) => ({ ...prev, texts: writeAliasedValue(prev.texts, key, lockPinnedCopy(key, next)) }));
      },
      setImage: (key, next) => {
        if (commentMode) return;
        commit((prev) => ({ ...prev, images: writeAliasedValue(prev.images, key, next) }));
      },
      setStyle: (key, next) => {
        if (commentMode) return;
        commit((prev) => ({
          ...prev,
          styles: writeAliasedStyle(prev.styles, key, !next || Object.keys(next).length === 0 ? undefined : next),
        }));
      },
      isFieldHidden: (key) => keysWithAlias(key).some((candidate) => (overrides.studio.hiddenFields ?? []).includes(candidate)),
      hideField: (key, title) => {
        if (commentMode) return;
        const pageId = pageIdFromPath(pathname || "/");
        commit((prev) => {
          const hidden = new Set(prev.studio.hiddenFields ?? []);
          for (const candidate of keysWithAlias(key)) hidden.add(candidate);
          const now = new Date();
          return {
            ...prev,
            studio: {
              ...prev.studio,
              hiddenFields: [...hidden],
              trash: [
                {
                  id: newStudioId(),
                  kind: "field" as const,
                  deletedAt: now.toISOString(),
                  expiresAt: trashExpiry(now),
                  pageId,
                  title: title || key,
                  fieldKey: key,
                },
                ...prev.studio.trash,
              ].slice(0, 40),
            },
          };
        });
        setToast("Feld gelöscht.");
      },
      restoreField: (key) => {
        commit((prev) => ({
          ...prev,
          studio: {
            ...prev.studio,
            hiddenFields: (prev.studio.hiddenFields ?? []).filter((item) => !keysWithAlias(key).includes(item)),
            trash: prev.studio.trash.filter((item) => item.fieldKey !== key && !keysWithAlias(key).includes(item.fieldKey || "")),
          },
        }));
        setToast("Feld wiederhergestellt.");
      },
      pageBlocks: (pageId) => sanitizeBlockList(overrides.pages[pageId] ?? []),
      setPageBlocks: (pageId, blocks) => {
        if (commentMode) return;
        commit((prev) => {
          const pages = { ...prev.pages };
          if (blocks.length === 0) delete pages[pageId];
          else pages[pageId] = blocks;
          return { ...prev, pages };
        });
      },
      sitePages: overrides.sitePages,
      setSitePages: (sitePages) => {
        commit((prev) => ({ ...prev, sitePages }));
      },
      setStudio: (studio) => {
        if (commentMode) return;
        commit((prev) => ({
          ...prev,
          studio: typeof studio === "function" ? studio(prev.studio) : studio,
        }));
      },
      replaceOverrides: (next) => {
        commit(() => normalizeOverrides(next));
      },
      save: async (nextOverrides) => {
        let payload = nextOverrides ?? overrides;
        saveBusyRef.current = true;
        try {
          for (let i = 0; i < 10 && autosaveBusyRef.current; i += 1) {
            await new Promise((resolve) => window.setTimeout(resolve, 40));
          }
          const putSave = (body: CmsOverrides, baseUpdatedAt: string) =>
            fetch("/api/admin/content", {
              method: "PUT",
              credentials: "same-origin",
              headers: adminHeaders(),
              body: JSON.stringify({ ...body, baseUpdatedAt }),
            });
          let response = await putSave(payload, baseline.updatedAt || payload.updatedAt || "");
          let data = (await response.json().catch(() => ({}))) as {
            ok?: boolean;
            error?: string;
            overrides?: CmsOverrides;
            gdprEmbeds?: string[];
          };
          if (response.status === 409) {
            const remote = normalizeOverrides(data.overrides);
            payload = mergeKeepingLocal(baseline, payload, remote);
            response = await putSave(payload, remote.updatedAt || "");
            data = (await response.json().catch(() => ({}))) as typeof data;
          }
          if (response.status === 409) {
            return { ok: false, error: data.error || "Speichern fehlgeschlagen. Der lokale Stand bleibt erhalten." };
          }
          if (!response.ok || !data.ok) {
            return { ok: false, error: data.error || "Speichern fehlgeschlagen." };
          }
          const next = normalizeOverrides(data.overrides ?? payload);
          setOverridesState(next);
          setBaseline(next);
          draftStampRef.current = next.updatedAt || "";
          setPast([]);
          setFuture([]);
          dirtyRef.current = false;
          restoredDraftRef.current = false;
          saveLockUntilRef.current = Date.now() + 45_000;
          clearLocalAutosave();
          setDraft(null);
          setAutosaveAt(next.updatedAt || "");
          if (data.gdprEmbeds && data.gdprEmbeds.length > 0) {
            setToast(`DSGVO-Hinweis: nicht freigegebene Einbettung (${data.gdprEmbeds.join(", ")}).`);
          }
          try {
            await fetch("/api/admin/autosave", {
              method: "PUT",
              credentials: "same-origin",
              headers: adminHeaders(),
              body: JSON.stringify({ discard: true }),
            });
          } catch {
            // Der veröffentlichte Stand ist gespeichert, der Entwurf wird beim nächsten Laden ignoriert.
          }
          restoredDraftRef.current = true;
          return { ok: true };
        } catch {
          return { ok: false, error: "Netzwerkfehler beim Speichern." };
        } finally {
          saveBusyRef.current = false;
        }
      },
      refresh,
      logout: async () => {
        try {
          sessionStorage.removeItem(EDIT_FLAG);
          sessionStorage.removeItem(FOCUS_FLAG);
          sessionStorage.removeItem(COMMENT_FLAG);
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
        setRole(null);
        setEditModeState(false);
        setCommentModeState(false);
        setCommentsOpenState(false);
        setFocusModeState(false);
        setSelectedKey(null);
        setPreview("off");
      },
      startWebsiteEdit,
      dirty: JSON.stringify(overrides) !== JSON.stringify(baseline),
      undo: () => {
        setPast((items) => {
          const previous = items[items.length - 1];
          if (!previous) return items;
          setFuture((next) => [overridesRef.current, ...next].slice(0, HISTORY_LIMIT));
          setOverridesState(previous);
          return items.slice(0, -1);
        });
      },
      redo: () => {
        setFuture((items) => {
          const next = items[0];
          if (!next) return items;
          setPast((prev) => [...prev, overridesRef.current].slice(-HISTORY_LIMIT));
          setOverridesState(next);
          return items.slice(1);
        });
      },
      canUndo: past.length > 0,
      canRedo: future.length > 0,
      discard: () => {
        setOverridesState(baseline);
        setPast([]);
        setFuture([]);
        dirtyRef.current = false;
        restoredDraftRef.current = true;
        clearLocalAutosave();
        void fetch("/api/admin/autosave", {
          method: "PUT",
          credentials: "same-origin",
          headers: adminHeaders(),
          body: JSON.stringify({ discard: true }),
        }).catch(() => undefined);
      },
      preview,
      setPreview,
      simpleMode,
      setSimpleMode,
      lockHint,
      autosaveAt,
      draftAvailable: Boolean(draft),
      restoreDraft: () => {
        if (!draft) return;
        commit(() => mergeKeepingLocal(baseline, overrides, draft));
        draftStampRef.current = draft.updatedAt || draftStampRef.current;
        setDraft(null);
        setToast("Autosave wiederhergestellt.");
      },
      toast,
      setToast,
    }),
    [
      autosaveAt,
      baseline,
      commit,
      draft,
      commentMode,
      commentsOpen,
      editMode,
      focusMode,
      setCommentMode,
      setCommentsOpen,
      future.length,
      isAdmin,
      lockHint,
      overrides,
      past.length,
      pathname,
      preview,
      ready,
      refresh,
      role,
      setSimpleMode,
      simpleMode,
      router,
      selectedKey,
      setEditMode,
      setFocusMode,
      setPreview,
      startWebsiteEdit,
      toast,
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
