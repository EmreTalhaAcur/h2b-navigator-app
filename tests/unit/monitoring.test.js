import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { htmlToVisibleText, sha256Hex, parseSourceContent, diffSnapshots, fetchWithRetry } from '../../src/services/monitoring.service.js';

describe('htmlToVisibleText', () => {
  it('strips tags, scripts, styles, and comments down to readable text', () => {
    const html = `<html><head><style>.a{}</style></head><body><!-- c -->
      <script>var x=1;</script>
      <p>Hello&nbsp;<b>world</b></p>
    </body></html>`;
    expect(htmlToVisibleText(html)).toBe('Hello world');
  });

  it('decodes common HTML entities', () => {
    expect(htmlToVisibleText('<p>Tom &amp; Jerry said &quot;hi&quot; &#39;ok&#39;</p>')).toBe(`Tom & Jerry said "hi" 'ok'`);
  });
});

describe('sha256Hex', () => {
  it('is deterministic for the same input', async () => {
    const a = await sha256Hex('hello world');
    const b = await sha256Hex('hello world');
    expect(a).toBe(b);
    expect(a).toHaveLength(64);
  });

  it('differs for different input', async () => {
    const a = await sha256Hex('hello world');
    const b = await sha256Hex('hello world!');
    expect(a).not.toBe(b);
  });
});

describe('parseSourceContent', () => {
  it('returns unparsed for a source with no registered parser', () => {
    const result = parseSourceContent('no-such-source', 'some text');
    expect(result.parsingStatus).toBe('unparsed');
    expect(result.parsedData).toBeNull();
  });

  it('extracts a cap-reached mention for uscis-cap-count when the phrase matches', () => {
    const text = 'USCIS announced that the first half of fiscal year cap has been met for new H-2B workers.';
    const result = parseSourceContent('uscis-cap-count', text);
    expect(result.parsingStatus).toBe('partial');
    expect(result.parsedData.firstHalfCapReachedMentioned).toBe(true);
  });

  it('does not fabricate a match when the phrase is absent', () => {
    const result = parseSourceContent('uscis-cap-count', 'This page has unrelated content about visas in general.');
    expect(result.parsingStatus).toBe('unparsed');
    expect(result.parsedData).toBeNull();
  });

  it('extracts a premium processing fee mention for uscis-g1055', () => {
    const result = parseSourceContent('uscis-g1055', 'The premium processing fee for H-2B petitions is $1,780.');
    expect(result.parsedData.premiumProcessingFeeMentioned).toBe('$1,780');
  });
});

describe('diffSnapshots', () => {
  it('reports no change when there is no previous snapshot (first run)', () => {
    expect(diffSnapshots(null, 'abc123')).toEqual({ changed: false, reason: 'no_previous_snapshot' });
  });

  it('reports changed when hashes differ', () => {
    expect(diffSnapshots('abc', 'def').changed).toBe(true);
  });

  it('reports unchanged when hashes match', () => {
    expect(diffSnapshots('abc', 'abc').changed).toBe(false);
  });
});

describe('fetchWithRetry', () => {
  const originalFetch = globalThis.fetch;
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.useRealTimers();
  });

  it('returns the response text on success without retrying', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({ ok: true, status: 200, text: async () => '<html>ok</html>' });
    const result = await fetchWithRetry('https://example.test', { retries: 2 });
    expect(result.ok).toBe(true);
    expect(result.text).toBe('<html>ok</html>');
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
  });

  it('retries on failure up to the configured limit, then reports failure', async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new Error('network down'));
    const promise = fetchWithRetry('https://example.test', { retries: 2, backoffMs: 10 });
    await vi.runAllTimersAsync();
    const result = await promise;
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/network down/);
    expect(globalThis.fetch).toHaveBeenCalledTimes(3); // initial + 2 retries
  });
});
