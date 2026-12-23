# Bridge

**Practical AI skills, shared locally.** Bridge is a free, open collection of short lessons, reusable tool blueprints, and a community playbook. Learn one useful thing, adapt it to your context, and pass it on.

No learner accounts. No application analytics. No hosted prompts or personal records. All essential content is static HTML and works without JavaScript.

**[Open Bridge](https://streamentry.github.io/Bridge/)** · **[Host a 15-minute trial](https://streamentry.github.io/Bridge/pilot/)** · [Learner task](https://streamentry.github.io/Bridge/pilot/task/) · [Current offline kit](https://streamentry.github.io/Bridge/downloads/bridge-offline-kit.zip)

The first usability milestone is [two real groups testing Bridge](docs/VALIDATION.md#first-milestone-for-the-ai-reviewed-pilot). Both trials are pending. With about five volunteers, try the fictional book swap on paper or a phone. Count checked results, verification and timing locally. Share only approved, non-identifying totals.

![Bridge’s AI-reviewed pilot homepage with pending human and community validation, icon navigation, and a fictional invitation example.](docs/screenshots/v0.1.3/home-hero.png)

## Project status

The **v0.1.3 AI-reviewed pilot** contains the software and editorial scope from the [original project brief](PROJECT_BRIEF.md), a full offline reading kit, recorded prompt checks, and an icon-led interface. **Human review and community validation remain pending.** Publication is authorized under the [13 December 2026 pilot release decision](docs/VALIDATION.md#authorized-ai-reviewed-pilot-publication); technical checks and AI-assisted review do not establish human approval or real-world outcomes.

| Deliverable | Status |
| --- | --- |
| Responsive static Astro site, accessible navigation, print styles | Implemented |
| 12 English lessons, each at most 20 minutes | Written; human editorial review pending |
| Intake summarizer, plain-language translator, follow-up drafter | Written; synthetic prompt smoke evidence tracked separately |
| Six community guides, facilitator notes, ten workshop slides | Written; human editorial review pending |
| Four printable PDFs and seven editable workshop templates | Included |
| Complete offline ZIP, opened directly in a browser | Included; no installation or local server required |
| Sitemap, RSS, canonicals, JSON-LD, generated `llms.txt`, Markdown companions | Implemented and audited at build time |
| Content graph, publishing regression checks, browser checks, CI | Included |
| Human editorial review and two local pilots | Pending; never inferred from passing tests |
| Production hosting | GitHub Pages publishes checked `main` revisions; each deployment needs live-host verification |

Read [the latest technical verification](docs/VERIFICATION-0.1.3.md), [initial verification](docs/VERIFICATION.md), [launch validation record](docs/VALIDATION.md), [recorded model checks](docs/MODEL_CHECKS.md), and [AI-assisted editorial review](docs/EDITORIAL_REVIEW.md) for the evidence and remaining work. The original human-before-publication requirement is superseded for this explicitly labeled pilot. Human reviews and two actual local pilots remain requirements for a human-reviewed, field-validated launch. The brief's six-month adoption and completion targets are goals, not reported results.

## Use the complete kit without installing anything

Download the [current AI-reviewed offline pilot kit](https://streamentry.github.io/Bridge/downloads/bridge-offline-kit.zip), extract the entire ZIP, and open **`bridge-offline/index.html`** in a browser. Keep the complete folder together when sharing it. All lessons, blueprints, community guides, workshop slides, editable templates, PDFs, and recorded model checks are included. External sources are marked online and still need internet.

No Node installation, local server, JavaScript, model account, or internet connection is needed to read the extracted kit. Select prompt text to copy it; use the browser's Print command. Some mobile file viewers restrict local HTML navigation; the PDFs and Markdown files provide an alternative. The kit preserves pending human-review and community-validation labels; it does not establish that a local pilot happened. See [offline instructions and integrity checks](docs/OFFLINE.md) and the [current checksum](https://streamentry.github.io/Bridge/downloads/bridge-offline-kit.zip.sha256). The [original v0.1.3 snapshot](releases/bridge-offline-kit-v0.1.3.zip) and [its checksum](releases/bridge-offline-kit-v0.1.3.zip.sha256) predate the trial materials.

## Run locally

Use **Node 22.23.4 or newer in the 22.x line, or Node 24+**, and npm. `.nvmrc` selects the latest Node 22 patch.

```sh
git clone https://github.com/streamentry/Bridge.git
cd Bridge
npm ci
npm run dev
```

Open **http://localhost:4321/Bridge/**. The default configuration matches the GitHub Pages address, [https://streamentry.github.io/Bridge/](https://streamentry.github.io/Bridge/). Check the [release verification record](docs/VERIFICATION-0.1.3.md) for the published revision and observed host checks.

For a different domain or path, set the full URL explicitly before each command:

```sh
SITE_URL=https://your-community.example/ npm run dev
SITE_URL=https://your-community.example/ npm run build
SITE_URL=https://your-community.example/ npm run preview
```

`config/site.mjs` is the shared identity and URL source. It normalizes the trailing slash and prefixes internal links exactly once. Configuration is an environment variable, not a value read automatically from `.env.example`. The example file documents the variable only. A custom path such as `https://your-community.example/resources/bridge/` is supported too.

## Verify a change

```sh
npm run verify
npx playwright install chromium
npm run test:browser
```

On a Linux machine missing browser system libraries, use `npx playwright install --with-deps chromium`. `CHROMIUM_PATH` can select an already installed, compatible Chromium binary. The browser test starts and stops its own local preview server. It does not contact external sites.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start local development |
| `npm run check` | Check Astro and TypeScript |
| `npm test` | Exercise publishing, content, and toolchain regressions |
| `npm run audit:content` | Check completeness, ordering, prerequisites, dates, and review provenance |
| `npm run build` | Audit content, build `dist/`, export/package the offline kit, then audit the actual output |
| `npm run package:offline` | Recreate the offline folder, ZIP, and checksum from an existing build with the same `SITE_URL` |
| `npm run audit:seo` | Recheck an existing `dist/` using the same `SITE_URL` |
| `npm run preview` | Serve the generated site locally |
| `npm run test:browser` | Check JavaScript-free reading, accessibility, mobile layouts, clipboard, downloads, storage, and HTTP404 behavior |
| `npm run verify` | Run type checks, regression tests, and the audited build |

The publishing audit parses real HTML and XML. It checks unique metadata, exactly one H1 and canonical, structured data, internal links and anchors, assets, 1200×630 social images, PDF integrity, sitemap/feed alignment, crawler configuration, draft exclusion, and Markdown companions. The content audit rejects missing prerequisites, cycles, duplicate order, future verification dates, and unsupported human-review claims.

The checker currently needs a narrowly scoped npm override to align `@napi-rs/wasm-runtime` with the emnapi versions declared by `@astrojs/astro2tsx`. Without it, this dependency combination exports an undefined converter. The lockfile and a real conversion regression protect the fix; do not remove the override just to reduce the dependency list. See [toolchain notes](docs/TOOLCHAIN.md).

## Content and routes

| Route | What it provides |
| --- | --- |
| `/start-here/` | A ten-minute fictional invitation exercise |
| `/learn/` | The 12-lesson curriculum and lesson navigation |
| `/build/` | Three prompts and complete review workflows |
| `/playbook/` | Session planning, adaptation, consent, local replication, case studies, and pilot validation |
| `/pilot/` | Book swap v1 host instructions, separate learner task, local calculator and optional public report |
| `/downloads/` | Printable PDFs, editable templates, and offline guidance |
| `/slides/` | Ten browser-presentable workshop slides with facilitator notes |
| `/about/` | Mission, editorial status, attribution, and corrections |
| `/privacy/` | Application behavior, host logs, external services, and workshop choices |
| `/changelog/` | A visible record of changes |
| `/model-checks/` | Recorded synthetic prompts, outputs, failure, revisions, and limits |
| `/content/{collection}/{slug}.md` | Generated Markdown companions with absolute reading-page links |

Route examples are relative to the configured site root. All collections live in `src/content/`, with schema definitions in **`src/content.config.ts`** (the current Astro content-layer location). `locale` and `translationKey` support future localization; v0.1 serves English only and makes no translation-completeness claim.

Every lesson includes an answer-first opening, a fictional example, a timed exercise, a checkable completion criterion, a paper route, facilitator notes, and questions people ask. Every blueprint includes source checks, failure cases, a redaction boundary, and a manual fallback. Bridge does not execute models or send messages.

### Editorial changes

1. Edit the relevant Markdown source and its version/date honestly.
2. New unreviewed lessons and blueprints default to `draft: true`, excluding them from pages, navigation, feeds, and exports. Remove it only after recorded human review, or recorded AI-assisted editorial review and deliberate maintainer inclusion in an authorized pilot.
3. Preserve the fictional-data labels and distinguish reference examples from actual recorded outputs.
4. A `lastVerified` date is an editorial-check date, not proof of model reliability or a local pilot.
5. Record a real human review before changing `reviewStatus` to `human-reviewed`. The audit requires a distinct `reviewer` and a `reviewEvidence` URL.
6. Update the changelog, rerun the relevant checks, and review the rendered page.

The initial collection remains `needs-human-review`. The pilot publication decision permits release with that status visible; it does not satisfy the original brief's human editorial requirement or permit unchecked drafts to enter the pilot.

## Offline and printable materials

The PDFs and editable source templates are committed under `public/downloads/`. The facilitator kit is three A4 pages; the privacy checklist is two. The Book swap learner and host sheets each fit one page. The host QR code links to the original online learner page. All four retain source attribution and editorial status. The ten workshop slides use the same fictional notice, protected facts, and 90-minute agenda as the kit, including its break and second practice exercise.

To regenerate PDFs after editing their Markdown source:

```sh
python -m pip install -r scripts/requirements-assets.txt
python scripts/generate-downloads.py
```

Render and visually inspect all pages after regeneration. The generator records a source SHA-256 in PDF metadata; a PDF file header check alone cannot prove layout or content fidelity. `scripts/generate-assets.py` regenerates the original social cards using Pillow and DejaVu Sans. Normal site builds use the committed assets and require no Python installation.

Every build generates `dist/downloads/bridge-offline-kit.zip` and its SHA-256 checksum. The saved pages use relative file links, retain source provenance, and remove executable JavaScript. The ZIP contains a file-by-file integrity manifest and both licenses. The versioned ZIP under `releases/` is a durable pilot snapshot; it does not expire with CI artifacts. See [OFFLINE.md](docs/OFFLINE.md) for export and browser verification details. Individual Markdown downloads also work directly in a text editor. A live chatbot remains optional; paper exercises work offline.

## Deploy an independent copy

The output is ordinary static files. No database, API keys, server runtime, or paid model subscription is needed to host it.

### GitHub Pages

1. Follow the [AI-reviewed pilot publication checklist](docs/VALIDATION.md#authorized-ai-reviewed-pilot-publication), retaining visible pending-review labels and recorded evidence.
2. For a new repository, select **Pages → Source → GitHub Actions** in repository settings. This is already configured for `streamentry/Bridge`.
3. If needed, configure a repository `SITE_URL` variable for the full custom domain/path. Otherwise the workflow uses the Pages URL returned by GitHub.
4. Merge the reviewed candidate into `main`. **Publish Bridge to GitHub Pages** runs on pushes to `main` and can also be started manually from `main`; its checks must pass before deployment.
5. Record the deployed revision and verify HTTPS, visible pilot status, a deep lesson URL, an unknown URL's HTTP404, downloads, feed, and sitemap at the deployed host.

`Verify Bridge` checks repository, custom-domain, and nested-path configurations and preserves artifacts. The separate Pages workflow publishes `main` after content, type, regression, build, and browser checks, then verifies the deployed host. Pull requests do not publish. Human review and community validation remain pending until their evidence is recorded, even after a successful deployment.

A `robots.txt` under `/Bridge/` does **not** control crawling of `streamentry.github.io`: crawlers read the origin-root `/robots.txt`. Configure that root file or use a dedicated domain if the declared training-crawler preference is important. Do not treat robots rules as privacy or access control.

### Other static hosts

Build with the intended `SITE_URL`, upload `dist/`, serve directory indexes, and configure the host to return `404.html` with an actual HTTP404 for missing paths. Avoid SPA rewrites that return the homepage with HTTP200. Update the privacy page for the new host's request logging and retention practices.

## Repository map

```text
config/site.mjs             Shared site identity and base-path helpers
src/content.config.ts       Validated, locale-ready content schemas
src/content/                Lessons, tool blueprints, community guides
src/components/             Navigation, metadata, cards, prompts, provenance
src/layouts/                Page and content reading layouts
src/pages/                  Static routes and generated feeds/exports
src/lib/                    Pure URL, schema, date, and content helpers
src/styles/                 Responsive reading and print styles
public/downloads/           Printable PDFs and editable source handouts
releases/                   Versioned offline pilot ZIP and checksum
scripts/                    Content/output audits and asset generators
tests/                      Publishing, offline, and browser verification
docs/                       Editorial, technical, and launch evidence
.github/workflows/          CI and checked Pages publication from main
```

## Contribute and correct

Use the [correction issue form](https://github.com/streamentry/Bridge/issues/new?template=correction.yml) for a specific wrong claim or broken step. Share only public or fictional examples. Do not post participant records, identifiable feedback, credentials, or private prompts.

Prefer an observable improvement: a beginner completes a task with less help, a draft preserves a condition it previously lost, or a community can run a session independently. Extra pages and green builds are useful inputs, not mission outcomes.

## Sources and implementation decisions

- [Astro 7 upgrade guide](https://docs.astro.build/en/guides/upgrade-to/v7/): runtime and content-schema changes.
- [Astro content collections](https://docs.astro.build/en/guides/content-collections/): typed build-time content and routing.
- [Astro deployment to GitHub Pages](https://docs.astro.build/en/guides/deploy/github/): `site`, `base`, and deployment behavior.
- [Google Search guidance on generative AI features](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide): ordinary search foundations remain relevant; special discovery files do not guarantee citations.
- [W3C accessibility guidance](https://www.w3.org/WAI/fundamentals/accessibility-intro/): access includes more than passing an automated scan.

The original specification is preserved in [PROJECT_BRIEF.md](PROJECT_BRIEF.md). Its unresolved `[reference:...]` markers and placeholder identities are historical planning material, not verified sources or deployed configuration. The implementation uses real repository identity, current Astro APIs, validated URLs, and explicit evidence boundaries.

## Contribute, report, or govern

- **Report a correction or outdated model behavior:** [Correction form](https://github.com/streamentry/Bridge/issues/new?template=correction.yml)
- [Report one real pilot](https://github.com/streamentry/Bridge/issues/new?template=pilot-report.yml) with consented group totals only.
- **Share a community session report (no attendee PII):** [Workshop Report form](https://github.com/streamentry/Bridge/issues/new?template=workshop-report.yml)
- **Governance & design:** [AGENTS.md](AGENTS.md) · [DESIGN.md](DESIGN.md) · [CONTRIBUTING.md](CONTRIBUTING.md) · [SECURITY.md](SECURITY.md)

## License

- **Code:** [MIT](LICENSE).
- **Original teaching content and assets:** [CC BY-SA 4.0](LICENSE-CONTENT.md).
- Third-party sources and dependencies retain their own terms.

Credit the original, describe your changes, and keep adaptations open. Build a Bridge your community can own.
