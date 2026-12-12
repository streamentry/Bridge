# Bridge — Project Brief & Technical Blueprint

> **Bridge is an open, local-first project that closes the AI access gap one community at a time — by teaching people to use AI, giving them reusable tool blueprints, and connecting them to others doing the same work.**

| Field | Value |
|---|---|
| **Project name** | Bridge |
| **Status** | Pre-MVP / specification |
| **Owner** | _[your name]_ |
| **Stack** | Astro 6+, TypeScript, Markdown/MDX content collections, static output |
| **Primary domain** | `bridge.example.org` (replace before launch) |
| **License** | Content: CC BY-SA 4.0 · Code: MIT |
| **Last updated** | 2026-12-12 |

---

## 1. Project Brief

### 1.1 The problem

The benefits of AI are concentrating, not spreading. The gap is rarely “access to a model” anymore — it is **translation**: the ability to turn a general-purpose tool into a specific, trusted, local use case.

Three gaps compound:

1. **Literacy gap** — most people have tried a chatbot but do not know how to use AI for real work.
2. **Tooling gap** — community organizations cannot afford custom software and do not have engineering capacity.
3. **Trust gap** — underserved communities have valid reasons to distrust technology that extracts data and exports value.

Bridge attacks all three with one asset: **open, reusable, locally owned knowledge and tooling**.

### 1.2 Mission

> Make AI capability **portable** — so a teacher, nurse, librarian, or organizer can pick it up, adapt it to their context, and pass it on without asking permission or paying a platform.

### 1.3 Who Bridge serves

| Audience | What they need | What Bridge gives them |
|---|---|---|
| **Community organizers** | Plain-language AI literacy for their members | A 12-session curriculum, faciliator notes, slides |
| **Teachers & librarians** | Safe, practical classroom/workplace use cases | Lesson plans, acceptable-use templates, demo scripts |
| **Clinic & legal-aid volunteers** | Tools that reduce administrative load | Tool blueprints for intake, triage, translation, follow-up |
| **Local small-business owners** | Affordable automation and marketing help | “Build in an afternoon” tool recipes |
| **Local developers** | A starting point that is not another SaaS | Open-source Astro starter and content collections |

### 1.4 What Bridge actually is

Bridge is **not** a model, a chatbot, or a platform. It is a **publishing and replication layer** with three surfaces:

```
┌─────────────────────────────────────────────────────────────┐
│  LEARN            BUILD              CONNECT                │
│  Curriculum       Tool blueprints    Community playbook     │
│  ─────────        ──────────────     ───────────────────    │
│  12 lessons       3 reference tools   Replication guide      │
│  Facilitator      Copy-paste prompts Local case studies      │
│  guides           Data & privacy     “Start a Bridge” kit   │
└─────────────────────────────────────────────────────────────┘
```

**Design constraint:** every page must be useful to someone with a phone, a browser, and no budget. No login. No tracking. No client-side JavaScript required to read content.

### 1.5 MVP scope

**In scope (v0.1):**

- 12 core lessons (each ≤ 20 minutes, answer-first, exercise included).
- 3 tool blueprints: (1) intake summarizer, (2) plain-language translator, (3) follow-up message drafter.
- 1 community playbook: how to run a local Bridge session and adapt the tools.
- Fully static Astro site with sitemap, RSS, canonical URLs, JSON-LD, and an optional `llms.txt`.
- One language at launch; i18n-ready content schema.
- A build-time SEO/GEO audit script that fails the build on missing metadata.

**Out of scope for v0.1:**

- User accounts, dashboards, or saved progress.
- Hosting user data or prompts.
- A custom LLM or fine-tuned model.
- Native mobile apps.
- Paid tiers or monetization.

### 1.6 Success metrics

| Metric | Target (first 6 months) | Why it matters |
|---|---|---|
| Lesson completion (self-reported) | ≥ 40% of starters finish 3+ lessons | Literacy, not traffic |
| Tool blueprint deployments | ≥ 25 documented local deployments | Replication, not downloads |
| Community replications | ≥ 5 independent local Bridge groups | The project spreads without us |
| Time-to-first-useful-output | ≤ 10 minutes from landing page | Usefulness, not content volume |
| Search/AI citation presence | Cited for 20+ long-tail “how to use AI for X” queries | Discoverability of the public good |

