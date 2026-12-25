import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseDocument } from 'yaml';

const COLLECTIONS = ['learn', 'tools', 'playbook'];
import { STALE_AFTER_DAYS as DEFAULT_STALE_AFTER_DAYS } from '../src/lib/recheck.mjs';
import { auditDownloadSources } from './audit-downloads.mjs';
const DAY_MS = 86_400_000;
/** A blueprint section that only names redaction, without saying what to remove, is not a checklist. */
const REDACTION_MIN_CHARS = 200;
const ANCHOR_SHAPE = /^[\p{L}\p{N}][\p{L}\p{N}\p{M}-]*$/u;

/** Heading slug in the form Astro's Markdown renderer emits, so a declared anchor can be matched against a page's own headings. */
function headingSlug(text) {
  return text.trim().toLowerCase().replace(/[^\p{L}\p{N}\p{M}\s-]/gu, '').replace(/\s+/gu, '-');
}

/**
 * Markdown sections outside fenced code blocks, each with the text up to the next heading.
 * Prompt blocks in blueprints contain `#` lines that are sample text, not page structure.
 */
function markdownSections(body) {
  const sections = [];
  let fence = null;
  for (const line of String(body ?? '').split(/\r?\n/)) {
    const fenceMatch = /^\s{0,3}(`{3,}|~{3,})/.exec(line);
    if (fenceMatch) {
      if (!fence) fence = fenceMatch[1];
      else if (fenceMatch[1][0] === fence[0] && fenceMatch[1].length >= fence.length) fence = null;
      continue;
    }
    if (fence) continue;
    const heading = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (heading) sections.push({ title: heading[2].trim(), slug: headingSlug(heading[2]), lines: [] });
    else if (sections.length) sections.at(-1).lines.push(line);
  }
  return sections.map(({ lines, ...section }) => ({ ...section, text: lines.join('\n').trim() }));
}

function filesIn(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? filesIn(path) : /\.mdx?$/.test(entry.name) ? [path] : [];
  }).sort();
}

function dateOnly(value) {
  const text = value instanceof Date ? value.toISOString().slice(0, 10) : String(value ?? '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return null;
  const timestamp = Date.parse(`${text}T00:00:00Z`);
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== text) return null;
  return text;
}

/**
 * Published pages with the date each is due for a human re-check, earliest first.
 * Readers of a saved offline kit never see build warnings, so the kit prints this list.
 */
export function recheckSchedule({ contentDir = 'src/content', staleAfterDays = DEFAULT_STALE_AFTER_DAYS } = {}) {
  if (!Number.isInteger(staleAfterDays) || staleAfterDays < 1) throw new Error('Re-check schedule staleAfterDays must be a positive whole number.');
  const schedule = [];
  for (const collection of COLLECTIONS) {
    for (const file of filesIn(join(contentDir, collection))) {
      const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(readFileSync(file, 'utf8'));
      const data = match ? parseDocument(match[1], { uniqueKeys: true, prettyErrors: false }).toJS() : null;
      const lastVerified = data && typeof data === 'object' ? dateOnly(data.lastVerified) : null;
      // Unparseable or undated pages are the content audit's job to reject; skip them here.
      if (data?.draft !== false || !lastVerified) continue;
      const recheckBy = new Date(Date.parse(`${lastVerified}T00:00:00Z`) + staleAfterDays * DAY_MS).toISOString().slice(0, 10);
      const path = relative(contentDir, file).split(sep).join('/');
      schedule.push({ path, title: typeof data.title === 'string' ? data.title.trim() : path, lastVerified, recheckBy });
    }
  }
  return schedule.sort((a, b) => a.recheckBy.localeCompare(b.recheckBy) || a.path.localeCompare(b.path));
}

/** Cross-entry checks complement Astro's per-entry content schemas. */
export function auditContent({
  contentDir = 'src/content',
  today = new Date().toISOString().slice(0, 10),
  minimums = { learn: 12, tools: 3, playbook: 6 },
  staleAfterDays = DEFAULT_STALE_AFTER_DAYS,
} = {}) {
  const errors = [];
  const warnings = [];
  const entries = [];
  const todayDate = dateOnly(today);
  if (!todayDate) return { errors: ['Content audit requires a valid current date.'], warnings, counts: {} };
  if (!Number.isInteger(staleAfterDays) || staleAfterDays < 1) return { errors: ['Content audit staleAfterDays must be a positive whole number.'], warnings, counts: {} };

  for (const collection of COLLECTIONS) {
    const base = join(contentDir, collection);
    for (const file of filesIn(base)) {
      const path = relative(contentDir, file).split(sep).join('/');
      const fail = (message) => errors.push(`${path}: ${message}`);
      const source = readFileSync(file, 'utf8');
      const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/.exec(source);
      if (!match) { fail('missing YAML frontmatter'); continue; }
      const document = parseDocument(match[1], { uniqueKeys: true, prettyErrors: false });
      if (document.errors.length) { fail(`invalid frontmatter: ${document.errors.map((error) => error.message).join('; ')}`); continue; }
      const data = document.toJS();
      if (!data || typeof data !== 'object' || Array.isArray(data)) { fail('frontmatter must be a mapping'); continue; }
      const id = relative(base, file).split(sep).join('/').replace(/\.mdx?$/, '');
      const entry = { collection, id, path, data, body: match[2], fail };
      entries.push(entry);

      for (const [key, min, max] of [['title', 10, 60], ['description', 50, 160]]) {
        if (typeof data[key] !== 'string' || data[key].trim().length < min || data[key].trim().length > max) fail(`${key} must be ${min}–${max} characters`);
      }
      for (const key of ['author', 'translationKey']) {
        if (typeof data[key] !== 'string' || !data[key].trim()) fail(`missing ${key}`);
      }
      if (typeof data.locale !== 'string' || !/^[a-z]{2,3}(?:-[A-Za-z0-9]+)*$/.test(data.locale)) fail('missing or invalid locale');
      if (typeof data.version !== 'string' || !/^\d+\.\d+\.\d+$/.test(data.version)) fail('version must be a semantic version string');
      if (data.draft !== undefined && typeof data.draft !== 'boolean') fail('draft must be a boolean');
      if (!['needs-human-review', 'human-reviewed'].includes(data.reviewStatus)) fail('missing or invalid reviewStatus');
      if (data.reviewStatus === 'human-reviewed') {
        if (typeof data.reviewer !== 'string' || !data.reviewer.trim()) fail('human-reviewed content requires a named reviewer');
        else if (typeof data.author === 'string' && data.reviewer.trim() === data.author.trim()) fail('the reviewer must be someone other than the author');
        try {
          const evidence = new URL(data.reviewEvidence);
          if (!['https:', 'http:'].includes(evidence.protocol)) throw new Error('Invalid review evidence URL');
        } catch { fail('human-reviewed content requires a reviewEvidence URL to the recorded review'); }
      }
      for (const key of ['published', 'lastVerified']) {
        const date = dateOnly(data[key]);
        if (!date) fail(`${key} must be a real date in YYYY-MM-DD format`);
        else if (date > todayDate) fail(`${key} cannot be in the future (${date})`);
      }
      if (!entry.body.trim()) fail('body is empty');
      if (collection === 'learn') {
        if (!Number.isInteger(data.order) || data.order < 1) fail('lesson order must be a positive integer');
        if (!Number.isInteger(data.duration) || data.duration < 1 || data.duration > 20) fail('lesson duration must be between 1 and 20 minutes');
        if (!Array.isArray(data.prerequisites) || data.prerequisites.some((id) => typeof id !== 'string')) fail('prerequisites must be a list of lesson IDs');
      }
      // AGENTS.md standard 3: a blueprint must prominently carry its redaction checklist. The
      // privacy risk level is a schema field shown beside the page; the checklist is in the body,
      // so each blueprint declares which of its own headings holds it.
      if (collection === 'tools') {
        const anchor = typeof data.redactionAnchor === 'string' ? data.redactionAnchor.trim() : '';
        if (!anchor || !ANCHOR_SHAPE.test(anchor)) fail('redactionAnchor must be the heading slug of the section listing what to remove before using a model');
        else {
          const section = markdownSections(entry.body).find((heading) => heading.slug === anchor);
          if (!section) fail(`redactionAnchor "${anchor}" names no heading on this page`);
          else if (section.text.length < REDACTION_MIN_CHARS) fail(`the redaction section "${section.title}" has ${section.text.length} characters of guidance; a blueprint must say what to remove (at least ${REDACTION_MIN_CHARS})`);
        }
      }
    }
  }

  // Match the schema's draft-by-default behavior: publication requires an explicit opt-in.
  const published = entries.filter((entry) => entry.data.draft === false);
  // Warn, never fail: an aging date needs a human re-check, not a blocked build.
  for (const entry of published) {
    const verified = dateOnly(entry.data.lastVerified);
    if (!verified || verified > todayDate) continue;
    const age = Math.round((Date.parse(`${todayDate}T00:00:00Z`) - Date.parse(`${verified}T00:00:00Z`)) / DAY_MS);
    if (age > staleAfterDays) warnings.push(`${entry.path}: lastVerified ${verified} is ${age} days old (re-check after ${staleAfterDays} days)`);
  }
  const counts = Object.fromEntries(COLLECTIONS.map((collection) => [collection, published.filter((entry) => entry.collection === collection && entry.data.locale === 'en').length]));
  for (const collection of COLLECTIONS) {
    const minimum = minimums[collection] ?? 0;
    if (counts[collection] < minimum) errors.push(`${collection}: expected at least ${minimum} published English entries; found ${counts[collection]}`);
  }

  for (const key of ['title', 'description']) {
    const seen = new Map();
    for (const entry of published) {
      const value = typeof entry.data[key] === 'string' ? `${entry.data.locale}:${entry.data[key].trim().toLowerCase()}` : null;
      if (!value) continue;
      if (seen.has(value)) entry.fail(`duplicate ${key} with ${seen.get(value)}`);
      else seen.set(value, entry.path);
    }
  }
  const entryKeys = new Map();
  const translationKeys = new Map();
  for (const entry of entries) {
    const key = `${entry.collection}:${entry.id}`;
    if (entryKeys.has(key)) entry.fail(`duplicate content ID with ${entryKeys.get(key)}`);
    else entryKeys.set(key, entry.path);
    const translationKey = `${entry.collection}:${entry.data.locale}:${entry.data.translationKey}`;
    if (translationKeys.has(translationKey)) entry.fail(`duplicate translation key for this locale with ${translationKeys.get(translationKey)}`);
    else translationKeys.set(translationKey, entry.path);
  }

  const lessons = published.filter((entry) => entry.collection === 'learn');
  const lessonsById = new Map(lessons.map((lesson) => [lesson.id, lesson]));
  const locales = new Set(lessons.map((lesson) => lesson.data.locale));
  for (const locale of locales) {
    const localized = lessons.filter((lesson) => lesson.data.locale === locale);
    const orders = localized.map((lesson) => lesson.data.order).sort((a, b) => a - b);
    if (orders.some((order, index) => order !== index + 1)) errors.push(`learn (${locale}): published lesson orders must be unique and contiguous from 1; found ${orders.join(', ')}`);
  }
  for (const lesson of lessons) {
    if (!Array.isArray(lesson.data.prerequisites)) continue;
    for (const id of lesson.data.prerequisites) {
      const required = lessonsById.get(id);
      if (!required) lesson.fail(`prerequisite does not name a published lesson: ${id}`);
      else if (required.data.locale !== lesson.data.locale) lesson.fail(`prerequisite is in a different locale: ${id}`);
      else if (required.data.order >= lesson.data.order) lesson.fail(`prerequisite must precede this lesson: ${id}`);
    }
  }
  const visiting = new Set();
  const visited = new Set();
  function visit(id, chain = []) {
    if (visiting.has(id)) { errors.push(`Lesson prerequisite cycle: ${[...chain, id].join(' → ')}`); return; }
    if (visited.has(id)) return;
    const lesson = lessonsById.get(id);
    if (!lesson) return;
    visiting.add(id);
    if (Array.isArray(lesson.data.prerequisites)) for (const prerequisite of lesson.data.prerequisites) visit(prerequisite, [...chain, id]);
    visiting.delete(id);
    visited.add(id);
  }
  for (const lesson of lessons) visit(lesson.id);

  return { errors, warnings, counts };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const project = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const result = auditContent({ contentDir: process.argv[2] || join(project, 'src/content') });
  const downloads = auditDownloadSources({ downloadsDir: join(project, 'public/downloads') });
  result.errors.push(...downloads.errors);
  if (result.warnings.length) {
    console.warn(`Content audit: ${result.warnings.length} published page(s) are due for re-verification:`);
    for (const warning of result.warnings) console.warn(`  - ${warning}`);
  }
  if (result.errors.length) {
    console.error(`Content audit failed with ${result.errors.length} issue(s):`);
    for (const error of result.errors) console.error(`  - ${error}`);
    process.exitCode = 1;
  } else console.log(`Content audit passed: ${result.counts.learn} lessons, ${result.counts.tools} blueprints, ${result.counts.playbook} guides; ordering, prerequisites, dates, and provenance checked; ${downloads.checked} PDF handout(s) match their Markdown sources.`);
}
