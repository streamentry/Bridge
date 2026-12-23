import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve, relative, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { createServer } from 'node:net';
import { chromium, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { unzipSync } from 'fflate';
import { auditOfflineKit } from '../scripts/offline-export.mjs';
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
    // This suite picks its own free port and stops its own server, so it must
    // neither consult nor write Astro's shared preview lock file.
    '--ignore-lock',
  ],
  {
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
    // Astro's preview CLI runs the server in a separate process, so signalling
    // the CLI alone leaves the server listening. Own the process group instead.
    detached: true,
  },
);
let serverLog = '';
server.stdout.on('data', (chunk) => {
  serverLog += chunk;
});
server.stderr.on('data', (chunk) => {
  serverLog += chunk;
});

function stopPreviewServer() {
  if (server.pid === undefined) return;
  try {
    // Negative pid signals the whole group, reaching the server process that
    // the CLI started, not just the CLI.
    process.kill(-server.pid, 'SIGTERM');
  } catch {
    server.kill('SIGTERM');
  }
}
let browser;
let extractedKit;
async function checkLearnerTask(page) {
  const main = page.locator('main');
  await expect(main).toContainText('The room has yet to be confirmed.');
  await expect(main).toContainText('Room 4 on Tuesday');
  assert.doesNotMatch(
    await main.textContent(),
    /answer key|Room 4 is unsupported|possible repair/i,
  );
}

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
  offlinePagesWithoutJavaScript: 0,
  offlineExternalRequests: [],
  offlineFailedResources: [],
  articleNavigationChecks: [],
  disclosurePrintChecks: [],
  pilotRelease: {
    stage: SITE.releaseStage,
    version: SITE.version,
    webPages: 0,
    offlinePages: 0,
    unknownRoute: false,
    printModes: [],
    statusLinks: [],
  },
};
const local = (path) => `${origin}${withBase(path)}`;
const walk = (directory) =>
  readdirSync(directory, { withFileTypes: true }).flatMap((item) =>
    item.isDirectory() ? walk(join(directory, item.name)) : [join(directory, item.name)],
  );

// These interactions must use native HTML: both callers disable JavaScript, and
// one reads the extracted kit with networking disabled as well.
async function checkPilotNotice(testedPage, mode) {
  const notice = testedPage.locator('.release-notice');
  assert.equal(await notice.count(), 1, `${mode}: one release notice`);
  await expect(notice).toBeVisible();
  await expect(notice).toHaveAttribute('data-release-stage', 'ai-reviewed-pilot');
  await expect(notice).toHaveAttribute('data-release-version', SITE.version);
  await expect(notice).toHaveAttribute('data-release-revision', process.env.GITHUB_SHA || 'local');
  await expect(notice.getByText('AI-reviewed pilot', { exact: true })).toBeVisible();
  await expect(
    notice.getByText('Human review and community validation pending.', { exact: true }),
  ).toBeVisible();
}

async function checkPilotStatusLink(testedPage, target, mode) {
  const link = testedPage.locator('.release-notice').getByRole('link', {
    name: 'Review status',
    exact: true,
  });
  await expect(link).toBeVisible();
  await link.focus();
  await testedPage.keyboard.press('Enter');
  await expect.poll(() => testedPage.url()).toBe(target);
  await expect(testedPage.locator('#how-is-the-content-checked')).toBeVisible();
  await checkPilotNotice(testedPage, mode);
  report.pilotRelease.statusLinks.push(mode);
}