### 1.7 Principles and non-goals

**Principles**

1. **Local first, open always.** Everything is forkable; no dependency on Bridge-the-organization.
2. **Answer first.** Every page opens with the useful answer, then the explanation.
3. **Show the seams.** Name the model, the prompt, the limits, and the failure modes.
4. **Privacy is a feature.** Do not collect what you do not need; teach others the same.
5. **No hype.** If a tool is unreliable, say so on the page.

**Non-goals**

- Becoming a startup or a platform.
- Competing with general AI assistants.
- Publishing “AI news” or model-release commentary.
- Optimizing for raw pageviews.

### 1.8 Risks and mitigations

| Risk | Likelihood | Mitigation |
|---|---|---|
| Content goes stale as models change | High | Version each lesson; include a “last verified” date and a changelog |
| Learners cannot afford API access | Medium | Provide free-tier and no-API alternatives for every exercise |
| Privacy harm from copy-pasting sensitive data | Medium | A dedicated privacy lesson and redaction checklist in every tool blueprint |
| The project becomes a dependency | Medium | The playbook explicitly teaches replication; no central account required |
| AI-generated content erodes trust | Medium | Human bylines, editorial review, and visible correction policy |
| GEO hype leads to wasted effort | Low–Medium | Treat `llms.txt` as a low-cost hedge; prioritize content quality and crawlability |

### 1.9 90-day roadmap

| Phase | Weeks | Deliverable |
|---|---|---|
| **Foundation** | 1–3 | Repo, Astro shell, design system, content schema, SEO/GEO layer, 3 pilot lessons |
| **Content** | 4–8 | 12 lessons, 3 tool blueprints, facilitator notes, privacy module |
| **Playbook** | 9–10 | Community replication guide, case-study template, launch checklist |
| **Validation** | 11–12 | Run 2 local pilots, fix top 10 friction points, publish v0.1 |
| **Distribution** | 13 | Launch on GitHub, relevant forums, and local networks; submit sitemap |

---

## 2. Repository Structure

### 2.1 Directory tree

```text
bridge/
├── public/
│   ├── favicon.svg
│   ├── robots.txt
│   ├── llms.txt                  # optional, low-cost GEO hedge
│   ├── og/
│   │   ├── default.png
│   │   └── learn.png
│   ├── fonts/
│   │   └── inter-var.woff2
│   └── downloads/
│       ├── bridge-facilitator-kit.pdf
│       └── bridge-privacy-checklist.pdf
│
├── src/
│   ├── pages/
│   │   ├── index.astro
│   │   ├── start-here.astro
│   │   ├── about.astro
│   │   ├── privacy.astro
│   │   ├── 404.astro
│   │   ├── rss.xml.ts
│   │   ├── learn/
│   │   │   ├── index.astro
│   │   │   └── [...slug].astro
│   │   ├── build/
│   │   │   ├── index.astro
│   │   │   └── [...slug].astro
│   │   └── playbook/
│   │       ├── index.astro
│   │       └── [...slug].astro
│   │
│   ├── layouts/
│   │   ├── BaseLayout.astro       # <head>, skip link, header, footer
│   │   ├── LessonLayout.astro     # lesson-specific chrome + progress nav
│   │   ├── ToolLayout.astro       # blueprint layout + copy blocks
│   │   └── PlaybookLayout.astro
│   │
│   ├── components/
│   │   ├── SEO.astro              # canonical, OG, Twitter, robots
│   │   ├── Schema.astro           # JSON-LD graph injection
│   │   ├── Header.astro
│   │   ├── Footer.astro
│   │   ├── SkipLink.astro
│   │   ├── Breadcrumbs.astro
│   │   ├── Callout.astro          # note / warning / privacy
│   │   ├── StepList.astro
│   │   ├── PromptBlock.astro      # copyable prompt with provenance
│   │   ├── ToolCard.astro
│   │   └── LastVerified.astro
│   │
│   ├── content/
│   │   ├── config.ts              # collection schemas (Zod)
│   │   ├── learn/
│   │   │   ├── 01-what-ai-can-and-cannot-do.md
│   │   │   ├── 02-prompting-for-real-work.md
│   │   │   └── ...
│   │   ├── tools/
│   │   │   ├── intake-summarizer.md
│   │   │   ├── plain-language-translator.md
│   │   │   └── follow-up-drafter.md
│   │   └── playbook/
│   │       ├── run-a-session.md
│   │       ├── adapt-a-tool.md
│   │       └── privacy-and-consent.md
│   │
│   ├── lib/
│   │   ├── site.ts                # SITE constant: url, name, description, locale
│   │   ├── schema.ts              # typed JSON-LD builders
│   │   ├── seo.ts                 # title/description normalization
│   │   └── content.ts             # collection query helpers
│   │
│   ├── styles/
│   │   ├── global.css
│   │   └── prose.css
│   │
│   └── env.d.ts
│
├── scripts/
│   ├── audit-seo.mjs              # build-time metadata + crawlability checks
│   └── generate-llms-txt.mjs      # optional llms.txt generator
│
├── astro.config.mjs
├── package.json
├── tsconfig.json
├── .nvmrc
├── .editorconfig
├── README.md
└── PROJECT_BRIEF.md               # this file
```

