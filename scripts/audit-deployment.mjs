import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import { SITE } from '../config/site.mjs';

const lesson = 'learn/what-ai-can-and-cannot-do/';
const unknownRoute = '__bridge-deployment-audit-missing__/';
const xmlTypes = /^(?:application\/(?:rss\+xml|xml)|text\/xml)$/;

function httpsUrl(value) {
  const url = new URL(value);
  assert.equal(url.protocol, 'https:', 'Deployment verification requires HTTPS.');
  assert.ok(
    !url.username && !url.password && !url.search && !url.hash,
    'Site URLs must not contain credentials, a query, or a fragment.',
  );
  url.pathname = `${url.pathname.replace(/\/+$/, '')}/`;
  return url.href;
}

function attributes(source) {
  return Object.fromEntries(
    [...source.matchAll(/([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g)].map(
      (match) => [match[1].toLowerCase(), match[2] ?? match[3] ?? match[4] ?? ''],
    ),
  );
}

function textContent(source) {
  return source
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(?:nbsp|#160);/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function checkPage(html, canonical, { version, stage, revision }, missing = false) {
  const source = html.replace(/<!--[\s\S]*?-->/g, '');
  const canonicals = [...source.matchAll(/<link\b([^>]*)>/gi)]
    .map((match) => attributes(match[1]))
    .filter((attrs) => attrs.rel === 'canonical');
  assert.equal(canonicals.length, 1, 'Expected exactly one canonical URL.');
  assert.equal(canonicals[0].href, canonical, 'Canonical URL does not match the configured site.');
  const notices = [
    ...source.matchAll(/<([a-z][\w:-]*)\b([^>]*\bdata-release-stage\b[^>]*)>([\s\S]*?)<\/\1\s*>/gi),
  ];
  assert.equal(notices.length, 1, 'Expected one visible AI-reviewed pilot notice.');
  const notice = notices[0];
  const attrs = attributes(notice[2]);
  assert.equal(attrs['data-release-stage'], stage, 'Wrong release stage.');
  assert.equal(
    attrs['data-release-version'],
    version,
    'Wrong release version; an older deployment may still be cached.',
  );
  if (revision)
    assert.equal(
      attrs['data-release-revision'],
      revision,
      'Wrong release revision; the deployed commit must match the tested commit.',
    );
  assert.ok(
    !Object.hasOwn(attrs, 'hidden') &&
      attrs['aria-hidden'] !== 'true' &&
      !/display\s*:\s*none|visibility\s*:\s*hidden/i.test(attrs.style ?? ''),
    'Pilot notice must not be hidden.',
  );
  const noticeText = textContent(notice[3]);
  assert.ok(
    noticeText.includes('AI-reviewed pilot'),
    'Pilot label must be present as text in the notice.',
  );
  assert.ok(
    noticeText.includes('Human review and community validation pending.'),
    'Human review and community validation must remain visibly pending.',
  );
  assert.match(source, /<main\b[^>]*>/i, 'Expected Bridge reading content.');
  if (missing) {
    assert.match(
      textContent(source),
      /Let’s find your next step\./,
      'Expected Bridge’s custom 404 page, not a host error page.',
    );
    assert.match(
      textContent(source),
      /Back to Bridge/,
      'Expected a recovery link on the custom 404 page.',
    );
  }
}

/** Check the deployed host without installing any packages or executing its JavaScript. */
export async function auditDeployment({
  deploymentUrl = SITE.url,
  siteUrl = SITE.url,
  version = SITE.version,
  stage = SITE.releaseStage,
  revision = process.env.GITHUB_SHA,
  expectedOfflineSha256 = process.env.EXPECTED_OFFLINE_SHA256,
  fetchImpl = fetch,
  deadline = Date.now() + 180_000,
  requestTimeoutMs = 10_000,
} = {}) {
  const deployed = httpsUrl(deploymentUrl);
  const canonicalSite = httpsUrl(siteUrl);
  assert.equal(
    stage,
    'ai-reviewed-pilot',
    'This audit requires an explicitly labeled AI-reviewed pilot.',
  );
  if (expectedOfflineSha256) {
    assert.match(
      expectedOfflineSha256,
      /^[a-f0-9]{64}$/i,
      'Expected offline archive SHA-256 is invalid.',
    );
  }
  const checks = [];
  const errors = [];
  const release = { version, stage, ...(revision ? { revision } : {}) };
  const canonical = (path) => new URL(path, canonicalSite).href;

  async function resource(path, types, validate, status = 200) {
    const check = { path: path || '/', url: new URL(path, deployed).href, ok: false };
    checks.push(check);
    try {
      const remaining = deadline - Date.now();
      assert.ok(remaining > 0, 'Deployment verification deadline reached.');
      const signal = AbortSignal.timeout(Math.min(requestTimeoutMs, remaining));
      let url = check.url;
      let response;
      // Permit only an HTTPS redirect to this resource at the configured canonical site.
      for (let redirects = 0; redirects <= 3; redirects += 1) {
        response = await fetchImpl(url, {
          redirect: 'manual',
          signal,
          headers: { 'Cache-Control': 'no-cache' },
        });
        if (![301, 302, 303, 307, 308].includes(response.status)) break;
        assert.ok(redirects < 3, 'Too many HTTP redirects.');
        const next = new URL(response.headers.get('location'), url);
        assert.equal(next.protocol, 'https:', 'HTTP redirects must preserve HTTPS.');
        assert.ok(
          next.href === canonical(path) || next.href === check.url,
          'Unexpected redirect outside the configured deployment.',
        );
        await response.body?.cancel();
        url = next.href;
      }
      check.url = url;
      check.status = response.status;
      check.contentType = (response.headers.get('content-type') ?? '')
        .split(';')[0]
        .trim()
        .toLowerCase();
      assert.equal(
        response.status,
        status,
        `Expected HTTP ${status}, received ${response.status}.`,
      );
      assert.match(check.contentType, types, 'Unexpected content type.');
      const body = Buffer.from(await response.arrayBuffer());
      check.bytes = body.length;
      assert.ok(body.length > 0, 'Response body is empty.');
      validate(body);
      check.ok = true;
      return body;
    } catch (error) {
      check.error = error.message;
      errors.push(`${path || '/'}: ${error.message}`);
      return null;
    }
  }

  const home = await resource('', /^text\/html$/, (body) =>
    checkPage(body.toString(), canonicalSite, release),
  );
  const styles = home
    ? [...home.toString().matchAll(/<link\b([^>]*)>/gi)]
        .map((match) => attributes(match[1]))
        .filter((attrs) => attrs.rel === 'stylesheet')
        .map((attrs) => attrs.href)
    : [];
  if (home && !styles.length) errors.push('/: No stylesheet linked from the deployed homepage.');

  const cssChecks = styles.map((href) => {
    const url = new URL(href, canonicalSite);
    if (!url.href.startsWith(canonicalSite) || url.search || url.hash) {
      errors.push(`Stylesheet escapes the configured site: ${href}`);
      return Promise.resolve(null);
    }
    return resource(url.href.slice(canonicalSite.length), /^text\/css$/, (body) => {
      assert.match(body.toString(), /\{[^}]+\}/, 'Expected stylesheet rules.');
      assert.doesNotMatch(
        body.toString(),
        /<!doctype html|<html\b/i,
        'CSS URL returned an HTML page.',
      );
    });
  });

  const pdfCheck = (body) => {
    assert.equal(body.subarray(0, 5).toString(), '%PDF-', 'Expected PDF bytes.');
    assert.ok(body.subarray(-1024).includes('%%EOF'), 'PDF appears truncated.');
  };
  const requests = [
    ...cssChecks,
    resource(lesson, /^text\/html$/, (body) =>
      checkPage(body.toString(), canonical(lesson), release),
    ),
    resource(
      unknownRoute,
      /^text\/html$/,
      (body) => checkPage(body.toString(), canonical('404/'), release, true),
      404,
    ),
    resource(`content/${lesson.slice(0, -1)}.md`, /^text\/(?:markdown|plain)$/, (body) => {
      assert.match(
        body.toString(),
        /^# What AI can and cannot do/m,
        'Expected the lesson’s Markdown companion.',
      );
      assert.ok(
        body.toString().includes(`Canonical: ${canonical(lesson)}`),
        'Markdown canonical does not match the lesson.',
      );
      assert.match(
        body.toString(),
        /Human review pending\./,
        'Markdown must preserve pending human review.',
      );
      assert.ok(
        body
          .toString()
          .split(/\r?\n/)
          .includes(
            `Release: AI-reviewed pilot v${version}. Human review and community validation pending.`,
          ),
        'Markdown must identify the current pilot version and pending human/community validation.',
      );
    }),
    resource('downloads/bridge-facilitator-kit.pdf', /^application\/pdf$/, pdfCheck),
    resource('downloads/bridge-privacy-checklist.pdf', /^application\/pdf$/, pdfCheck),
    ...['pilot/', 'pilot/task/'].map((path) =>
      resource(path, /^text\/html$/, (body) =>
        checkPage(body.toString(), canonical(path), release),
      ),
    ),
    resource('downloads/bridge-pilot-host.pdf', /^application\/pdf$/, pdfCheck),
    resource('downloads/bridge-pilot-task.pdf', /^application\/pdf$/, pdfCheck),
    resource('rss.xml', xmlTypes, (body) => {
      assert.match(body.toString(), /<rss\b[^>]*>[\s\S]*<channel>/, 'Expected an RSS feed.');
      assert.ok(
        body.toString().includes(`<link>${canonical(lesson)}</link>`),
        'RSS does not link to the configured lesson URL.',
      );
    }),
    resource('sitemap-index.xml', xmlTypes, (body) => {
      assert.match(body.toString(), /<sitemapindex\b/, 'Expected a sitemap index.');
      assert.ok(
        body.toString().includes(`<loc>${canonical('sitemap-0.xml')}</loc>`),
        'Sitemap index has the wrong site URL.',
      );
    }),
    resource('sitemap-0.xml', xmlTypes, (body) => {
      assert.match(body.toString(), /<urlset\b/, 'Expected sitemap page entries.');
      assert.ok(
        body.toString().includes(`<loc>${canonical(lesson)}</loc>`),
        'Sitemap does not include the deployed lesson.',
      );
    }),
    resource('robots.txt', /^text\/plain$/, (body) => {
      assert.ok(
        body.toString().includes(`Sitemap: ${canonical('sitemap-index.xml')}`),
        'Robots sitemap URL does not match the configured site.',
      );
    }),
    resource('favicon.svg', /^image\/svg\+xml$/, (body) =>
      assert.match(body.toString(), /<svg\b/, 'Expected SVG image bytes.'),
    ),
    resource('og/default.png', /^image\/png$/, (body) => {
      assert.ok(
        body.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
        'Expected PNG image bytes.',
      );
      assert.equal(body.readUInt32BE(16), 1200, 'Social image width is wrong.');
      assert.equal(body.readUInt32BE(20), 630, 'Social image height is wrong.');
    }),
  ];
  const archiveRequest = resource(
    'downloads/bridge-offline-kit.zip',
    /^application\/(?:zip|x-zip-compressed|octet-stream)$/,
    (body) => {
      assert.ok(
        body.subarray(0, 4).equals(Buffer.from([80, 75, 3, 4])),
        'Expected ZIP archive bytes.',
      );
      assert.ok(
        body.subarray(-65_557).includes(Buffer.from([80, 75, 5, 6])),
        'ZIP archive appears truncated.',
      );
    },
  );
  const checksumRequest = resource(
    'downloads/bridge-offline-kit.zip.sha256',
    /^(?:text\/plain|application\/octet-stream)$/,
    (body) => {
      assert.match(
        body.toString(),
        /^[a-f0-9]{64}  bridge-offline-kit\.zip\s*$/i,
        'Expected a SHA-256 checksum for the offline ZIP.',
      );
    },
  );
  const [archive, checksum] = await Promise.all([archiveRequest, checksumRequest, ...requests]);
  const archiveSha256 = archive ? createHash('sha256').update(archive).digest('hex') : null;
  if (archive && checksum && archiveSha256 !== checksum.toString().split(/\s/)[0].toLowerCase()) {
    errors.push('downloads/bridge-offline-kit.zip: SHA-256 does not match the published checksum.');
  }
  if (archive && expectedOfflineSha256 && archiveSha256 !== expectedOfflineSha256.toLowerCase()) {
    errors.push(
      'downloads/bridge-offline-kit.zip: SHA-256 does not match the browser-tested build.',
    );
  }
  return {
    checkedAt: new Date().toISOString(),
    deploymentUrl: deployed,
    siteUrl: canonicalSite,
    release,
    ok: errors.length === 0,
    checks,
    archiveSha256,
    expectedOfflineSha256: expectedOfflineSha256?.toLowerCase() ?? null,
    errors,
  };
}

export async function waitForDeployment(options = {}) {
  const deadline = Date.now() + 180_000;
  let report;
  let attempts = 0;
  do {
    attempts += 1;
    report = await auditDeployment({ ...options, deadline });
    if (report.ok || Date.now() >= deadline) break;
    console.error(
      `Deployment check ${attempts} has ${report.errors.length} issue(s); waiting for propagation.`,
    );
    await delay(Math.min(10_000, Math.max(0, deadline - Date.now())));
  } while (Date.now() < deadline);
  return { ...report, attempts };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const report = await waitForDeployment({
      deploymentUrl: process.env.DEPLOYMENT_URL || SITE.url,
    });
    const output = resolve(process.env.DEPLOYMENT_REPORT || 'test-results/deployment-report.json');
    mkdirSync(dirname(output), { recursive: true });
    writeFileSync(output, `${JSON.stringify(report, null, 2)}\n`);
    console.log(JSON.stringify(report, null, 2));
    process.exitCode = report.ok ? 0 : 1;
  } catch (error) {
    console.error(`Deployment audit failed: ${error.message}`);
    process.exitCode = 1;
  }
}