async function checkArticleNavigation(testedPage, mode) {
  const review = testedPage.locator('details').filter({
    has: testedPage.locator('summary').filter({ hasText: 'Review details' }),
  });
  assert.equal(await review.count(), 1, `${mode}: one review disclosure`);
  assert.equal(await review.evaluate((element) => element.open), false);
  await expect(testedPage.getByText('Human review pending', { exact: true })).toBeVisible();

  const navigation = testedPage.getByRole('navigation', {
    name: 'Article sections',
    includeHidden: true,
  });
  const sections = testedPage.locator('details').filter({ has: navigation });
  const summary = sections.locator('summary');
  await expect(summary).toBeVisible();
  assert.equal(await sections.evaluate((element) => element.open), false);
  await expect(navigation).not.toBeVisible();
  await summary.focus();
  await testedPage.keyboard.press('Enter');
  await expect(navigation).toBeVisible();
  await testedPage.keyboard.press('Space');
  await expect(navigation).not.toBeVisible();
  await testedPage.keyboard.press('Enter');
  await expect(navigation).toBeVisible();

  const firstSection = navigation.getByRole('link').first();
  const fragment = await firstSection.getAttribute('href');
  assert.ok(fragment?.startsWith('#'), `${mode}: section links stay in the article`);
  const heading = testedPage.getByRole('heading', {
    name: (await firstSection.innerText()).trim(),
    exact: true,
  });
  await firstSection.focus();
  await testedPage.keyboard.press('Enter');
  await expect.poll(() => new URL(testedPage.url()).hash).toBe(fragment);
  try {
    await expect
      .poll(() =>
        heading.evaluate((element) => {
          const box = element.getBoundingClientRect();
          return box.top >= 0 && box.bottom <= window.innerHeight;
        }),
      )
      .toBe(true);
  } catch (error) {
    const diagnostic = await heading.evaluate((element) => {
      const box = element.getBoundingClientRect();
      return {
        href: location.href,
        scrollY,
        viewportHeight: innerHeight,
        headingTop: box.top,
        headingBottom: box.bottom,
        focused: document.activeElement?.outerHTML,
        scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
      };
    });
    console.error(JSON.stringify({ mode, fragment, navigationFailure: diagnostic }, null, 2));
    await testedPage.screenshot({
      path: join(output, `navigation-failure-${mode.startsWith('web') ? 'web' : 'offline'}.png`),
      fullPage: false,
    });
    throw error;
  }
  report.articleNavigationChecks.push({
    mode,
    keyboardToggle: true,
    sectionAnchor: true,
    reviewStatusVisibleWhileClosed: true,
  });
}

