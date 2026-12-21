import { CSRF_COOKIE } from "@/lib/cms/constants";

export function readCsrfToken() {
  if (typeof document === "undefined") return "";
  const match = document.cookie.match(new RegExp(`(?:^|; )${CSRF_COOKIE}=([^;]*)`));
  return match?.[1] ? decodeURIComponent(match[1]) : "";
}

export function adminHeaders(extra?: HeadersInit): HeadersInit {
  return {
    "Content-Type": "application/json",
    "X-CSRF-Token": readCsrfToken(),
    ...extra,
  };
}
