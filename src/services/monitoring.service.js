/**
 * Government source monitoring: fetch, hash, and best-effort parse.
 *
 * Deliberately conservative: this does NOT try to robustly parse
 * arbitrary government HTML into structured fields. Real government pages
 * change markup often enough that confident structured extraction would
 * be fragile and would risk presenting a mis-parsed value as fact. Instead:
 *
 *  1. Always compute a content hash of the visible text, so "did this page
 *     change at all since we last checked" is reliable even when nothing
 *     else is.
 *  2. Attempt a small set of narrow, well-anchored regex extractions for
 *     specific known phrases (e.g. "H-2B cap... reached" language). If a
 *     pattern doesn't match, the field is left unset and `parsingStatus`
 *     reflects that honestly — never a fabricated fallback value.
 *  3. Network calls go through `fetchWithRetry`, which applies a timeout,
 *     a small number of retries with backoff, and never attempts to
 *     bypass CAPTCHAs, logins, or other access restrictions — a blocked
 *     or failing fetch is reported as such, not silently retried forever.
 */

/** Strip tags/scripts/styles and collapse whitespace, for hashing and excerpts. */
export function htmlToVisibleText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

/** Deterministic hex hash (Web Crypto SHA-256), works in both Node and browser runtimes. */
export async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Narrow, best-effort extraction patterns. Each returns null (not a guess)
 * when it doesn't find a confident match. Keyed by government_sources.id.
 */
const PARSERS = {
  'uscis-cap-count': (text) => {
    const result = {};
    const capReachedMatch = text.match(/first half[^.]{0,120}?(?:cap|limit)[^.]{0,80}?(met|reached)/i);
    if (capReachedMatch) result.firstHalfCapReachedMentioned = true;
    const secondHalfMatch = text.match(/second half[^.]{0,120}?(?:cap|limit)[^.]{0,80}?(met|reached)/i);
    if (secondHalfMatch) result.secondHalfCapReachedMentioned = true;
    const supplementalMatch = text.match(/suppl\w*\s+(?:allocation|visas?)[^.]{0,160}/i);
    if (supplementalMatch) result.supplementalMention = supplementalMatch[0].trim();
    return Object.keys(result).length > 0 ? result : null;
  },
  'uscis-g1055': (text) => {
    const premiumFeeMatch = text.match(/premium processing[^.]{0,200}?\$([\d,]+)/i);
    const result = {};
    if (premiumFeeMatch) result.premiumProcessingFeeMentioned = `$${premiumFeeMatch[1]}`;
    return Object.keys(result).length > 0 ? result : null;
  },
  'flag-processing-times': (text) => {
    const monthMatch = text.match(/(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}/);
    const result = {};
    if (monthMatch) result.mostRecentReportingMonthMentioned = monthMatch[0];
    return Object.keys(result).length > 0 ? result : null;
  },
  'reginfo-eta9141-history': (text) => parseOmbHistoryPage(text),
  'reginfo-eta9142b-history': (text) => parseOmbHistoryPage(text)
};

/**
 * reginfo.gov's "OMB Control Number History" pages list ICR entries as
 * plain rows in reading order: ICR ref number, request type, date received
 * by OIRA, then (once concluded) a conclusion date and conclusion action.
 * The most recent entry is first. If it has only one date, it's still
 * pending at OIRA; two dates means it has been concluded, and the text
 * right after the second date is the conclusion action (e.g. "Approved
 * without change"). This was written against real captured text from
 * https://www.reginfo.gov/public/do/PRAOMBHistory?ombControlNumber=1205-0508
 * (see tests/unit/monitoring.test.js for that exact fixture), not a guess.
 */
function parseOmbHistoryPage(text) {
  const refMatches = [...text.matchAll(/\d{6}-\d{4}-\d{3}/g)];
  if (refMatches.length === 0) return null;

  const startIdx = refMatches[0].index;
  const endIdx = refMatches.length > 1 ? refMatches[1].index : text.indexOf('Something went wrong', startIdx);
  const entryText = text.slice(startIdx, endIdx > startIdx ? endIdx : text.length);

  const dateMatches = [...entryText.matchAll(/\d{2}\/\d{2}\/\d{4}/g)];
  const result = { mostRecentIcrRefNumber: refMatches[0][0] };

  if (dateMatches.length >= 2) {
    result.status = 'concluded';
    result.dateReceivedByOira = dateMatches[0][0];
    result.conclusionDate = dateMatches[1][0];
    const afterConclusionDate = entryText.slice(entryText.indexOf(dateMatches[1][0]) + dateMatches[1][0].length).trim();
    if (afterConclusionDate) result.conclusionAction = afterConclusionDate.slice(0, 80).trim();
  } else if (dateMatches.length === 1) {
    result.status = 'pending';
    result.dateReceivedByOira = dateMatches[0][0];
  } else {
    return null; // Unexpected shape — don't guess.
  }

  return result;
}

export function parseSourceContent(sourceId, visibleText) {
  const parser = PARSERS[sourceId];
  if (!parser) {
    return { parsedData: null, parsingStatus: 'unparsed' };
  }
  const parsedData = parser(visibleText);
  return {
    parsedData,
    parsingStatus: parsedData ? 'partial' : 'unparsed'
  };
}

export async function fetchWithRetry(url, { timeoutMs = 15_000, retries = 2, backoffMs = 1000 } = {}) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: { 'User-Agent': 'H2BNavigatorMonitor/1.0 (+personal, non-commercial, respects robots.txt)' }
      });
      clearTimeout(timer);
      const text = await response.text();
      return { ok: response.ok, status: response.status, text };
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, backoffMs * (attempt + 1)));
      }
    }
  }
  return { ok: false, status: null, text: null, error: lastError?.message ?? 'fetch failed' };
}

/** Decide whether a new snapshot represents a change worth a government_updates row. */
export function diffSnapshots(previousHash, currentHash) {
  if (!previousHash) return { changed: false, reason: 'no_previous_snapshot' };
  return { changed: previousHash !== currentHash, reason: previousHash !== currentHash ? 'hash_mismatch' : 'unchanged' };
}
