import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { auditSite, checkPageMetadata, normalizeSiteUrl } from '../scripts/audit-seo.mjs';

const description = 'Practical lessons and safe exercises for learning to use AI in your local community.';

function page(site, path = '', options = {}) {
  const canonical = new URL(path, site).href;
  const title = options.title ?? (path ? `About our local Bridge project` : 'Learn useful AI skills with Bridge');
  const summary = options.description ?? (path ? 'Find out how Bridge shares free AI lessons, practical tools, and an open community playbook.' : description);
  return `<!doctype html><html lang="en"><head>
    <title>${title}</title>
    <meta content="${summary}" name="description">
    <link href="${canonical}" rel="canonical">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="${options.noindex ? 'noindex, follow' : 'index, follow'}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${summary}">
    <meta property="og:url" content="${canonical}">
    <meta property="og:image" content="${new URL('og/default.png', site)}">
    <meta property="og:image:alt" content="Bridge: practical AI skills for everyone">
    <meta name="twitter:card" content="summary_large_image">
    <script type="application/ld+json">{"@context":"https://schema.org","@type":"WebPage","name":"Bridge"}</script>
    </head><body><a href="#content">Skip to content</a><main id="content"><h1>${title}</h1>
    <h2 id="practice">Practice together</h2><p>${summary}</p>${options.extra ?? ''}</main></body></html>`;
}

function fixture(t, site = 'https://example.test/Bridge/') {
  const dir = mkdtempSync(join(tmpdir(), 'bridge-audit-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const put = (path, contents) => {
    const file = join(dir, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, contents);
  };
  const mutate = (path, fn) => put(path, fn(readFileSync(join(dir, path), 'utf8')));
  put('index.html', page(site, '', { extra: `<a href="${new URL('about/#practice', site)}">About this work</a>` }));
  put('about/index.html', page(site, 'about/'));
  put('404.html', page(site, '404/', {
    title: 'Page not found | Bridge',
    description: 'This page could not be found. Return to the Bridge lessons or find a practical AI blueprint.',
    noindex: true,
  }));
  const png = Buffer.alloc(24);
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]).copy(png);
  png.writeUInt32BE(1200, 16);
  png.writeUInt32BE(630, 20);
  put('og/default.png', png);
  put('sitemap-index.xml', `<?xml version="1.0"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>${new URL('sitemap-0.xml', site)}</loc></sitemap></sitemapindex>`);
  put('sitemap-0.xml', `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${site}</loc></url><url><loc>${new URL('about/', site)}</loc></url></urlset>`);
  put('robots.txt', `User-agent: *\nAllow: /\n\nUser-agent: GPTBot\nDisallow: /\n\nSitemap: ${new URL('sitemap-index.xml', site)}\n`);
  put('rss.xml', `<?xml version="1.0"?><rss version="2.0"><channel><title>Bridge lessons</title><description>${description}</description><link>${site}</link><item><title>Bridge lessons</title><description>${description}</description><link>${site}</link><pubDate>Sat, 12 Dec 2026 00:00:00 GMT</pubDate></item></channel></rss>`);
  put('llms.txt', `# Bridge\n\n[Learn with Bridge](${site})\n[About Bridge](${new URL('about/', site)})\n`);
  return { dir, site, put, mutate, audit: (options = {}) => auditSite({ dist: dir, siteUrl: site, ...options }) };
}

test('complete static sites pass at root, repository, and nested base paths', async (t) => {
  for (const site of ['https://example.test/', 'https://example.test/Bridge/', 'https://example.test/community/bridge/']) {
    await t.test(site, (t) => {
      const result = fixture(t, site).audit();
      assert.deepEqual(result.errors, []);
      assert.equal(result.pages, 3);
      assert.equal(result.indexed, 2);
    });
  }
});

test('DOM parsing accepts reordered attributes and decodes character entities', () => {
  const site = 'https://example.test/';
  const html = page(site, '', { title: 'Learn &amp; share AI skills with Bridge' }).replaceAll('name="description"', "name='description'");
  const result = checkPageMetadata({ html, path: 'index.html', url: site });
  assert.deepEqual(result.errors, []);
  assert.equal(result.title, 'Learn & share AI skills with Bridge');
});

