import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve, relative, sep } from 'node:path';
import { createServer } from 'node:net';
import { chromium, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { SITE, withBase } from '../config/site.mjs';

const output = resolve(process.env.SCREENSHOT_DIR || 'test-results');
mkdirSync(output, { recursive: true });
if (!existsSync('dist/index.html')) throw new Error('Run npm run build before the browser check.');
const freePort = await new Promise((resolvePort, reject) => {
  const socket = createServer();
  socket.once('error', reject).listen(0, '127.0.0.1', () => {
    const address = socket.address();
    socket.close(() => resolvePort(address.port));
  });
});
const origin = `http://127.0.0.1:${freePort}`;
const server = spawn(
  process.execPath,
  [
    'node_modules/astro/bin/astro.mjs',
    'preview',
    '--host',
    '127.0.0.1',
    '--port',
    String(freePort),
  ],
  {
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
  },
);
let serverLog = '';
server.stdout.on('data', (chunk) => {
  serverLog += chunk;
});
server.stderr.on('data', (chunk) => {
  serverLog += chunk;
});
let browser;
const report = {
  site: SITE.url,
  htmlPagesWithoutJavaScript: 0,
  accessibilityPages: 0,
  accessibilityViolations: [],
  viewportChecks: 0,
  externalRequests: [],
  failedResources: [],
  errors: [],
  screenshots: [],
};
const local = (path) => `${origin}${withBase(path)}`;
const walk = (directory) =>
  readdirSync(directory, { withFileTypes: true }).flatMap((item) =>
    item.isDirectory() ? walk(join(directory, item.name)) : [join(directory, item.name)],
  );
try {
  const readinessDeadline = Date.now() + 15000;
  for (let attempt = 0; attempt < 100; attempt++) {
    try {
      if ((await fetch(local('/'), { signal: AbortSignal.timeout(1000) })).ok) break;
    } catch {
      /* preview is starting */
    }
    if (server.exitCode !== null) throw new Error(`Preview exited: ${serverLog}`);
    if (attempt === 99 || Date.now() > readinessDeadline)
      throw new Error(`Preview did not start: ${serverLog}`);
    await new Promise((done) => setTimeout(done, 100));
  }
  const executablePath = process.env.CHROMIUM_PATH;
  browser = await chromium.launch({
    executablePath,
    headless: true,
    args: ['--no-sandbox', ...JSON.parse(process.env.CHROMIUM_ARGS || '[]')],
  });
  report.browserVersion = browser.version();
  const routes = walk('dist')
    .filter((file) => file.endsWith('.html'))
    .map((file) => {
      const path = relative('dist', file).split(sep).join('/');
      return path === 'index.html'
        ? '/'
        : path === '404.html'
          ? '/404.html'
          : `/${path.replace(/index\.html$/, '')}`;
    });
  const noJs = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  const plainPage = await noJs.newPage();
  plainPage.on('request', (request) => {
    if (new URL(request.url()).origin !== origin) report.externalRequests.push(request.url());
  });
  const watchResources = (watchedPage) => {
    watchedPage.on('response', (response) => {
      if (response.status() >= 400 && response.request().resourceType() !== 'document') {
        report.failedResources.push(`${response.status()} ${response.url()}`);
      }
    });
    watchedPage.on('requestfailed', (request) =>
      report.failedResources.push(`${request.failure()?.errorText} ${request.url()}`),
    );
  };
  watchResources(plainPage);
  for (const route of routes) {
    const response = await plainPage.goto(local(route));
    // The named 404 template is a file; the unknown-route assertion below checks HTTP semantics.
    assert.equal(response.status(), 200, `HTTP status: ${route}`);
    assert.equal(await plainPage.locator('h1').count(), 1, `One readable title: ${route}`);
    assert.ok(
      (await plainPage.locator('main').innerText()).length > 100,
      `Readable content: ${route}`,
    );
    assert.equal(
      await plainPage.locator('form, iframe').count(),
      0,
      `No collection form or embed: ${route}`,
    );
    const overflow = await plainPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    assert.equal(overflow, false, `Mobile overflow without JS: ${route}`);
    report.htmlPagesWithoutJavaScript++;
  }
  const missing = await plainPage.goto(local('/this-page-does-not-exist/'));
  assert.equal(missing.status(), 404, 'Unknown routes must return a real HTTP404');
  assert.match(await plainPage.locator('h1').innerText(), /next step/);
  await noJs.close();

  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  const page = await context.newPage();
  watchResources(page);
  page.on('pageerror', (error) => report.errors.push(error.message));
  page.on('request', (request) => {
    if (new URL(request.url()).origin !== origin) report.externalRequests.push(request.url());
  });
  const examples = [
    '/',
    '/start-here/',
    '/learn/',
    '/learn/protecting-private-information/',
    '/build/',
    '/build/intake-summarizer/',
    '/build/plain-language-translator/',
    '/playbook/run-a-session/',
    '/downloads/',
    '/slides/',
    '/about/',
    '/privacy/',
    '/model-checks/',
  ];
  for (const route of examples) {
    await page.goto(local(route));
    const audit = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'])
      .analyze();
    report.accessibilityViolations.push(
      ...audit.violations.map((v) => ({
        route,
        id: v.id,
        impact: v.impact,
        nodes: v.nodes.map((n) => n.target),
      })),
    );
    report.accessibilityPages++;
  }
  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: 960 });
    for (const route of [
      '/',
      '/learn/',
      '/learn/what-ai-can-and-cannot-do/',
      '/build/plain-language-translator/',
      '/playbook/run-a-pilot/',
      '/downloads/',
    ]) {
      await page.goto(local(route));
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1),
        false,
        `Overflow at ${width}px: ${route}`,
      );
      report.viewportChecks++;
    }
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(local('/'));
  await page.keyboard.press('Tab');
  assert.equal(await page.locator(':focus').innerText(), 'Skip to content');
  await page.keyboard.press('Enter');
  assert.equal(await page.locator(':focus').getAttribute('id'), 'main');
  await page.goto(local('/build/intake-summarizer/'));
  await page.getByRole('button', { name: 'Copy this example text' }).first().click();
  await expect(page.locator('#copy-status')).toContainText('copied');
  assert.match(
    await page.evaluate(() => navigator.clipboard.readText()),
    /Summarize the administrative notes/,
  );
  assert.equal((await context.cookies()).length, 0, 'No application cookies');
  assert.equal(
    await page.evaluate(() => localStorage.length + sessionStorage.length),
    0,
    'No stored learner data',
  );
  const pdf = await context.request.get(local('/downloads/bridge-facilitator-kit.pdf'));
  assert.equal(pdf.status(), 200);
  assert.equal((await pdf.body()).subarray(0, 5).toString(), '%PDF-');
  const markdown = await context.request.get(local('/content/learn/what-ai-can-and-cannot-do.md'));
  assert.equal(markdown.status(), 200);
  assert.match(await markdown.text(), /Human review pending/);
  for (const [name, route, width, height] of [
    ['home-desktop', '/', 1440, 1000],
    ['home-hero', '/', 1440, 900],
    ['home-mobile', '/', 390, 844],
    ['lesson-desktop', '/learn/what-ai-can-and-cannot-do/', 1440, 1000],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(local(route));
    const path = join(output, `${name}.png`);
    await page.screenshot({
      path,
      fullPage: !['lesson-desktop', 'home-hero'].includes(name),
      animations: 'disabled',
    });
    report.screenshots.push(path);
  }
  assert.deepEqual(report.errors, [], 'No browser runtime errors');
  assert.deepEqual(
    report.accessibilityViolations,
    [],
    'No detected accessibility violations on representative pages',
  );
  assert.deepEqual(report.externalRequests, [], 'No third-party page requests');
  assert.deepEqual(report.failedResources, [], 'No failed page resources');
  console.log(JSON.stringify(report, null, 2));
} catch (error) {
  report.errors.push(error.message);
  throw error;
} finally {
  writeFileSync(join(output, 'browser-report.json'), `${JSON.stringify(report, null, 2)}\n`);
  await browser?.close();
  server.kill('SIGTERM');
}
