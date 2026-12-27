export const ADMIN_KEY_LENGTH = 24;
export const ADMIN_RATE_MS = 5000;
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 8; // 8 Stunden
export const ADMIN_SECRET_MIN_LENGTH = 32;
export const ADMIN_PAYLOAD_MAX_BYTES = 4_000_000;
export const ADMIN_REVISION_LIMIT = 20;
export const ADMIN_SNAPSHOT_LIMIT = 24;
export const AUTOSAVE_MS = 20_000;
export const EDIT_LOCK_MS = 90_000;
export const ADMIN_OVERRIDE_MAX_KEYS = 4000;
export const ADMIN_OVERRIDE_MAX_VALUE = 32_000;

export const SESSION_COOKIE = "bd_admin_session";
export const RATE_COOKIE = "bd_admin_rate";
export const CSRF_COOKIE = "bd_admin_csrf";
export const ADMIN_UI_COOKIE = "bd_admin_ui";
