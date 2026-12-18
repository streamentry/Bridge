import { createHash } from 'node:crypto';
import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { basename, dirname, join, posix, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { load } from 'cheerio';
import { SITE } from '../config/site.mjs';
import { recheckSchedule } from './audit-content.mjs';

const MANIFEST = 'offline-manifest.json';
const KIND = 'bridge-offline-kit';
const SELF_DOWNLOAD = 'downloads/bridge-offline-kit.zip';
const selfDownload = (path) => path === SELF_DOWNLOAD || path === `${SELF_DOWNLOAD}.sha256`;
const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
const slash = (value) => value.split(sep).join('/');
const passiveData = (value) =>
  /^data:(?:image\/(?:png|gif|jpeg|webp|avif)|font\/(?:woff2?|ttf|otf));base64,/i.test(value);

function walk(directory) {
  return readdirSync(directory, { withFileTypes: true })
    .flatMap((entry) => {
      const path = join(directory, entry.name);
      if (entry.isSymbolicLink())
        throw new Error(`Offline input must not contain symlinks: ${path}`);
      return entry.isDirectory() ? walk(path) : [path];
    })
    .sort();
}

function siteUrl(value) {
  const url = new URL(value);
  if (
    !['https:', 'http:'].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  ) {
    throw new Error(
      'The source site must be an HTTP(S) URL without credentials, query, or fragment.',
    );
  }
  url.pathname = `${url.pathname.replace(/\/+$/, '')}/`;
  return url;
}

function route(file) {
  return file === 'index.html' ? '' : file.endsWith('/index.html') ? file.slice(0, -10) : file;
}

function classify(value, file, site) {
  if (!value || /[\u0000-\u001f\\]/.test(value))
    throw new Error(`Invalid URL in ${file}: ${value}`);
  const url = new URL(value, new URL(route(file), site));
  if (url.protocol === 'data:') return { kind: 'data', url };
  if (['mailto:', 'tel:'].includes(url.protocol)) return { kind: 'app', url };
  if (!['http:', 'https:'].includes(url.protocol))
    throw new Error(`Unsupported URL in ${file}: ${value}`);
  const root = site.pathname.slice(0, -1);
  if (
    url.origin !== site.origin ||
    !(url.pathname === root || url.pathname.startsWith(site.pathname))
  ) {
    if (!/^(?:https?:)?\/\//i.test(value))
      throw new Error(`Relative URL escapes the source site in ${file}: ${value}`);
    return { kind: 'online', url };
  }
  const encoded = url.pathname === root ? '' : url.pathname.slice(site.pathname.length);
  if (/%(?:2f|5c|00)/i.test(encoded))
    throw new Error(`Encoded path separator in ${file}: ${value}`);
  const path = decodeURIComponent(encoded);
  if (path.split('/').some((part) => part === '.' || part === '..') || path.includes('\\')) {
    throw new Error(`Unsafe local path in ${file}: ${value}`);
  }
  return { kind: 'local', path, url };
}

function relativeUrl(from, to, suffix = '') {
  const path = posix.relative(posix.dirname(from), to) || posix.basename(to);
  return path.split('/').map(encodeURIComponent).join('/') + suffix;
}

function mappedUrl(value, file, site, files, resource = false) {
  const item = classify(value, file, site);
  if (item.kind !== 'local') {
    if (resource && item.kind !== 'data')
      throw new Error(`Network-dependent resource in ${file}: ${value}`);
    if (resource && item.kind === 'data' && !passiveData(value))
      throw new Error(`Save this data resource as an auditable local file in ${file}`);
    if (!resource && item.kind === 'data')
      throw new Error(`Data navigation is unsupported in ${file}`);
    return value;
  }
  const target = files.has(item.path)
    ? item.path
    : `${item.path.replace(/\/$/, '')}${item.path ? '/' : ''}index.html`;
  if (!files.has(target)) throw new Error(`Missing local target in ${file}: ${value}`);
  if (value.startsWith('#')) return value;
  return relativeUrl(file, target, item.url.search + item.url.hash);
}

function rewriteCss(css, transform, file) {
  if (/@import\b/i.test(css)) throw new Error(`Compile CSS imports before exporting: ${file}`);
  return css.replace(/url\(\s*(?:(['"])(.*?)\1|([^)]*?))\s*\)/gi, (_, quote, quoted, unquoted) => {
    const value = (quoted ?? unquoted).trim();
    if (value.startsWith('#')) return `url("${value}")`;
    return `url("${transform(value)}")`;
  });
}

function rewriteSrcset(value, transform, file) {
  if (/data:/i.test(value))
    throw new Error(`Use src for embedded data images before exporting: ${file}`);
  return value
    .split(',')
    .map((candidate) => {
      const match = candidate.trim().match(/^(\S+)(\s+(?:\d+w|(?:\d+(?:\.\d+)?)x))?$/);
      if (!match) throw new Error(`Unsupported srcset in ${file}`);
      return transform(match[1]) + (match[2] || '');
    })
    .join(', ');
}

function rewriteMarkdown(text, file, site, files) {
  let fence = null;
  const body = text
    .split('\n')
    .map((line) => {
      const marker = line.match(/^ {0,3}(`{3,}|~{3,})/);
      if (marker) {
        if (!fence) fence = marker[1];
        else if (marker[1][0] === fence[0] && marker[1].length >= fence.length) fence = null;
        return line;
      }
      if (fence) return line;
      return line.replace(/\]\(([^\s)]+)(\s+"[^"]*")?\)/g, (_, target, title = '') => {
        const item = classify(target, file, site);
        return `](${mappedUrl(target, file, site, files)}${title})${item.kind === 'online' ? ' (online)' : ''}`;
      });
    })
    .join('\n');
  return `> Offline reading copy. Human review remains pending unless the source page records a completed review. Links marked online need internet. [Open the saved homepage](${relativeUrl(file, 'index.html')}).\n\n${body}`;
}

function rewriteHtml(html, file, site, files) {
  const $ = load(html);
  if ($('base, iframe, object, embed, form, meta[http-equiv="refresh" i]').length) {
    throw new Error(`Unsupported active document content in ${file}`);
  }
  $('script').each((_, node) => {
    if ($(node).attr('type') !== 'application/ld+json') $(node).remove();
    else if ($(node).attr('src')) throw new Error(`External JSON-LD script in ${file}`);
  });
  $('[data-print], [data-copy], [data-web-only], .copy-button, #copy-status').remove();
  $('html').removeAttr('data-enhanced');
  $('link').each((_, node) => {
    if (
      /\b(?:preload|modulepreload|prefetch|preconnect|dns-prefetch)\b/.test(
        $(node).attr('rel') || '',
      )
    )
      $(node).remove();
  });
  $('*').each((_, node) => {
    for (const name of Object.keys(node.attribs || {}))
      if (/^on/i.test(name)) $(node).removeAttr(name);
  });
  $('a[href]').each((_, node) => {
    const element = $(node);
    const original = element.attr('href');
    const item = classify(original, file, site);
    if (item.kind === 'local' && selfDownload(item.path)) {
      element.replaceWith(
        item.path.endsWith('.sha256')
          ? `<a href="${relativeUrl(file, 'OFFLINE_README.md')}">How to check the saved files</a>`
          : '<span class="small muted">You already have the offline copy. Keep this extracted folder together.</span>',
      );
      return;
    }
    element.attr('href', mappedUrl(original, file, site, files));
    if (item.kind === 'online' || item.kind === 'app') {
      element.attr('data-offline-external', 'true');
      element.append(
        `<span class="offline-online-label"> (${item.kind === 'online' ? 'online' : 'external app'})</span>`,
      );
      if (element.attr('aria-label'))
        element.attr(
          'aria-label',
          `${element.attr('aria-label')} (${item.kind === 'online' ? 'online' : 'external app'})`,
        );
    }
  });
  $(
    '[src], [poster], use[href], use[xlink\\:href], image[href], image[xlink\\:href], link[href]',
  ).each((_, node) => {
    const element = $(node);
    if (node.tagName === 'link' && element.attr('rel') === 'canonical') return;
    for (const attr of ['src', 'poster', 'href', 'xlink:href']) {
      if (!element.attr(attr)) continue;
      element.attr(attr, mappedUrl(element.attr(attr), file, site, files, true));
    }
  });
  $('[srcset]').each((_, node) =>
    $(node).attr(
      'srcset',
      rewriteSrcset(
        $(node).attr('srcset'),
        (value) => mappedUrl(value, file, site, files, true),
        file,
      ),
    ),
  );
  $('[style]').each((_, node) =>
    $(node).attr(
      'style',
      rewriteCss($(node).attr('style'), (value) => mappedUrl(value, file, site, files, true), file),
    ),
  );
  $('style').each((_, node) =>
    $(node).text(
      rewriteCss($(node).text(), (value) => mappedUrl(value, file, site, files, true), file),
    ),
  );
  $('meta[name="robots"]').attr('content', 'noindex, nofollow');
  const note = `<aside class="bridge-offline-note" aria-label="Offline reading instructions"><strong>Offline reading copy.</strong> Human review and community validation pending. Select text to copy; use your browser’s Print command. Links marked “online” need internet. <a href="${relativeUrl(file, 'OFFLINE_README.md')}">Read the offline guide</a>.</aside>`;
  if ($('header').length) $('header').first().after(note);
  else $('body').prepend(note);
  $('head').append(
    '<style>.bridge-offline-note{font:14px/1.6 system-ui,sans-serif;max-width:1180px;margin:16px auto;padding:12px 20px;border:1px solid #b9cbbb;background:#edf2e8;color:#173d32}.bridge-offline-note a{color:inherit;text-decoration:underline}.offline-online-label{font-size:.8em;font-weight:400}@media print{.bridge-offline-note{margin:0 0 12pt;padding:8pt}}</style>',
  );
  return $.html();
}

function checkSavedReference(value, file, files, pages, errors, resource = false) {
  if (!value) return;
  const fail = (message) => errors.push(`${file}: ${message}: ${value}`);
  if (/^data:/i.test(value)) {
    if (!resource || !passiveData(value)) fail('unsupported data resource or navigation');
    return;
  }
  if (/^(https?:|mailto:|tel:)/i.test(value)) {
    if (resource) fail('network resource');
    return;
  }
  if (/^(?:[a-z][a-z0-9+.-]*:|\/)/i.test(value) || /[\u0000-\u001f\\]/.test(value)) {
    fail('absolute or unsafe saved URL');
    return;
  }
  let decoded;
  try {
    decoded = decodeURIComponent(value.split(/[?#]/)[0]);
  } catch {
    fail('invalid URL encoding');
    return;
  }
  if (decoded.includes('\\') || decoded.includes('\0') || decoded.startsWith('/')) {
    fail('unsafe decoded path');
    return;
  }
  const target = decoded ? posix.normalize(posix.join(posix.dirname(file), decoded)) : file;
  if (target === '..' || target.startsWith('../')) {
    fail('path escapes offline kit');
    return;
  }
  if (!files.has(target)) {
    fail('missing saved file');
    return;
  }
  const fragment = value.includes('#') ? value.slice(value.indexOf('#') + 1) : '';
  if (fragment && pages.has(target)) {
    try {
      if (!pages.get(target).has(decodeURIComponent(fragment))) fail('missing saved fragment');
    } catch {
      fail('invalid fragment encoding');
    }
  }
}

/** Audit the saved files themselves, including manifest integrity after later changes. */
export function auditOfflineKit(directory, { verifyManifest = true } = {}) {
  const root = resolve(directory);
  const paths = walk(root);
  const files = new Set(paths.map((path) => slash(relative(root, path))));
  const pages = new Map();
  const documents = new Map();
  const errors = [];
  for (const file of files) {
    if (!file.endsWith('.html')) continue;
    const $ = load(readFileSync(join(root, file), 'utf8'));
    documents.set(file, $);
    pages.set(
      file,
      new Set(
        $('[id], a[name]')
          .map((_, node) => $(node).attr('id') || $(node).attr('name'))
          .get(),
      ),
    );
  }
  if (!files.has('index.html')) errors.push('Missing saved homepage');
  for (const [file, $] of documents) {
    if (
      $(
        'script:not([type="application/ld+json"]), script[src], base, iframe, object, embed, form, meta[http-equiv="refresh" i]',
      ).length
    )
      errors.push(`${file}: active content remains`);
    $('*').each((_, node) => {
      if (Object.keys(node.attribs || {}).some((name) => /^on/i.test(name)))
        errors.push(`${file}: executable event attribute remains`);
    });
    $('a[href]').each((_, node) => {
      const value = $(node).attr('href');
      checkSavedReference(value, file, files, pages, errors);
      if (/^https?:/i.test(value) && $(node).attr('data-offline-external') !== 'true')
        errors.push(`${file}: online navigation is not identified`);
    });
    $(
      '[src], [poster], use[href], use[xlink\\:href], image[href], image[xlink\\:href], link[href]',
    ).each((_, node) => {
      const element = $(node);
      if (node.tagName === 'link' && element.attr('rel') === 'canonical') return;
      for (const attr of ['src', 'poster', 'href', 'xlink:href'])
        if (element.attr(attr))
          checkSavedReference(element.attr(attr), file, files, pages, errors, true);
    });
    $('[srcset]').each((_, node) => {
      try {
        rewriteSrcset(
          $(node).attr('srcset'),
          (value) => {
            checkSavedReference(value, file, files, pages, errors, true);
            return value;
          },
          file,
        );
      } catch (error) {
        errors.push(error.message);
      }
    });
    $('[style], style').each((_, node) => {
      try {
        rewriteCss(
          node.tagName === 'style' ? $(node).text() : $(node).attr('style'),
          (value) => {
            checkSavedReference(value, file, files, pages, errors, true);
            return value;
          },
          file,
        );
      } catch (error) {
        errors.push(error.message);
      }
    });
  }
  for (const file of files) {
    if (file.endsWith('.css')) {
      try {
        rewriteCss(
          readFileSync(join(root, file), 'utf8'),
          (value) => {
            checkSavedReference(value, file, files, pages, errors, true);
            return value;
          },
          file,
        );
      } catch (error) {
        errors.push(error.message);
      }
    }
    if (file.endsWith('.svg')) {
      const $ = load(readFileSync(join(root, file), 'utf8'), { xmlMode: true });
      if ($('script, foreignObject').length) errors.push(`${file}: active SVG content`);
      $('*').each((_, node) => {
        if (Object.keys(node.attribs || {}).some((name) => /^on/i.test(name)))
          errors.push(`${file}: SVG event attribute`);
        for (const attr of ['href', 'xlink:href'])
          if ($(node).attr(attr) && !$(node).attr(attr).startsWith('#'))
            checkSavedReference($(node).attr(attr), file, files, pages, errors, true);
      });
      $('[style], style').each((_, node) => {
        try {
          rewriteCss(
            node.tagName === 'style' ? $(node).text() : $(node).attr('style'),
            (value) => {
              checkSavedReference(value, file, files, pages, errors, true);
              return value;
            },
            file,
          );
        } catch (error) {
          errors.push(error.message);
        }
      });
    }
    if (file.endsWith('.md')) {
      let fence = null;
      for (const line of readFileSync(join(root, file), 'utf8').split('\n')) {
        const marker = line.match(/^ {0,3}(`{3,}|~{3,})/);
        if (marker) {
          if (!fence) fence = marker[1];
          else if (marker[1][0] === fence[0] && marker[1].length >= fence.length) fence = null;
          continue;
        }
        if (fence) continue;
        for (const match of line.matchAll(/\]\(([^\s)]+)(?:\s+"[^"]*")?\)/g))
          checkSavedReference(match[1], file, files, pages, errors);
      }
    }
  }
  if (verifyManifest) {
    try {
      const manifest = JSON.parse(readFileSync(join(root, MANIFEST), 'utf8'));
      if (manifest.kind !== KIND || !Array.isArray(manifest.files))
        throw new Error('Invalid offline manifest');
      const recorded = new Set(manifest.files.map((entry) => entry.path));
      if (recorded.size !== manifest.files.length) errors.push('Manifest repeats a file');
      for (const entry of manifest.files) {
        if (!files.has(entry.path) || entry.path === MANIFEST) {
          errors.push(`Manifest file missing or invalid: ${entry.path}`);
          continue;
        }
        const bytes = readFileSync(join(root, entry.path));
        if (bytes.length !== entry.bytes || hash(bytes) !== entry.sha256)
          errors.push(`Manifest checksum mismatch: ${entry.path}`);
      }
      for (const file of files)
        if (file !== MANIFEST && !recorded.has(file))
          errors.push(`File missing from manifest: ${file}`);
    } catch (error) {
      errors.push(error.message);
    }
  }
  return { htmlPages: pages.size, files: files.size, errors };
}

/** A plain-text table so facilitators can see stale pages without a build log. */
function recheckSection(repositoryRoot) {
  const schedule = recheckSchedule({ contentDir: join(repositoryRoot, 'src', 'content') });
  if (!schedule.length) return '';
  const cell = (value) => value.replace(/\|/g, '\\|').replace(/\s+/g, ' ');
  const rows = schedule.map((page) => `| ${cell(page.title)} | ${page.lastVerified} | ${page.recheckBy} |`);
  return `\n## When to re-check\n\nAI tools change quickly. Each page records the date its content was last checked. After the re-check date, confirm the steps, model names, and free options still work before teaching from that page, or get a newer kit from the source site. A past date is a reason to check, not proof the page is wrong.\n\n| Page | Last checked | Re-check by |\n| --- | --- | --- |\n${rows.join('\n')}\n`;
}

/** Create a file://-readable copy without mutating the web build. */
export function exportOfflineKit({
  sourceDirectory = 'dist',
  outputDirectory = 'offline',
  sourceSite = SITE.url,
  repositoryRoot = REPO,
} = {}) {
  const source = resolve(sourceDirectory);
  const output = resolve(outputDirectory);
  const site = siteUrl(sourceSite);
  const inside = (parent, child) => child === parent || child.startsWith(parent + sep);
  if (inside(source, output) || inside(output, source))
    throw new Error('Offline input and output directories must not overlap.');
  if (existsSync(output)) {
    if (lstatSync(output).isSymbolicLink()) throw new Error('Offline output cannot be a symlink.');
    let owned = false;
    try {
      owned = JSON.parse(readFileSync(join(output, MANIFEST), 'utf8')).kind === KIND;
    } catch {
      /* protect unrecognized folders */
    }
    if (!owned)
      throw new Error(`Refusing to replace a folder without a Bridge offline manifest: ${output}`);
  }
  const paths = walk(source).filter(
    (path) => !selfDownload(slash(relative(source, path))) && !/\.m?js(?:\.map)?$/.test(path),
  );
  const files = new Set(paths.map((path) => slash(relative(source, path))));
  const index = load(readFileSync(join(source, 'index.html'), 'utf8'));
  if (index('link[rel="canonical"]').attr('href') !== site.href)
    throw new Error(
      'The built homepage canonical does not match SITE_URL; rebuild or pass the matching source site.',
    );
  for (const license of ['LICENSE', 'LICENSE-CONTENT.md']) files.add(license);
  files.add('OFFLINE_README.md');
  mkdirSync(dirname(output), { recursive: true });
  const staging = mkdtempSync(join(dirname(output), `${basename(output)}-staging-`));
  try {
    for (const path of paths) {
      const file = slash(relative(source, path));
      const destination = join(staging, file);
      mkdirSync(dirname(destination), { recursive: true });
      if (file.endsWith('.html'))
        writeFileSync(destination, rewriteHtml(readFileSync(path, 'utf8'), file, site, files));
      else if (file.endsWith('.css'))
        writeFileSync(
          destination,
          rewriteCss(
            readFileSync(path, 'utf8'),
            (value) => mappedUrl(value, file, site, files, true),
            file,
          ),
        );
      else if (file.endsWith('.md'))
        writeFileSync(destination, rewriteMarkdown(readFileSync(path, 'utf8'), file, site, files));
      else copyFileSync(path, destination);
    }
    for (const license of ['LICENSE', 'LICENSE-CONTENT.md'])
      copyFileSync(join(repositoryRoot, license), join(staging, license));
    writeFileSync(
      join(staging, 'OFFLINE_README.md'),
      `# Bridge offline reading kit\n\n1. Extract the entire ZIP into a folder. Do not open pages inside the ZIP preview.\n2. Open index.html in a web browser. Keep every file and folder together.\n3. Follow the saved navigation to lessons, tool blueprints, guides, slides, and downloads. For a 15-minute trial, open pilot/index.html and keep the host key separate from pilot/task/index.html. Use the printed count rule offline. No server, Node installation, account, JavaScript, or internet connection is needed to read these files.\n4. Select prompt text and use your device's Copy command. Use the browser's Print command to print pages or save PDFs.\n5. Links marked “online” need an internet connection. External source documents and live chatbots are not bundled.\n\nSome mobile file viewers restrict navigation between saved files. If your device does, use the PDFs and Markdown handouts or open the extracted folder in a desktop browser.\n\n## Status and source\n\nThis is the v${SITE.version} AI-reviewed pilot. Human review and community validation pending. AI-assisted review and automated checks permit this labeled pilot; they do not establish human approval, a completed community pilot, or measured learner outcomes. A saved kit does not prove a live deployment. Preserve the release notice, individual review status, fictional-example labels, attribution, and original source when adapting the kit.\n\nOriginal source site: ${site.href}\nSource repository: ${SITE.repository}\n\nThe original canonical URLs and structured data identify the source. This kit sets saved pages to noindex; use the normal web build for hosting. The archive contains no executable JavaScript. Browser clipboard buttons and JavaScript print buttons are replaced by the device commands above.\n\n## Reuse and integrity\n\nOriginal content and assets: CC BY-SA 4.0; see LICENSE-CONTENT.md. Code: MIT; see LICENSE. Third-party sources retain their own terms.\n\n${MANIFEST} lists every other file with its byte length and SHA-256 checksum. It can detect later modifications; it is not a digital signature or a claim of authenticity. Keep the complete extracted folder when sharing this kit.\n${recheckSection(repositoryRoot)}`,
    );
    const initial = auditOfflineKit(staging, { verifyManifest: false });
    if (initial.errors.length) throw new Error(initial.errors.join('\n'));
    const manifest = {
      kind: KIND,
      schemaVersion: 1,
      version: SITE.version,
      releaseStage: SITE.releaseStage,
      sourceSite: site.href,
      sourceRepository: SITE.repository,
      reviewStatus: 'Human review and community validation pending.',
      files: walk(staging).map((path) => {
        const bytes = readFileSync(path);
        return { path: slash(relative(staging, path)), bytes: bytes.length, sha256: hash(bytes) };
      }),
    };
    writeFileSync(join(staging, MANIFEST), JSON.stringify(manifest, null, 2) + '\n');
    const checked = auditOfflineKit(staging);
    if (checked.errors.length) throw new Error(checked.errors.join('\n'));
    if (existsSync(output)) rmSync(output, { recursive: true });
    renameSync(staging, output);
    return { ...checked, outputDirectory: output, sourceSite: site.href };
  } catch (error) {
    rmSync(staging, { recursive: true, force: true });
    throw error;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const result = exportOfflineKit();
    console.log(
      `Offline export passed: ${result.htmlPages} HTML pages, ${result.files} files; open ${join(result.outputDirectory, 'index.html')}.`,
    );
  } catch (error) {
    console.error(`Offline export failed: ${error.message}`);
    process.exitCode = 1;
  }
}
