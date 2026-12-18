import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { auditDeployment } from '../scripts/audit-deployment.mjs';

const version = '0.1.3';
const stage = 'ai-reviewed-pilot';
const revision = 'a'.repeat(40);
const lesson = 'learn/what-ai-can-and-cannot-do/';
const missing = '__bridge-deployment-audit-missing__/';

function fixture(siteUrl = 'https://example.test/Bridge/') {
  const files = new Map();
  const page = (path, notFound = false) => `<!doctype html><html><head>
    <link href="${new URL(path, siteUrl)}" rel="canonical">
    <link href="${new URL('_astro/site.css', siteUrl)}" rel="stylesheet">
    </head><body><aside class="release-notice" data-release-revision="${revision}"
    data-release-version="${version}" data-release-stage="${stage}">
    <strong>AI-reviewed pilot</strong><span>Human review and community validation pending.</span>
    </aside><main><h1>${notFound ? 'Let’s find your<br>next step.' : 'Bridge'}</h1>
    ${notFound ? '<a href="../">Back to Bridge</a>' : ''}</main></body></html>`;
  const put = (path, body, type, status = 200) =>
    files.set(new URL(path, siteUrl).href, { body, type, status });
  put('', page(''), 'text/html');
  put(lesson, page(lesson), 'text/html');
  for (const path of ['pilot/', 'pilot/task/']) put(path, page(path), 'text/html');
  put(missing, page('404/', true), 'text/html', 404);
  put('_astro/site.css', 'body { color: #193d32; }', 'text/css');
  put(
    `content/${lesson.slice(0, -1)}.md`,
    `# What AI can and cannot do\n\nCanonical: ${new URL(lesson, siteUrl)}\nHuman review pending.\nRelease: AI-reviewed pilot v${version}. Human review and community validation pending.`,
    'text/plain',
  );
  for (const name of ['facilitator-kit', 'privacy-checklist', 'pilot-host', 'pilot-task'])
    put(`downloads/bridge-${name}.pdf`, '%PDF-1.4\nExample fixture\n%%EOF', 'application/pdf');
  put(
    'rss.xml',
    `<rss version="2.0"><channel><link>${new URL(lesson, siteUrl)}</link></channel></rss>`,
    'application/xml',
  );
  put(
    'sitemap-index.xml',
    `<sitemapindex><sitemap><loc>${new URL('sitemap-0.xml', siteUrl)}</loc></sitemap></sitemapindex>`,
    'text/xml',
  );
  put(
    'sitemap-0.xml',
    `<urlset><url><loc>${new URL(lesson, siteUrl)}</loc></url></urlset>`,
    'application/xml',
  );
  put('robots.txt', `Sitemap: ${new URL('sitemap-index.xml', siteUrl)}\n`, 'text/plain');
  put('favicon.svg', '<svg xmlns="http://www.w3.org/2000/svg"></svg>', 'image/svg+xml');
  const png = Buffer.alloc(24);
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]).copy(png);
  png.writeUInt32BE(1200, 16);
  png.writeUInt32BE(630, 20);
  put('og/default.png', png, 'image/png');
  const zip = Buffer.from([80, 75, 3, 4, 0, 0, 0, 0, 80, 75, 5, 6]);
  put('downloads/bridge-offline-kit.zip', zip, 'application/zip');
  put(
    'downloads/bridge-offline-kit.zip.sha256',
    `${createHash('sha256').update(zip).digest('hex')}  bridge-offline-kit.zip\n`,
    'application/octet-stream',
  );
  const fetchImpl = async (url, options) => {
    assert.equal(options.redirect, 'manual');
    assert.ok(options.signal instanceof AbortSignal, 'Every request must have a timeout.');
    const file = files.get(url);
    return new Response(file?.body ?? 'Not found', {
      status: file?.status ?? 404,
      headers: { 'content-type': file?.type ?? 'text/plain' },
    });
  };
  const mutate = (path, fn) => {
    const file = files.get(new URL(path, siteUrl).href);
    file.body = fn(file.body);
  };
  const audit = (options = {}) =>
    auditDeployment({
      deploymentUrl: siteUrl,
      siteUrl,
      version,
      stage,
      revision,
      fetchImpl,
      ...options,
    });
  return { files, put, mutate, audit, fetchImpl, siteUrl };
}

test('a published pilot passes on a root, project, and nested site path', async (t) => {
  for (const site of [
    'https://example.test/',
    'https://example.test/Bridge/',
    'https://example.test/community/bridge/',
  ]) {
    await t.test(site, async () => {
      const report = await fixture(site).audit();
      assert.deepEqual(report.errors, []);
      assert.equal(report.ok, true);
      assert.equal(report.checks.length, 19);
      assert.ok(report.checks.every((check) => check.ok));
      assert.equal(report.release.revision, revision);
      assert.match(report.archiveSha256, /^[a-f0-9]{64}$/);
    });
  }
});

test('a stale learner link and a broken host PDF both fail the live checks', async () => {
  const f = fixture();
  f.put('pilot/task/', '<html>old task</html>', 'text/html');
  f.put('downloads/bridge-pilot-host.pdf', '%PDF-1.4', 'application/pdf');
  const result = await f.audit();
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((error) => error.startsWith('pilot/task/')));
  assert.ok(result.errors.some((error) => error.includes('bridge-pilot-host.pdf')));
});