### 2.2 What each layer does

| Path | Responsibility | Rule |
|---|---|---|
| `src/pages/` | File-based routing only | No business logic; delegate to layouts and lib |
| `src/layouts/` | Page chrome and `<head>` composition | Every page uses `BaseLayout` |
| `src/components/` | Reusable UI and metadata | `SEO.astro` and `Schema.astro` are the only places that emit head metadata |
| `src/content/` | All editorial content as Markdown/MDX | Content is data; schema-validated at build |
| `src/lib/` | Pure TypeScript helpers | No Astro imports; unit-testable |
| `scripts/` | Build-time audits and generators | Run in CI before deploy |
| `public/` | Served as-is | Only static files; no secrets |

### 2.3 Content collections (`src/content/config.ts`)

```ts
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const learn = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/learn' }),
  schema: z.object({
    title: z.string().max(70),
    description: z.string().min(50).max(160),
    order: z.number().int().positive(),
    duration: z.number().int().positive(), // minutes
    lastVerified: z.coerce.date(),
    prerequisites: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

const tools = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/tools' }),
  schema: z.object({
    title: z.string().max(70),
    description: z.string().min(50).max(160),
    problem: z.string(),
    inputs: z.array(z.string()),
    outputs: z.array(z.string()),
    privacyRisk: z.enum(['low', 'medium', 'high']),
    lastVerified: z.coerce.date(),
    draft: z.boolean().default(false),
  }),
});

const playbook = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/playbook' }),
  schema: z.object({
    title: z.string().max(70),
    description: z.string().min(50).max(160),
    audience: z.array(z.string()),
    lastVerified: z.coerce.date(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { learn, tools, playbook };
```

### 2.4 Routing map

| URL | Source | Layout |
|---|---|---|
| `/` | `src/pages/index.astro` | `BaseLayout` |
| `/start-here/` | `src/pages/start-here.astro` | `BaseLayout` |
| `/learn/` | `src/pages/learn/index.astro` | `BaseLayout` |
| `/learn/[slug]/` | `learn/[...slug].astro` | `LessonLayout` |
| `/build/` | `src/pages/build/index.astro` | `BaseLayout` |
| `/build/[slug]/` | `build/[...slug].astro` | `ToolLayout` |
| `/playbook/[slug]/` | `playbook/[...slug].astro` | `PlaybookLayout` |
| `/rss.xml` | `rss.xml.ts` | — |
| `/404` | `404.astro` | `BaseLayout` |

---

## 3. Astro SEO & GEO Publishing Layer

### 3.1 Strategy: what actually moves the needle in 2026

The GEO conversation matured in 2026, and the evidence points to a boring conclusion: **for Google’s generative AI surfaces, GEO is still SEO** — standard crawling, indexing, and content-quality signals. Google’s own guide explicitly says `llms.txt`, content chunking, and special schema are not required for AI search[reference:0][reference:1].

But “not required” is not the same as “never useful.” The practical priority order is:

