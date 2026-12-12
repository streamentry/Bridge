import { SITE, absoluteUrl } from '../lib/site';

export function GET() {
  return new Response(
    `# Bridge crawler preferences
# Effective only when served as the origin-root /robots.txt.
# A project subpath cannot control the host's root crawler policy.
# Public content only. These directives are not access control.

User-agent: *
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: GPTBot
Disallow: /

User-agent: Google-Extended
Disallow: /

User-agent: CCBot
Disallow: /

Sitemap: ${absoluteUrl('/sitemap-index.xml')}
# Configured site: ${SITE.url}
`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
}