async function checkClosedDisclosurePrint(testedPage, mode) {
  const example = testedPage.locator('details').filter({ has: testedPage.locator('blockquote') });
  assert.equal(await example.count(), 1, `${mode}: one illustrative answer`);
  assert.equal(await example.evaluate((element) => element.open), false);
  const answer = example.locator('blockquote');
  await expect(answer).not.toBeVisible();
  await testedPage.emulateMedia({ media: 'print' });
  await checkPilotNotice(testedPage, `${mode} in print`);
  report.pilotRelease.printModes.push(mode);
  await expect(answer).toBeVisible();
  await expect(answer).toContainText('The room has not been confirmed yet.');
  assert.equal(
    await example.evaluate((element) => element.open),
    false,
    `${mode}: printing must not depend on JavaScript opening the disclosure`,
  );
  await testedPage.emulateMedia({ media: 'screen' });
  await expect(answer).not.toBeVisible();
  await example.locator('summary').focus();
  await testedPage.keyboard.press('Enter');
  await expect(answer).toBeVisible();
  report.disclosurePrintChecks.push({
    mode,
    closedContentPrints: true,
    screenStatePreserved: true,
    keyboardOpensAnswer: true,
  });
}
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
    await checkPilotNotice(plainPage, `web ${route} without JavaScript`);
    report.pilotRelease.webPages++;
    report.htmlPagesWithoutJavaScript++;
  }
  const missing = await plainPage.goto(local('/this-page-does-not-exist/'));
  assert.equal(missing.status(), 404, 'Unknown routes must return a real HTTP404');
  assert.match(await plainPage.locator('h1').innerText(), /next step/);
  await checkPilotNotice(plainPage, 'unknown web route without JavaScript');
  report.pilotRelease.unknownRoute = true;
  await checkPilotStatusLink(
    plainPage,
    local('/about/#how-is-the-content-checked'),
    'web without JavaScript',
  );
  await plainPage.goto(local('/learn/what-ai-can-and-cannot-do/'));
  await checkArticleNavigation(plainPage, 'web without JavaScript');
  await plainPage.goto(local('/start-here/'));
  await checkClosedDisclosurePrint(plainPage, 'web without JavaScript');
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
    '/playbook/',
    '/playbook/run-a-session/',
    '/pilot/',
    '/pilot/task/',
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
      '/start-here/',
      '/learn/',
      '/learn/what-ai-can-and-cannot-do/',
      '/build/',
      '/build/plain-language-translator/',
      '/playbook/',
      '/playbook/run-a-pilot/',
      '/pilot/',
      '/pilot/task/',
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
  await page.goto(local('/playbook/'));
  await page.getByRole('link', { name: 'Host a 15-min trial' }).click();
  assert.equal(page.url(), local('/pilot/'));
  await page.getByText('Host answer key', { exact: true }).click();
  await expect(page.getByText('Room 4 is unsupported.')).toBeVisible();
  const panel = page.locator('#pilot-counts');
  await expect(panel).toBeVisible();
  const inputs = panel.locator('input');
  const status = panel.getByRole('status');
  const calculate = panel.getByRole('button', { name: 'Check counts' });
  const requests = [];
  const capture = (request) => requests.push(request.url());
  page.on('request', capture);
  for (const [index, value] of ['6', '6', '5', '4'].entries()) await inputs.nth(index).fill(value);
  await calculate.click();
  await expect(status).toContainText('Unassessed');
  await panel.locator('select').selectOption('no');
  await calculate.click();
  await expect(status).toContainText('Review timing');
  await inputs.nth(3).fill('5');
  await expect(status).toBeEmpty();
  await calculate.click();
  await expect(status).toContainText('Both targets met for this trial only');
  await panel.locator('select').selectOption('yes');
  await calculate.click();
  await expect(status).toContainText('Pause');
  assert.equal(
    await page.getByRole('link', { name: 'Report one trial' }).getAttribute('href'),
    SITE.repository + '/issues/new?template=pilot-report.yml',
  );
  await panel.getByRole('button', { name: 'Clear' }).click();
  await expect(status).toBeEmpty();
  for (const input of await inputs.all()) await expect(input).toHaveValue('');
  await expect(panel.locator('select')).toHaveValue('');
  page.off('request', capture);
  assert.deepEqual(requests, [], 'Counts must stay on the device');
  assert.equal(page.url(), local('/pilot/'));
  assert.equal((await context.cookies()).length, 0, 'No application cookies');
  assert.equal(
    await page.evaluate(() => localStorage.length + sessionStorage.length),
    0,
    'No stored learner data',
  );
  await page.getByRole('link', { name: 'Open learner page' }).click();
  assert.equal(page.url(), local('/pilot/task/'));
  await checkLearnerTask(page);
  for (const file of ['bridge-pilot-task.pdf', 'bridge-pilot-host.pdf']) {
    const sheet = await context.request.get(local('/downloads/' + file));
    assert.equal(sheet.status(), 200);
    assert.equal((await sheet.body()).subarray(0, 5).toString(), '%PDF-');
  }
  const pdf = await context.request.get(local('/downloads/bridge-facilitator-kit.pdf'));
  assert.equal(pdf.status(), 200);
  assert.equal((await pdf.body()).subarray(0, 5).toString(), '%PDF-');
  const markdown = await context.request.get(local('/content/learn/what-ai-can-and-cannot-do.md'));
  assert.equal(markdown.status(), 200);
  assert.match(await markdown.text(), /Human review pending/);
  const kitResponse = await context.request.get(local('/downloads/bridge-offline-kit.zip'));
  assert.equal(kitResponse.status(), 200, 'The full offline kit must be downloadable');
  const kit = unzipSync(await kitResponse.body());
  extractedKit = mkdtempSync(join(tmpdir(), 'bridge-offline-browser-'));
  for (const [name, bytes] of Object.entries(kit)) {
    assert.ok(name.startsWith('bridge-offline/') && !name.includes('..') && !name.includes('\\'));
    const file = join(extractedKit, name);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, bytes);
  }
  const offlineRoot = join(extractedKit, 'bridge-offline');
  assert.deepEqual(
    auditOfflineKit(offlineRoot).errors,
    [],
    'Verify the delivered ZIP after extraction',
  );
  const offlineManifest = JSON.parse(
    readFileSync(join(offlineRoot, 'offline-manifest.json'), 'utf8'),
  );
  assert.equal(offlineManifest.version, SITE.version);
  assert.equal(offlineManifest.releaseStage, 'ai-reviewed-pilot');
  assert.equal(offlineManifest.reviewStatus, 'Human review and community validation pending.');
  const offlineContext = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
    offline: true,
  });
  const offlinePage = await offlineContext.newPage();
  offlinePage.on('request', (request) => {
    if (new URL(request.url()).protocol !== 'file:')
      report.offlineExternalRequests.push(request.url());
  });
  offlinePage.on('requestfailed', (request) => report.offlineFailedResources.push(request.url()));
  for (const file of walk(offlineRoot).filter((path) => path.endsWith('.html'))) {
    await offlinePage.goto(pathToFileURL(file).href);
    assert.equal(await offlinePage.locator('h1').count(), 1, `Offline title: ${file}`);
    assert.ok((await offlinePage.locator('main').innerText()).length > 100);
    assert.equal(await offlinePage.locator('script:not([type="application/ld+json"])').count(), 0);
    assert.equal(
      await offlinePage.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1),
      false,
      `Offline mobile overflow: ${file}`,
    );
    await checkPilotNotice(offlinePage, `saved ${relative(offlineRoot, file)} without JavaScript`);
    report.pilotRelease.offlinePages++;
    report.offlinePagesWithoutJavaScript++;
  }
  assert.equal(report.offlinePagesWithoutJavaScript, routes.length);
  await offlinePage.goto(pathToFileURL(join(offlineRoot, 'index.html')).href);
  await offlinePage.locator('header a').filter({ hasText: 'Learn' }).click();
  assert.equal(offlinePage.url(), pathToFileURL(join(offlineRoot, 'learn/index.html')).href);
  await offlinePage.locator('a[href*="what-ai-can-and-cannot-do/index.html"]').first().click();
  assert.equal(
    offlinePage.url(),
    pathToFileURL(join(offlineRoot, 'learn/what-ai-can-and-cannot-do/index.html')).href,
  );
  await checkArticleNavigation(offlinePage, 'extracted kit without JavaScript or network');
  await checkPilotStatusLink(
    offlinePage,
    `${pathToFileURL(join(offlineRoot, 'about/index.html')).href}#how-is-the-content-checked`,
    'extracted kit without JavaScript or network',
  );
  await offlinePage.goto(pathToFileURL(join(offlineRoot, 'start-here/index.html')).href);
  await checkClosedDisclosurePrint(offlinePage, 'extracted kit without JavaScript or network');
  await offlinePage.goto(
    pathToFileURL(join(offlineRoot, 'build/intake-summarizer/index.html')).href,
  );
  assert.match(
    await offlinePage.locator('pre').first().innerText(),
    /Summarize the administrative notes/,
  );
  assert.equal(
    readFileSync(join(offlineRoot, 'downloads/bridge-facilitator-kit.pdf'))
      .subarray(0, 5)
      .toString(),
    '%PDF-',
  );
  await offlinePage.goto(pathToFileURL(join(offlineRoot, 'pilot/index.html')).href);
  assert.equal(await offlinePage.locator('#pilot-counts').count(), 0);
  await expect(offlinePage.getByText('V and T each need 80% of N.')).toBeVisible();
  await offlinePage.getByText('Host answer key', { exact: true }).click();
  await expect(offlinePage.getByText('Room 4 is unsupported.')).toBeVisible();
  await offlinePage.getByRole('link', { name: 'Open learner page' }).click();
  assert.equal(offlinePage.url(), pathToFileURL(join(offlineRoot, 'pilot/task/index.html')).href);
  await checkLearnerTask(offlinePage);
  for (const file of ['bridge-pilot-task.pdf', 'bridge-pilot-host.pdf']) {
    assert.deepEqual(
      readFileSync(join(offlineRoot, 'downloads', file)),
      readFileSync(join('public/downloads', file)),
    );
  }
  await offlinePage.goto(pathToFileURL(join(offlineRoot, 'downloads/index.html')).href);
  const offlineScreenshot = join(output, 'offline-kit-mobile.png');
  await offlinePage.screenshot({ path: offlineScreenshot, fullPage: true, animations: 'disabled' });
  report.screenshots.push(offlineScreenshot);
  await offlineContext.close();
  assert.deepEqual(
    report.offlineExternalRequests,
    [],
    'The extracted kit must read with no network requests',
  );
  assert.deepEqual(report.offlineFailedResources, [], 'Every extracted page resource must load');
  for (const [name, route, width, height] of [
    ['home-desktop', '/', 1440, 1000],
    ['home-hero', '/', 1440, 900],
    ['home-mobile', '/', 390, 844],
    ['trial-host', '/pilot/', 1120, 940],
    ['trial-learner', '/pilot/task/', 390, 844],
    ['lesson-desktop', '/learn/what-ai-can-and-cannot-do/', 1440, 1000],
    ['start-here-mobile', '/start-here/', 390, 844],
    ['tools-desktop', '/build/', 1440, 1000],
    ['lesson-sections-mobile', '/learn/what-ai-can-and-cannot-do/', 390, 1000],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(local(route));
    if (name === 'lesson-sections-mobile') {
      await page.locator('summary').filter({ hasText: 'Sections' }).click();
    }
    const path = join(output, `${name}.png`);
    await page.screenshot({
      path,
      fullPage: !['lesson-desktop', 'home-hero', 'lesson-sections-mobile'].includes(name),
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
  if (extractedKit) rmSync(extractedKit, { recursive: true, force: true });
  stopPreviewServer();
}