| Priority | Tactic | Why | Effort |
|---|---|---|---|
| **P0** | Server-rendered, semantic HTML with clean text content | AI crawlers and retrieval systems parse clean HTML more reliably than JS-heavy pages[reference:2] | Low |
| **P0** | Accurate `<title>`, meta description, canonical, and one `<h1>` | Foundational ranking and snippet signals | Low |
| **P0** | `robots.txt` that allows legitimate retrieval crawlers and points to sitemap | Controls access; does not guarantee indexing but prevents accidental blocking[reference:3] | Low |
| **P1** | Content structured as answer-first paragraphs + Q&A blocks + original data | The signals most correlated with citation-worthiness are content quality, topical authority, and structure — not markup[reference:4] | Medium |
| **P1** | Accurate JSON-LD for `Organization`, `WebSite`, `BreadcrumbList`, `Article`/`LearningResource`, `HowTo` | Clarifies entities and page type; keep it accurate, not magical[reference:5] | Medium |
| **P2** | `llms.txt` and Markdown companions | Low-cost hedge; adoption is uneven and Google does not treat it specially[reference:6] | Low |
| **P2** | Per-page OG images | Improves social distribution, not AI ranking | Medium |

**The honest position:** spend 80% of effort on P0 and P1. Add P2 only if it is automated at build time and costs nothing to maintain.

### 3.2 `astro.config.mjs`

```js
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';

export default defineConfig({
  site: 'https://bridge.example.org',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !page.includes('/draft/'),
      changefreq: 'weekly',
      priority: 0.7,
      lastmod: new Date(),
    }),
  ],
  markdown: {
    shikiConfig: { theme: 'github-light' },
  },
  build: {
    format: 'directory',
  },
});
```

> Replace `site` with the real domain before launch. `@astrojs/sitemap` reads it to generate absolute URLs and `sitemap-index.xml`[reference:7].

### 3.3 `src/lib/site.ts`

Single source of truth for identity. Every metadata component imports from here.

```ts
export const SITE = {
  url: 'https://bridge.example.org',
  name: 'Bridge',
  title: 'Bridge — Close the AI access gap',
  description:
    'Open lessons, tool blueprints, and a community playbook for using AI in real local work — no login, no tracking, no budget required.',
  locale: 'en',
  author: 'Bridge contributors',
  ogImage: '/og/default.png',
  twitter: '@bridgeproject',
} as const;

export function absoluteUrl(path = '/') {
  return new URL(path, SITE.url).toString();
}
```

### 3.4 `src/components/SEO.astro`

One component owns canonical, robots, Open Graph, and Twitter tags.

```astro
---
import { SITE, absoluteUrl } from '../lib/site';

export interface Props {
  title: string;
  description: string;
  canonicalPath?: string;
  image?: string;
  type?: 'website' | 'article';
  noindex?: boolean;
  publishedTime?: string;
  modifiedTime?: string;
}

const {
  title,
  description,
  canonicalPath = Astro.url.pathname,
  image = SITE.ogImage,
  type = 'website',
  noindex = false,
  publishedTime,
  modifiedTime,
} = Astro.props;

const fullTitle = title === SITE.name ? title : `${title} | ${SITE.name}`;
const canonical = absoluteUrl(canonicalPath);
const ogImage = absoluteUrl(image);
---

<title>{fullTitle}</title>
<meta name="description" content={description} />
<link rel="canonical" href={canonical} />
<meta name="robots" content={noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'} />

<!-- Open Graph -->
<meta property="og:type" content={type} />
<meta property="og:site_name" content={SITE.name} />
<meta property="og:title" content={fullTitle} />
<meta property="og:description" content={description} />
<meta property="og:url" content={canonical} />
<meta property="og:image" content={ogImage} />
<meta property="og:locale" content={SITE.locale} />
{publishedTime && <meta property="article:published_time" content={publishedTime} />}
{modifiedTime && <meta property="article:modified_time" content={modifiedTime} />}

<!-- Twitter / X -->
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:site" content={SITE.twitter} />
<meta name="twitter:title" content={fullTitle} />
<meta name="twitter:description" content={description} />
<meta name="twitter:image" content={ogImage} />

<!-- Feed discovery -->
<link rel="alternate" type="application/rss+xml" title={`${SITE.name} RSS`} href={absoluteUrl('/rss.xml')} />
```

