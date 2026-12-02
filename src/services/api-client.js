/**
 * Thin fetch wrapper for the /api/* serverless backend. Every call
 * degrades gracefully: if the backend is unreachable (e.g. local dev
 * without `vercel dev`, or a transient network issue), callers get `null`
 * / an empty list plus `ok: false` rather than a thrown exception —
 * nothing in the UI should crash because the government-monitoring
 * backend happens to be unavailable, and nothing should claim data is
 * fresh when the fetch actually failed.
 */

const WRITE_SECRET = import.meta.env.VITE_WRITE_SECRET ?? '';

async function getJson(path) {
  try {
    const res = await fetch(path, { headers: { accept: 'application/json' } });
    if (!res.ok) return { ok: false, status: res.status, data: null };
    return { ok: true, status: res.status, data: await res.json() };
  } catch (err) {
    return { ok: false, status: null, data: null, error: err.message };
  }
}

async function postJson(path, body) {
  try {
    const res = await fetch(path, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(WRITE_SECRET ? { authorization: `Bearer ${WRITE_SECRET}` } : {})
      },
      body: JSON.stringify(body)
    });
    return { ok: res.ok, status: res.status };
  } catch (err) {
    return { ok: false, status: null, error: err.message };
  }
}

export const api = {
  getApplication: () => getJson('/api/application'),
  getWorkflowSteps: () => getJson('/api/workflow-steps'),
  getSources: () => getJson('/api/sources'),
  getFormVersions: () => getJson('/api/form-versions'),
  getCapUpdates: () => getJson('/api/cap-updates'),
  getDailyReports: (locale = 'en') => getJson(`/api/daily-report?locale=${locale}`),
  sync: (payload) => postJson('/api/sync', payload)
};
