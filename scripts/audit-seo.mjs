import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { load } from 'cheerio';
import { parseDocument } from 'yaml';

const DEFAULT_SITE = 'https://streamentry.github.io/Bridge/';
const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

function walk(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  }).sort();
}

/**
 * The content schema defaults `draft` to true, so only an explicit boolean
 * `draft: false` publishes. Anything else, including frontmatter that cannot be
 * read, is a draft here: a page built from it is a leak, not a missing page.
 */
export function isPublishedSource(source) {
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(source)?.[1];
  if (frontmatter === undefined) return false;
  const document = parseDocument(frontmatter, { uniqueKeys: true, prettyErrors: false });
  if (document.errors.length) return false;
  const data = document.toJS();
  return Boolean(data) && typeof data === 'object' && !Array.isArray(data) && data.draft === false;
}

export function normalizeSiteUrl(value = DEFAULT_SITE) {
  const url = new URL(value);
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
    throw new Error('SITE_URL must be an HTTP(S) URL without credentials, a query, or a fragment.');
  }
  url.pathname = `${url.pathname.replace(/\/+$/, '')}/`;
  return url;
}

function routeForFile(file) {
  if (file === 'index.html') return '';
  if (file === '404.html') return '404/';
  return file.endsWith('/index.html') ? file.slice(0, -10) : file;
}

/** Parse actual HTML, including decoded entities and arbitrary attribute order. */
export function checkPageMetadata({ html, path, url }) {
  const $ = load(html);
  const errors = [];
  const fail = (message) => errors.push(`${path}: ${message}`);
  const one = (selector, label) => {
    const nodes = $(selector);
    if (nodes.length !== 1) fail(`expected exactly one ${label}; found ${nodes.length}`);
    return nodes.first();
  };
  const title = one('head > title', '<title>').text().trim();
  if (title.length < 10 || title.length > 70) fail(`title length ${title.length} is outside 10–70 characters`);
  const description = one('head meta[name="description"]', 'meta description').attr('content')?.trim() ?? '';
  if (description.length < 50 || description.length > 160) fail(`description length ${description.length} is outside 50–160 characters`);
  const canonical = one('head link[rel="canonical"]', 'canonical').attr('href') ?? '';
  let canonicalUrl;
  try {
    canonicalUrl = new URL(canonical);
    if (!['http:', 'https:'].includes(canonicalUrl.protocol)) fail('canonical must use HTTP(S)');
    if (canonicalUrl.href !== url) fail(`canonical ${canonicalUrl.href} does not match ${url}`);
    if (canonicalUrl.search || canonicalUrl.hash) fail('canonical must not contain a query or fragment');
  } catch {
    fail('canonical must be an absolute URL');
  }
  one('h1', '<h1>');
  one('main', '<main>');
  const lang = $('html').attr('lang') ?? '';
  if (!/^[a-z]{2,3}(?:-[a-z0-9]+)*$/i.test(lang)) fail('missing or invalid document language');
  if (!$('head meta[name="viewport"]').length) fail('missing mobile viewport');

  const robots = one('head meta[name="robots"]', 'robots meta').attr('content')?.toLowerCase() ?? '';
  const noindex = robots.split(/[\s,]+/).includes('noindex');
  if (path === '404.html' && !noindex) fail('404 page must be noindex');
  if (path !== '404.html' && noindex) fail('public content must not be accidentally marked noindex');

  for (const [property, expected] of [['og:title', title], ['og:description', description], ['og:url', canonical]]) {
    const actual = one(`head meta[property="${property}"]`, property).attr('content');
    if (actual !== expected) fail(`${property} must match its page metadata`);
  }
  const image = one('head meta[property="og:image"]', 'Open Graph image').attr('content') ?? '';
  try { new URL(image); } catch { fail('Open Graph image must be an absolute URL'); }
  if (!one('head meta[property="og:image:alt"]', 'Open Graph image alternative').attr('content')?.trim()) {
    fail('Open Graph image alternative must describe the image');
  }
  if (one('head meta[name="twitter:card"]', 'Twitter card').attr('content') !== 'summary_large_image') {
    fail('Twitter card must use summary_large_image');
  }

  const schemas = [];
  const scripts = $('script[type="application/ld+json"]');
  if (!scripts.length) fail('missing JSON-LD');
  scripts.each((index, element) => {
    try {
      const value = JSON.parse($(element).text());
      const items = Array.isArray(value) ? value : [value];
      for (const item of items) {
        if (!item || typeof item !== 'object' || !['https://schema.org', 'https://schema.org/'].includes(item['@context'])) fail(`JSON-LD ${index + 1} is missing the schema.org @context`);
        schemas.push(...(item?.['@graph'] ?? [item]));
      }
    } catch { fail(`JSON-LD ${index + 1} is invalid JSON`); }
  });
  if (scripts.length && !schemas.some((value) => value && value['@type'])) fail('JSON-LD has no typed entities');
  const entityIds = new Set();
  for (const entity of schemas) {
    if (!entity?.['@id']) continue;
    if (entityIds.has(entity['@id'])) fail(`duplicate JSON-LD entity @id: ${entity['@id']}`);
    entityIds.add(entity['@id']);
  }

  const ids = new Set();
  $('[id], a[name]').each((_, node) => {
    const id = $(node).attr('id') ?? $(node).attr('name');
    if (ids.has(id)) fail(`duplicate element ID ${id}`);
    ids.add(id);
  });
  const references = [];
  $('a[href], link[href], img[src], script[src], source[src], video[src], video[poster], audio[src], iframe[src]').each((_, node) => {
    const element = $(node);
    if (node.tagName === 'link' && element.attr('rel') === 'canonical') return;
    for (const attr of ['href', 'src', 'poster']) {
      const value = element.attr(attr);
      if (value) references.push({ value, tag: node.tagName, attribute: attr });
    }
  });
  $('[srcset]').each((_, node) => {
    const value = $(node).attr('srcset') ?? '';
    for (const candidate of value.split(',')) {
      const src = candidate.trim().split(/\s+/)[0];
      if (src) references.push({ value: src, tag: node.tagName, attribute: 'srcset' });
    }
  });
  return { errors, title, description, canonical, noindex, image, ids, references, schemas };
}

