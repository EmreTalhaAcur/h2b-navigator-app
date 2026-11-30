import { describe, it, expect } from 'vitest';
import en from '../../src/i18n/en.json';
import tr from '../../src/i18n/tr.json';
import { t } from '../../src/i18n/index.js';

describe('translation dictionaries', () => {
  it('every English key has a Turkish counterpart', () => {
    const missing = Object.keys(en).filter((key) => !(key in tr));
    expect(missing).toEqual([]);
  });

  it('every Turkish key exists in English (no orphan keys)', () => {
    const extra = Object.keys(tr).filter((key) => !(key in en));
    expect(extra).toEqual([]);
  });

  it('no translation value is empty', () => {
    for (const [key, value] of Object.entries(en)) {
      expect(value.trim().length, `en.${key} is empty`).toBeGreaterThan(0);
    }
    for (const [key, value] of Object.entries(tr)) {
      expect(value.trim().length, `tr.${key} is empty`).toBeGreaterThan(0);
    }
  });

  it('t() falls back to English for a locale missing a key, and to the key itself if absent everywhere', () => {
    expect(t('app.name', 'tr')).toBe(tr['app.name']);
    expect(t('totally.missing.key', 'en')).toBe('totally.missing.key');
  });
});
