const configuredUrl = process.env.SITE_URL || 'https://streamentry.github.io/Bridge/';
const parsed = new URL(configuredUrl);
if (
  !['https:', 'http:'].includes(parsed.protocol) ||
  parsed.username ||
  parsed.password ||
  parsed.search ||
  parsed.hash
) {
  throw new Error('SITE_URL must be an HTTP(S) URL without credentials, a query, or a fragment.');
}
parsed.pathname = `${parsed.pathname.replace(/\/+$/, '')}/`;

export const SITE = Object.freeze({
  url: parsed.href,
  origin: parsed.origin,
  base: parsed.pathname === '/' ? '/' : parsed.pathname.slice(0, -1),
  name: 'Bridge',
  title: 'Bridge — Practical AI skills, shared locally',
  description:
    'Free, practical AI lessons, reusable tool blueprints, and a community playbook. Learn something useful, make it your own, and pass it on.',
  locale: 'en',
  author: 'Bridge contributors',
  repository: 'https://github.com/streamentry/Bridge',
  ogImage: '/og/default.png',
  version: '0.1.3',
  releaseStage: 'ai-reviewed-pilot',
});

/** Prefix a local route exactly once, including on project-subpath hosts. */
export function withBase(path = '/') {
  const route = `/${path.replace(/^\/+/, '')}`;
  if (SITE.base === '/') return route;
  if (route === SITE.base || route.startsWith(`${SITE.base}/`)) return route;
  return `${SITE.base}${route}`;
}

export function absoluteUrl(path = '/') {
  return new URL(withBase(path), SITE.origin).href;
}

export function withoutBase(pathname) {
  if (SITE.base !== '/' && (pathname === SITE.base || pathname.startsWith(`${SITE.base}/`))) {
    return pathname.slice(SITE.base.length) || '/';
  }
  return pathname;
}
