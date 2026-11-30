import { describe, it, expect } from 'vitest';
import { faqs, FAQ_CATEGORIES } from '../../src/data/faq.js';
import { getSource } from '../../src/data/sources.js';

describe('FAQ data', () => {
  it('has at least 60 entries', () => {
    expect(faqs.length).toBeGreaterThanOrEqual(60);
  });

  it('has unique ids', () => {
    const ids = faqs.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('every entry has English and Turkish question and answer', () => {
    for (const f of faqs) {
      expect(f.q?.length, `${f.id} missing q`).toBeGreaterThan(0);
      expect(f.qTr?.length, `${f.id} missing qTr`).toBeGreaterThan(0);
      expect(f.a?.length, `${f.id} missing a`).toBeGreaterThan(0);
      expect(f.aTr?.length, `${f.id} missing aTr`).toBeGreaterThan(0);
    }
  });

  it('every entry uses a known category', () => {
    for (const f of faqs) {
      expect(FAQ_CATEGORIES, `${f.id} has unknown category ${f.category}`).toContain(f.category);
    }
  });

  it('every referenced sourceId resolves to a real source record', () => {
    for (const f of faqs) {
      for (const sourceId of f.sourceIds) {
        expect(getSource(sourceId), `${f.id} references unknown source ${sourceId}`).not.toBeNull();
      }
    }
  });

  it('no yes/no answer about J-1 returning-worker status gives a misleading bare "yes"', () => {
    const j1Faq = faqs.find((f) => f.id === 'faq-32');
    expect(j1Faq.a.toLowerCase().startsWith('no')).toBe(true);
  });
});