test('stale releases, wrong canonicals, and missing pending-review text fail independently', async (t) => {
  const cases = [
    [
      'wrong version',
      (html) => html.replace('data-release-version="0.1.3"', 'data-release-version="0.1.2"'),
      /Wrong release version/,
    ],
    ['wrong revision', (html) => html.replace(revision, 'b'.repeat(40)), /Wrong release revision/],
    ['wrong stage', (html) => html.replace(stage, 'validated'), /Wrong release stage/],
    [
      'wrong canonical',
      (html) =>
        html.replace('href="https://example.test/Bridge/learn/', 'href="https://wrong.test/learn/'),
      /Canonical URL/,
    ],
    ['hidden notice', (html) => html.replace('<aside ', '<aside hidden '), /must not be hidden/],
    [
      'commented notice',
      (html) => html.replace('<aside ', '<!-- <aside ').replace('</aside>', '</aside> -->'),
      /visible AI-reviewed pilot notice/,
    ],
    [
      'missing pending status',
      (html) => html.replace('Human review and community validation pending.', 'Review complete.'),
      /must remain visibly pending/,
    ],
  ];
  for (const [name, mutate, expected] of cases)
    await t.test(name, async () => {
      const f = fixture();
      f.mutate(lesson, mutate);
      const report = await f.audit();
      assert.equal(report.ok, false);
      assert.match(report.errors.join('\n'), expected);
    });
});

test('both soft 404 rewrites and generic host error pages fail', async (t) => {
  await t.test('HTTP 200 is not a 404', async () => {
    const f = fixture();
    f.files.get(new URL(missing, f.siteUrl).href).status = 200;
    assert.match((await f.audit()).errors.join('\n'), /Expected HTTP 404, received 200/);
  });
  await t.test('a host missing-site response is not Bridge’s custom 404', async () => {
    const f = fixture();
    f.put(
      missing,
      '<html><body>There isn’t a GitHub Pages site here.</body></html>',
      'text/html',
      404,
    );
    assert.equal((await f.audit()).ok, false);
  });
});

test('stale or missing pilot status in a Markdown download fails', async (t) => {
  for (const status of [
    'Release: AI-reviewed pilot v0.1.2. Human review and community validation pending.',
    '',
  ]) {
    await t.test(status ? 'stale version' : 'missing status', async () => {
      const f = fixture();
      f.mutate(`content/${lesson.slice(0, -1)}.md`, (markdown) =>
        markdown.replace(/^Release:.*$/m, status),
      );
      const report = await f.audit();
      assert.equal(report.ok, false);
      assert.match(
        report.errors.join('\n'),
        /Markdown must identify the current pilot version and pending human\/community validation/,
      );
    });
  }
});

test('missing assets, disguised HTML downloads, and corrupt archive checksums fail', async (t) => {
  await t.test('missing stylesheet', async () => {
    const f = fixture();
    f.files.delete(new URL('_astro/site.css', f.siteUrl).href);
    assert.match(
      (await f.audit()).errors.join('\n'),
      /_astro\/site.css: Expected HTTP 200, received 404/,
    );
  });
  await t.test('HTML pretending to be a PDF', async () => {
    const f = fixture();
    f.put('downloads/bridge-facilitator-kit.pdf', '<html>Not found</html>', 'application/pdf');
    assert.match((await f.audit()).errors.join('\n'), /Expected PDF bytes/);
  });
  await t.test('old or damaged archive', async () => {
    const f = fixture();
    f.mutate('downloads/bridge-offline-kit.zip.sha256', (text) =>
      text.replace(/^[a-f0-9]{64}/, '0'.repeat(64)),
    );
    assert.match((await f.audit()).errors.join('\n'), /SHA-256 does not match/);
  });
});

test('a stale ZIP and matching published checksum must still match the tested build', async () => {
  const f = fixture();
  const original = f.files.get(new URL('downloads/bridge-offline-kit.zip', f.siteUrl).href).body;
  const expectedOfflineSha256 = createHash('sha256').update(original).digest('hex');
  assert.equal((await f.audit({ expectedOfflineSha256 })).ok, true);
  const staleArchive = Buffer.from(original);
  staleArchive[4] = 1;
  f.put('downloads/bridge-offline-kit.zip', staleArchive, 'application/zip');
  f.put(
    'downloads/bridge-offline-kit.zip.sha256',
    `${createHash('sha256').update(staleArchive).digest('hex')}  bridge-offline-kit.zip\n`,
    'text/plain',
  );
  const report = await f.audit({ expectedOfflineSha256 });
  assert.equal(report.ok, false);
  assert.equal(report.expectedOfflineSha256, expectedOfflineSha256);
  assert.match(report.errors.join('\n'), /SHA-256 does not match the browser-tested build/);
  assert.doesNotMatch(report.errors.join('\n'), /does not match the published checksum/);
});

test('network failures and insecure URLs cannot be reported as verified deployments', async () => {
  const f = fixture();
  const report = await f.audit({
    fetchImpl: async () => {
      throw new Error('Connection failed');
    },
  });
  assert.equal(report.ok, false);
  assert.ok(report.errors.some((error) => error.includes('Connection failed')));
  await assert.rejects(
    () => f.audit({ deploymentUrl: 'http://example.test/Bridge/' }),
    /requires HTTPS/,
  );
  const redirect = await f.audit({
    fetchImpl: async () =>
      new Response(null, { status: 302, headers: { location: 'http://example.test/Bridge/' } }),
  });
  assert.match(redirect.errors.join('\n'), /must preserve HTTPS/);
});
