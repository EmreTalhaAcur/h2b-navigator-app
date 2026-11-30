/**
 * Minimal hash-based client router. Hash routing keeps deep links working
 * on any static host without mandatory server-side rewrite configuration
 * (Vercel's vercel.json still adds a rewrite for clean-URL support, but the
 * app works even without it).
 */

const routes = [];

export function registerRoute(pattern, render) {
  routes.push({ pattern, render });
}

function matchRoute(path) {
  for (const route of routes) {
    const params = matchPattern(route.pattern, path);
    if (params) return { route, params };
  }
  return null;
}

function matchPattern(pattern, path) {
  const patternParts = pattern.split('/').filter(Boolean);
  const pathParts = path.split('/').filter(Boolean);
  if (patternParts.length !== pathParts.length) return null;
  const params = {};
  for (let i = 0; i < patternParts.length; i++) {
    const p = patternParts[i];
    if (p.startsWith(':')) {
      params[p.slice(1)] = decodeURIComponent(pathParts[i]);
    } else if (p !== pathParts[i]) {
      return null;
    }
  }
  return params;
}

function currentPath() {
  const hash = window.location.hash.slice(1);
  return hash || '/';
}

export function navigate(path) {
  window.location.hash = path;
}

export function startRouter(mountEl, notFoundRender) {
  async function render() {
    const path = currentPath();
    const match = matchRoute(path);
    mountEl.innerHTML = '';
    mountEl.setAttribute('aria-busy', 'true');
    try {
      if (match) {
        await match.route.render(mountEl, match.params);
      } else {
        await notFoundRender(mountEl);
      }
    } finally {
      mountEl.removeAttribute('aria-busy');
      mountEl.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }
  window.addEventListener('hashchange', render);
  window.addEventListener('DOMContentLoaded', render);
  render();
}
