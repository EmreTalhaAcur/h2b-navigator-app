import en from './en.json';
import tr from './tr.json';

export const DEFAULT_LOCALE = 'en';
export const SUPPORTED_LOCALES = ['en', 'tr'];
export const dictionaries = { en, tr };

const STORAGE_KEY = 'h2b_nav_locale';

export function getStoredLocale() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return SUPPORTED_LOCALES.includes(stored) ? stored : DEFAULT_LOCALE;
  } catch {
    return DEFAULT_LOCALE;
  }
}

export function setStoredLocale(locale) {
  if (!SUPPORTED_LOCALES.includes(locale)) return;
  try {
    localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    // Storage unavailable (private browsing, disabled storage) — locale
    // just won't persist across reloads, which is a safe degradation.
  }
}

/**
 * Translate a key. Falls back to English, then to the raw key, so a
 * missing Turkish string never renders as "undefined" in the UI.
 */
export function t(key, locale = DEFAULT_LOCALE) {
  const dict = dictionaries[locale] ?? dictionaries[DEFAULT_LOCALE];
  return dict[key] ?? dictionaries[DEFAULT_LOCALE][key] ?? key;
}
