import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { load } from 'cheerio';
import { auditOfflineKit, exportOfflineKit } from '../scripts/offline-export.mjs';
import { SITE } from '../config/site.mjs';

function fixture(t, sourceSite = 'https://example.test/Bridge/') {
  const root = mkdtempSync(join(tmpdir(), 'bridge-offline-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const sourceDirectory = join(root, 'dist');
  const outputDirectory = join(root, 'offline');
  const site = new URL(sourceSite);
  const base = site.pathname;
  const write = (file, body) => {
    const path = join(sourceDirectory, file);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, body);
  };
  const page = (path, body) =>
    `<!doctype html><html lang="en"><head><meta name="robots" content="index, follow"><link rel="canonical" href="${new URL(path, site)}"><link rel="icon" href="${base}favicon.svg"><link rel="stylesheet" href="${base}_astro/style.css"><script type="application/ld+json">{"@context":"https://schema.org","url":"${site}"}</script><script type="module" src="${base}_astro/app.js"></script></head><body><header><a href="${base}">Home</a></header><main id="main"><h1>A fictional saved page</h1>${body}</main><button data-print>Print</button><div id="copy-status"></div><a href="https://sources.example/evidence">Evidence</a></body></html>`;
  write(
    'index.html',
    page(
      '',
      `<a id="first-link" href="${base}learn/first/#practice">Start</a><a href="${base}downloads/bridge-offline-kit.zip">Download offline ZIP</a><a href="${base}downloads/bridge-offline-kit.zip.sha256">ZIP checksum</a><img alt="Paper" src="${base}images/paper.png" srcset="${base}images/paper.png 1x, ${base}images/paper.png 2x">`,
    ),
  );
  write(
    'learn/first/index.html',
    page(
      'learn/first/',
      `<h2 id="practice">Practice</h2><a href="${base}build/tool/#prompt">Tool</a><a href="${base}downloads/kit.pdf">Handout</a>`,
    ),
  );
  write(
    'build/tool/index.html',
    page(
      'build/tool/',
      `<h2 id="prompt">Prompt</h2><pre><code>Select this text.</code></pre><a href="${base}content/tools/tool.md">Get Markdown</a>`,
    ),
  );
  write(
    'content/tools/tool.md',
    `# A saved tool\n\nCanonical: ${sourceSite}build/tool/\n\n[Practice](${sourceSite}learn/first/#practice)\n\n[Evidence](https://sources.example/evidence)\n\n\`\`\`text\n[Literal example](https://example.test/Bridge/does-not-exist/)\n\`\`\`\n`,
  );
  write('_astro/style.css', 'body{background-image:url("../images/paper.png")}');
  write('_astro/app.js', 'globalThis.doNotExecute = true;');
  write('images/paper.png', Buffer.from([137, 80, 78, 71]));
  write('favicon.svg', '<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0h1"/></svg>');
  write('downloads/kit.pdf', '%PDF-1.4\nfictional fixture\n%%EOF');
  writeFileSync(join(root, 'LICENSE'), 'MIT license fixture\n');
  writeFileSync(join(root, 'LICENSE-CONTENT.md'), 'CC BY-SA license fixture\n');
  return {
    root,
    sourceDirectory,
    outputDirectory,
    sourceSite,
    repositoryRoot: root,
    write,
    export: () =>
      exportOfflineKit({ sourceDirectory, outputDirectory, sourceSite, repositoryRoot: root }),
    read: (file) => readFileSync(join(outputDirectory, file), 'utf8'),
  };
}

for (const site of [
  'https://example.test/',
  'https://example.test/Bridge/',
  'https://example.test/community/bridge/',
]) {
  test(`offline export preserves reading and provenance from ${new URL(site).pathname}`, (t) => {
    const f = fixture(t, site);
    const original = readFileSync(join(f.sourceDirectory, 'index.html'), 'utf8');
    const result = f.export();
    assert.equal(result.htmlPages, 3);
    assert.deepEqual(result.errors, []);
    const home = load(f.read('index.html'));
    assert.equal(home('#first-link').attr('href'), 'learn/first/index.html#practice');
    assert.equal(home('link[rel="stylesheet"]').attr('href'), '_astro/style.css');
    assert.equal(home('link[rel="canonical"]').attr('href'), site);
    assert.equal(JSON.parse(home('script[type="application/ld+json"]').text()).url, site);
    assert.equal(
      home('script:not([type="application/ld+json"]), [data-print], #copy-status').length,
      0,
    );
    assert.equal(home('a[data-offline-external]').text(), 'Evidence (online)');
    const lesson = load(f.read('learn/first/index.html'));
    assert.equal(lesson('link[rel="stylesheet"]').attr('href'), '../../_astro/style.css');
    assert.ok(lesson('a[href="../../downloads/kit.pdf"]').length);
    assert.match(
      f.read('content/tools/tool.md'),
      /\[Practice\]\(\.\.\/\.\.\/learn\/first\/index.html#practice\)/,
    );
    assert.match(
      f.read('content/tools/tool.md'),
      /\[Literal example\]\(https:\/\/example.test\/Bridge\/does-not-exist\/\)/,
    );
    assert.equal(f.read('LICENSE'), 'MIT license fixture\n');
    assert.equal(
      readFileSync(join(f.sourceDirectory, 'index.html'), 'utf8'),
      original,
      'The web build must remain unchanged.',
    );
    const manifest = JSON.parse(f.read('offline-manifest.json'));
    assert.ok(!manifest.files.some((file) => file.path.endsWith('.js')));
    assert.deepEqual(auditOfflineKit(f.outputDirectory).errors, []);
  });
}

test('the pilot notice, pending status, and review link survive a standalone export', (t) => {
  const f = fixture(t);
  const status = 'Human review and community validation pending.';
  const notice = `<aside class="release-notice" data-release-stage="ai-reviewed-pilot" data-release-version="${SITE.version}" data-release-revision="test-revision"><strong>AI-reviewed pilot</strong><p>${status}</p><a href="/Bridge/about/#how-is-the-content-checked">Review status</a></aside>`;
  for (const file of ['index.html', 'learn/first/index.html']) {
    const source = readFileSync(join(f.sourceDirectory, file), 'utf8');
    f.write(file, source.replace('<main', `${notice}<main`));
  }
  f.write(
    'about/index.html',
    `<!doctype html><html lang="en"><head><link rel="canonical" href="${f.sourceSite}about/"></head><body><main><h1>About this pilot</h1><h2 id="how-is-the-content-checked">How is the content checked?</h2><p>${status}</p></main></body></html>`,
  );
  f.export();
  for (const [file, target] of [
    ['index.html', 'about/index.html#how-is-the-content-checked'],
    ['learn/first/index.html', '../../about/index.html#how-is-the-content-checked'],
  ]) {
    const page = load(f.read(file));
    const saved = page('.release-notice');
    assert.equal(saved.length, 1);
    assert.equal(saved.attr('data-release-stage'), 'ai-reviewed-pilot');
    assert.equal(saved.attr('data-release-version'), SITE.version);
    assert.equal(saved.attr('data-release-revision'), 'test-revision');
    assert.equal(saved.find('strong').text(), 'AI-reviewed pilot');
    assert.equal(saved.find('p').text(), status);
    assert.equal(saved.find('a').attr('href'), target);
    assert.equal(saved.find('a').attr('data-offline-external'), undefined);
    assert.equal(page('script:not([type="application/ld+json"])').length, 0);
  }
  const manifest = JSON.parse(f.read('offline-manifest.json'));
  assert.equal(manifest.version, SITE.version);
  assert.equal(manifest.releaseStage, 'ai-reviewed-pilot');
  assert.equal(manifest.reviewStatus, status);
  assert.deepEqual(auditOfflineKit(f.outputDirectory).errors, []);
});

test('outer archive and checksum are omitted even if an older build contains them', (t) => {
  const f = fixture(t);
  f.write('downloads/bridge-offline-kit.zip', 'previous archive');
  f.write('downloads/bridge-offline-kit.zip.sha256', 'previous checksum');
  f.export();
  const manifest = JSON.parse(f.read('offline-manifest.json'));
  assert.ok(!manifest.files.some((file) => /bridge-offline-kit\.zip/.test(file.path)));
  assert.equal(load(f.read('index.html'))('a[href*="bridge-offline-kit.zip"]').length, 0);
  assert.match(f.read('index.html'), /You already have the offline copy/);
});

test('missing navigation targets and fragments fail before an invalid kit is delivered', (t) => {
  const f = fixture(t);
  const index = readFileSync(join(f.sourceDirectory, 'index.html'), 'utf8');
  f.write('index.html', index.replace('learn/first/#practice', 'learn/missing/'));
  assert.throws(f.export, /Missing local target/);
  f.write('index.html', index.replace('learn/first/#practice', 'learn/first/#missing'));
  assert.throws(f.export, /missing saved fragment/);
});

test('an altered saved link or fragment is rejected independently of checksums', (t) => {
  const f = fixture(t);
  f.export();
  writeFileSync(
    join(f.outputDirectory, 'index.html'),
    f
      .read('index.html')
      .replace('learn/first/index.html#practice', 'learn/first/index.html#changed'),
  );
  assert.ok(
    auditOfflineKit(f.outputDirectory, { verifyManifest: false }).errors.some((error) =>
      error.includes('missing saved fragment'),
    ),
  );
  writeFileSync(
    join(f.outputDirectory, 'index.html'),
    f.read('index.html').replace('learn/first/index.html#changed', '../outside.html'),
  );
  assert.ok(
    auditOfflineKit(f.outputDirectory, { verifyManifest: false }).errors.some((error) =>
      error.includes('escapes offline kit'),
    ),
  );
});

test('automatic network resources fail instead of silently producing an online-dependent kit', (t) => {
  const f = fixture(t);
  const original = readFileSync(join(f.sourceDirectory, 'index.html'), 'utf8');
  f.write(
    'index.html',
    original.replace('/Bridge/images/paper.png', 'https://remote.example/paper.png'),
  );
  assert.throws(f.export, /Network-dependent resource/);
  f.write('index.html', original);
  f.write(
    'index.html',
    original.replace('/Bridge/_astro/style.css', 'data:text/css;base64,Ym9keXt9'),
  );
  assert.throws(f.export, /auditable local file/);
  f.write('index.html', original);
  f.write('_astro/style.css', 'body{background-image:url(https://remote.example/paper.png)}');
  assert.throws(f.export, /Network-dependent resource/);
  f.write('_astro/style.css', '@import "https://remote.example/style.css";');
  assert.throws(f.export, /Compile CSS imports/);
  f.write('_astro/style.css', 'body{color:#123}');
  f.write(
    'favicon.svg',
    '<svg xmlns="http://www.w3.org/2000/svg"><style>path{fill:url(https://remote.example/fill.svg)}</style></svg>',
  );
  assert.throws(f.export, /network resource/);
});

test('escaping and executable URLs cannot become saved navigation', (t) => {
  const f = fixture(t);
  const original = readFileSync(join(f.sourceDirectory, 'index.html'), 'utf8');
  for (const target of [
    '/outside-private-folder/',
    '/Bridge/%2foutside/',
    'javascript:alert(1)',
    'file:///etc/passwd',
  ]) {
    f.write('index.html', original.replace('/Bridge/learn/first/#practice', target));
    assert.throws(f.export, /escapes the source|Encoded path separator|Unsupported URL/);
  }
});

test('manifest catches altered handouts and newly inserted files', (t) => {
  const f = fixture(t);
  f.export();
  writeFileSync(join(f.outputDirectory, 'downloads/kit.pdf'), 'changed handout');
  writeFileSync(join(f.outputDirectory, 'unrecorded.txt'), 'unrecorded');
  const errors = auditOfflineKit(f.outputDirectory).errors;
  assert.ok(
    errors.some((error) => error.includes('Manifest checksum mismatch: downloads/kit.pdf')),
  );
  assert.ok(errors.some((error) => error.includes('File missing from manifest: unrecorded.txt')));
});

test('missing saved assets and Markdown destinations are detected', (t) => {
  const f = fixture(t);
  f.export();
  rmSync(join(f.outputDirectory, 'images/paper.png'));
  writeFileSync(join(f.outputDirectory, 'content/tools/tool.md'), '[Broken](../../missing.html)\n');
  const errors = auditOfflineKit(f.outputDirectory, { verifyManifest: false }).errors;
  assert.ok(
    errors.some((error) => error.includes('missing saved file') && error.includes('paper.png')),
  );
  assert.ok(errors.some((error) => error.startsWith('content/tools/tool.md: missing saved file')));
});

test('export refuses symlink input, overlapping paths, and unrelated existing output', (t) => {
  const f = fixture(t);
  symlinkSync(join(f.root, 'LICENSE'), join(f.sourceDirectory, 'linked-secret'));
  assert.throws(f.export, /must not contain symlinks/);
  rmSync(join(f.sourceDirectory, 'linked-secret'));
  assert.throws(
    () => exportOfflineKit({ ...f, outputDirectory: join(f.sourceDirectory, 'offline') }),
    /must not overlap/,
  );
  mkdirSync(f.outputDirectory);
  writeFileSync(join(f.outputDirectory, 'keep.txt'), 'User-owned file');
  assert.throws(f.export, /Refusing to replace/);
  assert.equal(readFileSync(join(f.outputDirectory, 'keep.txt'), 'utf8'), 'User-owned file');
});

test('repeat exports are deterministic and replace only recognized generated output', (t) => {
  const f = fixture(t);
  f.export();
  const before = f.read('offline-manifest.json');
  f.export();
  assert.equal(f.read('offline-manifest.json'), before);
  assert.deepEqual(auditOfflineKit(f.outputDirectory).errors, []);
});

test('the source canonical must match the selected hosting path', (t) => {
  const f = fixture(t);
  assert.throws(
    () => exportOfflineKit({ ...f, sourceSite: 'https://example.test/wrong-path/' }),
    /canonical does not match/,
  );
});

test('the offline guide lists when each saved page is due for a re-check', (t) => {
  const f = fixture(t, 'https://example.test/');
  assert.doesNotMatch(f.export() && f.read('OFFLINE_README.md'), /When to re-check/);
  const lesson = join(f.root, 'src/content/learn/first.md');
  mkdirSync(dirname(lesson), { recursive: true });
  writeFileSync(lesson, '---\ntitle: A fictional saved lesson\ndraft: false\nlastVerified: 2026-12-12\n---\nBody.\n');
  f.export();
  const guide = f.read('OFFLINE_README.md');
  assert.match(guide, /## When to re-check/);
  assert.match(guide, /\| A fictional saved lesson \| 2026-12-12 \| 2027-03-12 \|/);
  assert.deepEqual(auditOfflineKit(f.outputDirectory).errors, []);
});