### 3.5 `src/components/Schema.astro`

A small, typed JSON-LD graph. Keep it accurate; do not over-mark.

```astro
---
import { SITE, absoluteUrl } from '../lib/site';

export interface Props {
  schema: Record<string, unknown> | Record<string, unknown>[];
}

const { schema } = Astro.props;
const graph = Array.isArray(schema) ? schema : [schema];

const baseGraph = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE.url}/#organization`,
      name: SITE.name,
      url: SITE.url,
      description: SITE.description,
      sameAs: [`https://github.com/bridge-project`],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE.url}/#website`,
      url: SITE.url,
      name: SITE.name,
      description: SITE.description,
      publisher: { '@id': `${SITE.url}/#organization` },
      inLanguage: SITE.locale,
    },
  ],
};
---

<script type="application/ld+json" set:html={JSON.stringify(baseGraph)} />
{graph.map((item) => (
  <script type="application/ld+json" set:html={JSON.stringify(item)} />
))}
```

**Schema builders in `src/lib/schema.ts`:**

```ts
import { SITE, absoluteUrl } from './site';

export function breadcrumb(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function learningResource(opts: {
  title: string;
  description: string;
  path: string;
  lastVerified: string;
  durationMinutes: number;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name: opts.title,
    description: opts.description,
    url: absoluteUrl(opts.path),
    learningResourceType: 'Lesson',
    educationalLevel: 'Beginner',
    timeRequired: `PT${opts.durationMinutes}M`,
    dateModified: opts.lastVerified,
    isAccessibleForFree: true,
    provider: { '@id': `${SITE.url}/#organization` },
  };
}

export function howTo(opts: {
  name: string;
  description: string;
  steps: { name: string; text: string }[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: opts.name,
    description: opts.description,
    step: opts.steps.map((s) => ({
      '@type': 'HowToStep',
      name: s.name,
      text: s.text,
    })),
  };
}
```

> **Reality check:** JSON-LD does not reliably increase AI citations by itself[reference:8]. Use it to disambiguate entities and page types, not as a citation lever.

### 3.6 `public/robots.txt`

```txt
# Bridge — crawler policy
# Goal: allow retrieval and citation; make training policy explicit.

User-agent: *
Allow: /
Disallow: /draft/
Disallow: /admin/

# Search and retrieval crawlers — allowed
User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

# Training crawlers — opt out (adjust to your policy)
User-agent: GPTBot
Disallow: /

User-agent: Google-Extended
Disallow: /

User-agent: CCBot
Disallow: /

Sitemap: https://bridge.example.org/sitemap-index.xml
```

> `robots.txt` controls crawling, not indexing. It should not be used as a substitute for `noindex`[reference:9]. Keep the crawler matrix reviewed quarterly; agent names change.

### 3.7 `public/llms.txt` (optional, low-cost hedge)

Google explicitly says you do not need `llms.txt` for generative AI search[reference:10]. Adoption across engines is uneven[reference:11]. Include it only because it is cheap, static, and can help smaller assistants that choose to read it.

```markdown
# Bridge

> Bridge is an open, local-first project that closes the AI access gap one community at a time. It publishes free lessons, reusable tool blueprints, and a replication playbook. No login, no tracking, no budget required.

## Start here
- [Start here](https://bridge.example.org/start-here/): the 10-minute orientation.
- [About Bridge](https://bridge.example.org/about/): mission, principles, and non-goals.

## Learn
- [All lessons](https://bridge.example.org/learn/): 12 practical, answer-first lessons.
- [What AI can and cannot do](https://bridge.example.org/learn/what-ai-can-and-cannot-do/): limits, failure modes, and safe use.

## Build
- [Tool blueprints](https://bridge.example.org/build/): copy-paste workflows for local organizations.
- [Intake summarizer](https://bridge.example.org/build/intake-summarizer/): reduce administrative load without storing sensitive data.

## Playbook
- [Run a session](https://bridge.example.org/playbook/run-a-session/): facilitator guide for a 90-minute workshop.
- [Privacy and consent](https://bridge.example.org/playbook/privacy-and-consent/): redaction checklist and consent script.

## Key facts
- Free and open source. Content: CC BY-SA 4.0. Code: MIT.
- No accounts, no analytics, no client-side JavaScript required to read.
- Every lesson and tool carries a `lastVerified` date.
- Contact: hello@bridge.example.org
```

**If you automate it**, generate `llms.txt` at build time from the content collections so it never drifts. A build script is preferable to a hand-maintained file.

### 3.8 Sitemap, canonicals, and RSS

- `@astrojs/sitemap` emits `sitemap-index.xml` at build[reference:12].
- Every page gets exactly one canonical from `SEO.astro`.
- `trailingSlash: 'always'` in `astro.config.mjs` keeps canonical and sitemap URLs consistent.
- Exclude drafts and utility pages from the sitemap via the `filter` option.
- `rss.xml.ts` gives readers and some crawlers a clean chronological feed.

```ts
// src/pages/rss.xml.ts
import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { SITE } from '../lib/site';

export async function GET(context: { site: URL }) {
  const lessons = await getCollection('learn', ({ data }) => !data.draft);

  return rss({
    title: SITE.title,
    description: SITE.description,
    site: context.site,
    items: lessons
      .sort((a, b) => a.data.order - b.data.order)
      .map((lesson) => ({
        title: lesson.data.title,
        description: lesson.data.description,
        link: `/learn/${lesson.id}/`,
        pubDate: lesson.data.lastVerified,
      })),
  });
}
```

### 3.9 GEO content rules (the part that actually matters)

These rules apply to every lesson, tool blueprint, and playbook page.

1. **Answer first, context second.** The first 40–60 words should directly answer the page’s core question. AI retrieval systems and humans both reward this.
2. **Use question-shaped H2s.** Write headings as the questions people actually ask (“How do I redact names before pasting into a chatbot?”), not as abstract labels (“Privacy”).
3. **Include a visible Q&A block.** Keep FAQ-style content even though FAQ rich results are deprecated; AI engines extract Q&A structure well[reference:13].
4. **Publish original, specific detail.** Real prompts, real failure modes, real screenshots, real local case studies. Original data and first-hand experience are cited more than generic summaries.
5. **Name the model and date.** “Tested with Claude and GPT-class models, December 2026” beats “AI can help.”
6. **No artificial chunking.** Write coherent pages; do not fragment content to target queries[reference:14].
7. **No keyword stuffing.** Write for meaning and context[reference:15].
8. **Ship server-rendered text.** Critical content must be in the HTML, not injected by client-side JavaScript[reference:16].
9. **One idea per page, one canonical URL.** Do not duplicate the same lesson across `/learn/` and `/guides/`.
10. **Show provenance.** Author, reviewer, `lastVerified`, and a changelog link on every substantive page.

### 3.10 Build-time SEO/GEO audit (`scripts/audit-seo.mjs`)

Run this in CI before deploy. It should fail the build, not just warn.

```js
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist';
const errors = [];

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full);
    else if (full.endsWith('.html')) check(full);
  }
}

function check(file) {
  const html = readFileSync(file, 'utf8');
  const rel = file.replace(DIST, '');

  if (!/<title>[^<]{10,70}<\/title>/.test(html)) {
    errors.push(`${rel}: missing or poorly sized <title>`);
  }
  if (!/<meta name="description" content="[^"]{50,160}"\s*\/?>/.test(html)) {
    errors.push(`${rel}: missing or poorly sized meta description`);
  }
  if (!/<link rel="canonical" href="https?:\/\//.test(html)) {
    errors.push(`${rel}: missing absolute canonical`);
  }
  if (!/<h1[\s>]/.test(html)) {
    errors.push(`${rel}: missing <h1>`);
  }
  if (/<meta name="robots" content="noindex/.test(html) && !rel.includes('404')) {
    errors.push(`${rel}: noindex page in sitemap-eligible output`);
  }
  if (!/"@context"\s*:\s*"https:\/\/schema\.org"/.test(html)) {
    errors.push(`${rel}: missing JSON-LD`);
  }
}

walk(DIST);

if (errors.length) {
  console.error(`SEO audit failed with ${errors.length} issue(s):`);
  errors.forEach((e) => console.error(`  - ${e}`));
  process.exit(1);
}

console.log('SEO audit passed.');
```

Add to `package.json`:

```json
{
  "scripts": {
    "dev": "astro dev",
    "build": "astro build && node scripts/audit-seo.mjs",
    "preview": "astro preview",
    "check": "astro check",
    "audit:seo": "node scripts/audit-seo.mjs"
  }
}
```

### 3.11 Deployment checklist

Before every production deploy:

- [ ] `site` in `astro.config.mjs` matches the production domain.
- [ ] `npm run build` passes, including the SEO audit.
- [ ] `sitemap-index.xml` exists in `dist/` and contains only public pages.
- [ ] `robots.txt` points to the correct sitemap URL.
- [ ] Every page has one `<h1>`, one canonical, and a unique title/description.
- [ ] JSON-LD validates in Google’s Rich Results Test (even if no rich result is expected).
- [ ] No critical content requires client-side JavaScript.
- [ ] `llms.txt` (if present) links only to live, public URLs.
- [ ] 404 page returns HTTP 404, not a soft 200.
- [ ] RSS feed validates.
- [ ] OG image renders at 1200×630 and is under 300 KB.
- [ ] Privacy page is current and linked in the footer.

---

## 4. Appendix: Page inventory and content model

### 4.1 Page inventory (MVP)

| Page | Primary query intent | Schema |
|---|---|---|
| `/` | “What is Bridge?” | `Organization`, `WebSite` |
| `/start-here/` | “How do I start using AI for my community?” | `HowTo`, `BreadcrumbList` |
| `/learn/` | “Free AI lessons for beginners” | `CollectionPage`, `BreadcrumbList` |
| `/learn/[slug]/` | “How to [specific skill]” | `LearningResource`, `BreadcrumbList` |
| `/build/` | “AI tools for small nonprofits” | `CollectionPage`, `BreadcrumbList` |
| `/build/[slug]/` | “How to build [specific tool]” | `HowTo`, `BreadcrumbList` |
| `/playbook/run-a-session/` | “How to run an AI workshop” | `HowTo`, `BreadcrumbList` |
| `/playbook/privacy-and-consent/` | “AI privacy checklist” | `Article`, `BreadcrumbList` |
| `/about/` | “Who is behind Bridge?” | `AboutPage`, `Organization` |
| `/privacy/` | “Bridge privacy policy” | `WebPage` |

### 4.2 Editorial frontmatter template

```yaml
---
title: "How to redact sensitive data before using a chatbot"
description: "A five-minute checklist for removing names, account numbers, and identifying details before pasting text into an AI tool — with a copy-paste prompt."
order: 4
duration: 12
lastVerified: 2026-12-12
prerequisites:
  - "What AI can and cannot do"
draft: false
---
```

### 4.3 Definition of done for every page

A page is not publishable until it has:

- [ ] A direct answer in the first paragraph.
- [ ] At least one concrete example or exercise.
- [ ] A visible `lastVerified` date.
- [ ] A named author or “Bridge contributors” byline.
- [ ] One canonical URL and one `<h1>`.
- [ ] Passed the build-time SEO audit.
- [ ] Been read by one human other than the author.

---

## References

- Astro project structure conventions: `src/pages/` is reserved; other folders are conventions[reference:17].
- Astro sitemap integration emits `sitemap-index.xml` from the configured `site`[reference:18].
- Google’s May 2026 generative AI search guide: AEO/GEO are “still SEO”; `llms.txt`, chunking, and special schema are not required[reference:19].
- Google explicitly says `llms.txt` is unnecessary for AI search; standard crawling and indexing suffice[reference:20].
- Structured data does not measurably increase AI citations; content quality and structure matter more[reference:21][reference:22].
- `llms.txt` adoption is uneven across engines; treat it as low-cost, low-certainty hygiene[reference:23].
- Crawler access, robots.txt, and minimizing JavaScript for critical content remain important[reference:24].
- Astro-AEO and similar integrations can generate Markdown companions and `llms.txt` at build time[reference:25].

---

*End of brief. Fork it, adapt it, and ship the local version.*