/**
 * Safe localStorage helpers.
 * Storage can be unavailable (privacy modes, blocked cookies). Preferences are
 * nice to have; the app must still boot and work with in-memory defaults.
 */

export function lsGet(key, fallback = null) {
  try {
    const value = window.localStorage.getItem(key);
    return value === null ? fallback : value;
  } catch {
    return fallback;
  }
}

export function lsSet(key, value) {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function lsRemove(key) {
  try {
    window.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}