/** Audit a generated static site without network access or a browser. */
export function auditSite({ dist = 'dist', siteUrl = process.env.SITE_URL || DEFAULT_SITE, sourceDir, requiredDownloads = [] } = {}) {
  const errors = [];
  const root = resolve(dist);
  let site;
  try { site = normalizeSiteUrl(siteUrl); } catch (error) { return { errors: [error.message], pages: 0, indexed: 0 }; }
  if (!existsSync(root)) return { errors: [`Build output does not exist: ${root}`], pages: 0, indexed: 0 };
  const files = walk(root);
  const htmlFiles = files.filter((file) => extname(file) === '.html');
  const pages = new Map();
  const pagesByFile = new Map();
  const unique = { title: new Map(), description: new Map(), canonical: new Map() };
  for (const file of htmlFiles) {
    const path = relative(root, file).split(sep).join('/');
    const url = new URL(routeForFile(path), site).href;
    const page = { ...checkPageMetadata({ html: readFileSync(file, 'utf8'), path, url }), path, url };
    errors.push(...page.errors);
    pages.set(url, page);
    pagesByFile.set(resolve(file), page);
    for (const key of Object.keys(unique)) {
      const value = page[key];
      if (value && unique[key].has(value)) errors.push(`${path}: duplicate ${key} with ${unique[key].get(value)}`);
      else unique[key].set(value, path);
    }
  }
  if (!pages.size) errors.push('Build output contains no HTML pages');

  function localFile(url, label) {
    if (url.origin !== site.origin) return null;
    if (!url.pathname.startsWith(site.pathname)) {
      errors.push(`${label}: internal URL escapes the configured base path: ${url.href}`);
      return null;
    }
    let path;
    try { path = decodeURIComponent(url.pathname.slice(site.pathname.length)); }
    catch { errors.push(`${label}: invalid URL encoding: ${url.href}`); return null; }
    const target = resolve(root, path);
    if (target !== root && !target.startsWith(`${root}${sep}`)) {
      errors.push(`${label}: URL escapes build output: ${url.href}`);
      return null;
    }
    if (existsSync(target) && statSync(target).isFile()) return target;
    if (existsSync(join(target, 'index.html'))) return join(target, 'index.html');
    if (path === '404/' && existsSync(join(root, '404.html'))) return join(root, '404.html');
    errors.push(`${label}: broken internal URL: ${url.href}`);
    return null;
  }

  const checkedImages = new Set();
  const checkedPdfs = new Set();
  function checkPdf(file, label) {
    if (checkedPdfs.has(file)) return;
    checkedPdfs.add(file);
    const bytes = readFileSync(file);
    if (bytes.length < 100 || !bytes.subarray(0, 8).toString('ascii').startsWith('%PDF-')) errors.push(`${label}: download is not a PDF`);
    else if (!bytes.subarray(Math.max(0, bytes.length - 1024)).includes(Buffer.from('%%EOF'))) errors.push(`${label}: PDF appears truncated (missing end marker)`);
  }
  for (const page of pages.values()) {
    for (const reference of page.references) {
      if (/^(?:mailto:|tel:|data:)/i.test(reference.value)) continue;
      let url;
      try { url = new URL(reference.value, page.url); }
      catch { errors.push(`${page.path}: invalid ${reference.attribute}: ${reference.value}`); continue; }
      if (!['http:', 'https:'].includes(url.protocol)) {
        errors.push(`${page.path}: unsupported link protocol: ${reference.value}`);
        continue;
      }
      if (url.origin !== site.origin) {
        if (reference.tag !== 'a') errors.push(`${page.path}: third-party page resource: ${url.href}`);
        continue;
      }
      const target = localFile(url, page.path);
      if (target && extname(target).toLowerCase() === '.pdf') checkPdf(target, `${page.path} PDF link`);
      if (target && url.hash && pagesByFile.has(resolve(target))) {
        let fragment;
        try { fragment = decodeURIComponent(url.hash.slice(1)); } catch { fragment = url.hash.slice(1); }
        // Browser text-fragment directives are not element IDs.
        fragment = fragment.split(':~:text=')[0];
        if (fragment && !pagesByFile.get(resolve(target)).ids.has(fragment)) {
          errors.push(`${page.path}: broken fragment: ${url.href}`);
        }
      }
    }
    try {
      const imageUrl = new URL(page.image);
      if (imageUrl.origin !== site.origin) { errors.push(`${page.path}: OG image must be locally hosted`); continue; }
      const imageFile = localFile(imageUrl, `${page.path} OG image`);
      if (imageFile && !checkedImages.has(imageFile)) {
        checkedImages.add(imageFile);
        const bytes = readFileSync(imageFile);
        if (bytes.length < 24 || !bytes.subarray(0, 8).equals(PNG_SIGNATURE)) errors.push(`${page.path}: OG image must be a valid PNG`);
        else if (bytes.readUInt32BE(16) !== 1200 || bytes.readUInt32BE(20) !== 630) errors.push(`${page.path}: OG image must be 1200×630`);
        if (bytes.length >= 300_000) errors.push(`${page.path}: OG image must be under 300 KB`);
      }
    } catch { /* Invalid image URL is reported by checkPageMetadata. */ }
  }
  for (const download of requiredDownloads) {
    const file = localFile(new URL(download, site), 'Required download');
    if (file && extname(file).toLowerCase() === '.pdf') checkPdf(file, download);
  }

  const sitemapUrls = new Set();
  const sitemapFiles = new Set();
  function readSitemap(file) {
    if (sitemapFiles.has(file)) { errors.push(`Sitemap cycle or repeated sitemap: ${relative(root, file)}`); return; }
    sitemapFiles.add(file);
    if (!existsSync(file)) { errors.push(`Missing sitemap: ${relative(root, file)}`); return; }
    const $ = load(readFileSync(file, 'utf8'), { xmlMode: true });
    if ($('sitemapindex').length) {
      if (!$('sitemapindex > sitemap > loc').length) errors.push('Sitemap index is empty');
      $('sitemapindex > sitemap > loc').each((_, node) => {
        const value = $(node).text().trim();
        try {
          const url = new URL(value);
          if (url.origin !== site.origin) { errors.push(`Sitemap index points outside this site: ${value}`); return; }
          const target = localFile(url, 'Sitemap index');
          if (target) readSitemap(target);
        } catch { errors.push(`Invalid sitemap index URL: ${value}`); }
      });
    } else if ($('urlset').length) {
      $('urlset > url > loc').each((_, node) => {
        const value = $(node).text().trim();
        if (sitemapUrls.has(value)) errors.push(`Duplicate sitemap URL: ${value}`);
        sitemapUrls.add(value);
        if (!pages.has(value)) errors.push(`Sitemap URL is not a generated page canonical: ${value}`);
        else if (pages.get(value).noindex) errors.push(`Noindex page appears in sitemap: ${value}`);
      });
    } else errors.push(`Invalid sitemap document: ${relative(root, file)}`);
  }
  readSitemap(join(root, 'sitemap-index.xml'));
  for (const page of pages.values()) {
    if (!page.noindex && !sitemapUrls.has(page.url)) errors.push(`${page.path}: indexable page missing from sitemap`);
  }

  const robotsFile = join(root, 'robots.txt');
  if (!existsSync(robotsFile)) errors.push('Missing robots.txt');
  else {
    const robots = readFileSync(robotsFile, 'utf8');
    const advertised = [...robots.matchAll(/^Sitemap:\s*(\S+)\s*$/gim)].map((match) => match[1]);
    if (!advertised.includes(new URL('sitemap-index.xml', site).href)) errors.push('robots.txt must advertise the configured sitemap URL');
    const groups = [];
    let current = null;
    for (const raw of robots.split(/\r?\n/)) {
      const line = raw.replace(/#.*$/, '').trim();
      const match = /^([^:]+):\s*(.*)$/.exec(line);
      if (!match) continue;
      const key = match[1].toLowerCase();
      const value = match[2].trim();
      if (key === 'user-agent') {
        if (!current || current.hasRules) { current = { agents: [], rules: [], hasRules: false }; groups.push(current); }
        current.agents.push(value.toLowerCase());
      } else if (key === 'allow' || key === 'disallow') {
        if (current) {
          current.hasRules = true;
          if (value) current.rules.push({ allow: key === 'allow', path: value });
        }
      }
    }
    for (const agent of ['*', 'googlebot', 'bingbot', 'oai-searchbot', 'perplexitybot']) {
      const matchLength = (group) => Math.max(-1, ...group.agents.map((name) => name === '*' ? 0 : agent.includes(name) ? name.length : -1));
      const specificity = Math.max(-1, ...groups.map(matchLength));
      const rules = groups.filter((group) => matchLength(group) === specificity && specificity >= 0).flatMap((group) => group.rules);
      for (const page of pages.values()) {
        if (page.noindex) continue;
        const pathname = new URL(page.url).pathname;
        const matching = rules.filter((rule) => {
          const exactEnd = rule.path.endsWith('$');
          const pattern = (exactEnd ? rule.path.slice(0, -1) : rule.path).split('*').map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.*');
          return new RegExp(`^${pattern}${exactEnd ? '$' : ''}`).test(pathname);
        }).sort((a, b) => b.path.replace(/[*$]/g, '').length - a.path.replace(/[*$]/g, '').length || Number(b.allow) - Number(a.allow));
        if (matching.length && !matching[0].allow) {
          errors.push(`robots.txt blocks public search crawling for ${agent}: ${pathname}`);
          break;
        }
      }
    }
  }

  const rssFile = join(root, 'rss.xml');
  if (!existsSync(rssFile)) errors.push('Missing rss.xml');
  else {
    const $ = load(readFileSync(rssFile, 'utf8'), { xmlMode: true });
    if (!$('rss > channel > title').text().trim() || !$('rss > channel > description').text().trim()) errors.push('RSS channel metadata is missing');
    const items = $('rss > channel > item');
    if (!items.length) errors.push('RSS feed has no items');
    const links = new Set();
    items.each((_, item) => {
      const entry = $(item);
      const link = entry.children('link').text().trim();
      if (!pages.has(link) || pages.get(link)?.noindex) errors.push(`RSS item is not a public page: ${link}`);
      if (links.has(link)) errors.push(`Duplicate RSS item: ${link}`);
      links.add(link);
      if (!entry.children('title').text().trim() || !entry.children('description').text().trim()) errors.push(`RSS item lacks title/description: ${link}`);
      if (!Number.isFinite(Date.parse(entry.children('pubDate').text()))) errors.push(`RSS item has invalid pubDate: ${link}`);
    });
  }

  const llmsFile = join(root, 'llms.txt');
  if (!existsSync(llmsFile)) errors.push('Missing generated llms.txt');
  else {
    const llms = readFileSync(llmsFile, 'utf8');
    const links = [...llms.matchAll(/\[[^\]]+\]\((https?:\/\/[^\s)]+)\)/g)].map((match) => match[1]);
    if (!llms.startsWith('# ') || !links.length) errors.push('llms.txt must have a heading and public content links');
    for (const value of links) {
      try {
        const url = new URL(value);
        if (url.origin !== site.origin) continue;
        const target = localFile(url, 'llms.txt');
        if (target && pagesByFile.get(resolve(target))?.noindex) errors.push(`llms.txt links to a noindex page: ${value}`);
      } catch { errors.push(`llms.txt contains an invalid URL: ${value}`); }
    }
  }

  const collections = { learn: 'learn', tools: 'build', playbook: 'playbook' };
  if (sourceDir && existsSync(sourceDir)) {
    for (const [collection, route] of Object.entries(collections)) {
      for (const file of walk(join(sourceDir, collection)).filter((path) => /\.mdx?$/.test(path))) {
        const slug = relative(join(sourceDir, collection), file).split(sep).join('/').replace(/\.mdx?$/, '');
        const pageUrl = new URL(`${route}/${slug}/`, site).href;
        const companion = join(root, 'content', collection, `${slug}.md`);
        if (!isPublishedSource(readFileSync(file, 'utf8'))) {
          if (pages.has(pageUrl) || existsSync(companion)) errors.push(`Draft content was published: ${collection}/${slug}`);
        } else {
          if (!pages.has(pageUrl)) errors.push(`Published content lacks an HTML page: ${collection}/${slug}`);
          if (!existsSync(companion)) errors.push(`Published content lacks a Markdown companion: ${collection}/${slug}`);
        }
      }
    }
  }

  return { errors, pages: pages.size, indexed: sitemapUrls.size };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const project = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const result = auditSite({
    dist: process.argv[2] || join(project, 'dist'), sourceDir: join(project, 'src/content'),
    requiredDownloads: ['downloads/bridge-facilitator-kit.pdf', 'downloads/bridge-privacy-checklist.pdf', 'downloads/bridge-pilot-host.pdf', 'downloads/bridge-pilot-task.pdf'],
  });
  if (result.errors.length) {
    console.error(`Publishing audit failed with ${result.errors.length} issue(s):`);
    for (const error of result.errors) console.error(`  - ${error}`);
    process.exitCode = 1;
  } else console.log(`Publishing audit passed: ${result.pages} HTML pages, ${result.indexed} sitemap URLs; metadata, links, feeds, images, and draft exclusion checked.`);
}