test('metadata regressions are rejected independently', async (t) => {
  const cases = [
    ['missing title', (html) => html.replace(/<title>.*?<\/title>/, ''), /exactly one <title>/],
    ['duplicate h1', (html) => html.replace('</main>', '<h1>Second heading</h1></main>'), /exactly one <h1>/],
    ['duplicate canonical', (html) => html.replace('</head>', '<link rel="canonical" href="https://example.test/"></head>'), /exactly one canonical/],
    ['relative canonical', (html) => html.replace('href="https://example.test/" rel="canonical"', 'href="/" rel="canonical"'), /absolute URL/],
    ['wrong canonical', (html) => html.replace('href="https://example.test/" rel="canonical"', 'href="https://wrong.test/" rel="canonical"'), /does not match/],
    ['malformed JSON-LD', (html) => html.replace('"@type":"WebPage"', '"@type":invalid'), /invalid JSON/],
    ['duplicate schema entities', (html) => html.replace('{"@context":"https://schema.org","@type":"WebPage","name":"Bridge"}', '{"@context":"https://schema.org","@graph":[{"@id":"https://example.test/#page","@type":"WebPage"},{"@id":"https://example.test/#page","@type":"LearningResource"}]}'), /duplicate JSON-LD entity @id/],
    ['missing description', (html) => html.replace(/<meta content="[^"]+" name="description">/, ''), /exactly one meta description/],
  ];
  for (const [name, mutate, expected] of cases) await t.test(name, () => {
    const errors = checkPageMetadata({ html: mutate(page('https://example.test/')), path: 'index.html', url: 'https://example.test/' }).errors;
    assert.ok(errors.some((error) => expected.test(error)), errors.join('\n'));
  });
});

test('reused page metadata is detected across the site', (t) => {
  const f = fixture(t);
  f.put('about/index.html', page(f.site, 'about/', { title: 'Learn useful AI skills with Bridge', description }));
  assert.ok(f.audit().errors.some((error) => error.includes('duplicate title')));
  assert.ok(f.audit().errors.some((error) => error.includes('duplicate description')));
});

test('broken internal pages, assets, and fragments fail the audit', (t) => {
  const f = fixture(t);
  f.mutate('index.html', (html) => html.replace('</main>', '<a href="missing/">Missing</a><a href="about/#missing">Missing section</a><img src="gone.png" alt="Example"></main>'));
  const errors = f.audit().errors.join('\n');
  assert.match(errors, /broken internal URL:.*missing/);
  assert.match(errors, /broken fragment:.*#missing/);
  assert.match(errors, /broken internal URL:.*gone.png/);
});

test('root-relative links cannot silently escape a repository deployment', (t) => {
  const f = fixture(t);
  f.mutate('index.html', (html) => html.replace('</main>', '<a href="/about/">Broken base path</a></main>'));
  assert.ok(f.audit().errors.some((error) => error.includes('escapes the configured base path')));
});

test('a noindex page cannot appear in the sitemap', (t) => {
  const f = fixture(t);
  f.mutate('sitemap-0.xml', (xml) => xml.replace('</urlset>', `<url><loc>${new URL('404/', f.site)}</loc></url></urlset>`));
  assert.ok(f.audit().errors.some((error) => error.includes('Noindex page appears in sitemap')));
});

test('public pages cannot silently opt out of indexing', (t) => {
  const f = fixture(t);
  f.mutate('about/index.html', (html) => html.replace('content="index, follow"', 'content="noindex, follow"'));
  assert.ok(f.audit().errors.some((error) => error.includes('accidentally marked noindex')));
});

test('a public page omitted from the sitemap fails', (t) => {
  const f = fixture(t);
  f.mutate('sitemap-0.xml', (xml) => xml.replace(`<url><loc>${new URL('about/', f.site)}</loc></url>`, ''));
  assert.ok(f.audit().errors.some((error) => error.includes('indexable page missing from sitemap')));
});

test('training opt-out is permitted but search crawler blocking fails', (t) => {
  const f = fixture(t);
  assert.deepEqual(f.audit().errors, []);
  f.mutate('robots.txt', (robots) => robots.replace('User-agent: *\nAllow: /', 'User-agent: *\nDisallow: /'));
  assert.ok(f.audit().errors.some((error) => error.includes('blocks public search crawling')));
});

test('robots respects specific allow rules and detects a blocked project prefix', (t) => {
  const f = fixture(t);
  f.put('robots.txt', `User-agent: *\nDisallow: /\nAllow: /Bridge/\nSitemap: ${new URL('sitemap-index.xml', f.site)}\n`);
  assert.deepEqual(f.audit().errors, []);
  f.put('robots.txt', `User-agent: *\nDisallow: /Bridge\nSitemap: ${new URL('sitemap-index.xml', f.site)}\n`);
  assert.ok(f.audit().errors.some((error) => error.includes('blocks public search crawling')));
  f.put('robots.txt', `User-agent: *\nDisallow:\n\nUser-agent: GPTBot\nDisallow: /\nSitemap: ${new URL('sitemap-index.xml', f.site)}\n`);
  assert.deepEqual(f.audit().errors, []);
});

test('PDF download links cannot point to an error page or truncated file', (t) => {
  const f = fixture(t);
  f.mutate('index.html', (html) => html.replace('</main>', '<a href="downloads/kit.pdf">Download kit</a></main>'));
  f.put('downloads/kit.pdf', '<html><h1>Download failed</h1></html>');
  assert.ok(f.audit().errors.some((error) => error.includes('download is not a PDF')));
  f.put('downloads/kit.pdf', `%PDF-1.4\n${' '.repeat(100)}`);
  assert.ok(f.audit().errors.some((error) => error.includes('PDF appears truncated')));
  f.put('downloads/kit.pdf', `%PDF-1.4\n${' '.repeat(100)}\n%%EOF`);
  assert.deepEqual(f.audit().errors, []);
  assert.ok(f.audit({ requiredDownloads: ['downloads/missing.pdf'] }).errors.some((error) => error.includes('Required download: broken internal URL')));
});

test('RSS and llms.txt cannot advertise nonexistent content', (t) => {
  const f = fixture(t);
  f.mutate('rss.xml', (xml) => xml.replace(`<link>${f.site}</link><pubDate>`, `<link>${new URL('draft/', f.site)}</link><pubDate>`));
  f.mutate('llms.txt', (text) => `${text}[Missing page](${new URL('missing/', f.site)})\n`);
  const errors = f.audit().errors.join('\n');
  assert.match(errors, /RSS item is not a public page/);
  assert.match(errors, /llms.txt: broken internal URL/);
});

test('social images must meet the published size requirements', (t) => {
  const f = fixture(t);
  const bytes = readFileSync(join(f.dir, 'og/default.png'));
  bytes.writeUInt32BE(600, 16);
  f.put('og/default.png', bytes);
  assert.ok(f.audit().errors.some((error) => error.includes('1200×630')));
});

test('draft leakage and missing Markdown companions are detected', (t) => {
  const f = fixture(t);
  f.put('source/learn/private.md', '---\ndraft: true\n---\nPrivate draft.');
  f.put('content/learn/private.md', 'Accidentally published draft.');
  f.put('source/tools/published.md', '---\ndraft: false\n---\nPublic blueprint.');
  const errors = f.audit({ sourceDir: join(f.dir, 'source') }).errors.join('\n');
  assert.match(errors, /Draft content was published: learn\/private/);
  assert.match(errors, /Published content lacks a Markdown companion: tools\/published/);
});

test('content without an explicit draft: false is a draft, as the content schema says', async (t) => {
  const drafts = {
    unmarked: '---\ntitle: No draft key\n---\nBody.',
    commented: '---\ndraft: true # waiting for review\n---\nBody.',
    capitalized: '---\ndraft: True\n---\nBody.',
    quoted: '---\ndraft: "false"\n---\nBody.',
    nested: '---\nsteps:\n  draft: false\n---\nBody.',
    broken: '---\ndraft: [false\n---\nBody.',
    bare: 'No frontmatter at all.',
  };
  await t.test('an unpublished draft is not reported as a missing page', () => {
    const f = fixture(t);
    for (const [slug, source] of Object.entries(drafts)) f.put(`source/learn/${slug}.md`, source);
    assert.deepEqual(f.audit({ sourceDir: join(f.dir, 'source') }).errors, []);
  });
  await t.test('a published draft is reported as leaked', () => {
    const f = fixture(t);
    for (const [slug, source] of Object.entries(drafts)) {
      f.put(`source/learn/${slug}.md`, source);
      f.put(`content/learn/${slug}.md`, 'Accidentally published draft.');
    }
    const errors = f.audit({ sourceDir: join(f.dir, 'source') }).errors;
    for (const slug of Object.keys(drafts)) assert.ok(errors.includes(`Draft content was published: learn/${slug}`), slug);
    assert.equal(errors.length, Object.keys(drafts).length);
  });
  await t.test('explicit draft: false still requires the page and its companion', () => {
    const f = fixture(t);
    f.put('source/learn/public.md', '---\r\ndraft: false # included in the pilot\r\n---\r\nBody.');
    const errors = f.audit({ sourceDir: join(f.dir, 'source') }).errors.join('\n');
    assert.match(errors, /Published content lacks an HTML page: learn\/public/);
    assert.match(errors, /Published content lacks a Markdown companion: learn\/public/);
  });
});

test('SITE_URL normalization rejects credentials and ambiguous URLs', () => {
  assert.equal(normalizeSiteUrl('https://example.test/Bridge').href, 'https://example.test/Bridge/');
  assert.throws(() => normalizeSiteUrl('https://user:secret@example.test/'));
  assert.throws(() => normalizeSiteUrl('https://example.test/?source=preview'));
  assert.throws(() => normalizeSiteUrl('file:///private/'));
});
