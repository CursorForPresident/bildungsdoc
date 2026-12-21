export const ADMIN_KEY_LENGTH = 24;
export const ADMIN_RATE_MS = 5000;
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 8; // 8 Stunden
export const ADMIN_SECRET_MIN_LENGTH = 32;
export const ADMIN_PAYLOAD_MAX_BYTES = 200_000;
export const ADMIN_OVERRIDE_MAX_KEYS = 400;
export const ADMIN_OVERRIDE_MAX_VALUE = 32_000;

export const SESSION_COOKIE = "bd_admin_session";
export const RATE_COOKIE = "bd_admin_rate";
export const CSRF_COOKIE = "bd_admin_csrf";
