# Bridge v0.1.3 AI-reviewed pilot verification

**Recorded: 13 December 2026. Release stage: AI-reviewed pilot. Human review and community validation remain pending.** The publication decision permits this explicitly labeled pilot after recorded AI-assisted review and technical checks. It does not establish human editorial approval, fluent translation review, completed community pilots, or measured learner outcomes.

## Publication scope and review

The [current release policy](VALIDATION.md#authorized-ai-reviewed-pilot-publication) supersedes the original human-before-publication requirement for this pilot. The [original brief](../PROJECT_BRIEF.md) and earlier verification records remain historical evidence. Human reviews and two real local pilots are still required before claiming a human-reviewed, field-validated launch.

The existing [AI-assisted editorial review](EDITORIAL_REVIEW.md) and [recorded synthetic prompt checks](MODEL_CHECKS.md) remain the content-review evidence. They retain the known failures and limits; no new provider compatibility, human review, or learner outcomes are claimed. All 21 substantive guides still have `reviewStatus: needs-human-review`.

This release's code and policy received AI-assisted cross-review. That review identified and corrected an omitted-draft publication path and missing release context in standalone Markdown. It is AI review, not independent human approval.

## What changed

- Every HTML page, including the custom 404, carries an **AI-reviewed pilot** notice and **Human review and community validation pending.** A short Review status link explains the evidence and limits.
- The notice survives no-JavaScript reading, print styles, and extracted offline files. Markdown companions, discovery metadata, and the offline manifest also carry the pilot status.
- About, changelog, contributor instructions, and publication policy distinguish this authorized pilot from later human and community validation.
- New content without a `draft` flag now defaults to draft in both the content schema and raw content audit. The existing 21 deliberately included guides keep `draft: false` and their pending review status.
- The local-pilot guide's provisional rule is now named a **community-validation rule**. Its thresholds, denominators, zero-participant handling, and serious-incident stop rule are unchanged; that guide's own version is 0.1.1.
- GitHub Pages builds one configured HTTPS address, checks the actual publication artifact in a browser, publishes that artifact, and checks the deployed host. The downloaded ZIP must match both its published checksum and the exact archive digest from the tested build.

## Observed local verification

| Check | Result |
| --- | --- |
| Astro and TypeScript | 47 files checked; zero errors, warnings, or hints. |
| Regression suite | 81 tests passed; zero failures. This includes omitted-draft and stale-deployment regressions. |
| Content audit | 12 lessons, three blueprints, six guides; ordering, prerequisites, dates, and provenance passed. |
| Static publishing audit | 33 HTML pages and 32 sitemap URLs; metadata, links, feeds, assets, and draft exclusion passed. |
| JavaScript-free reading | All 33 web pages and 33 extracted offline pages loaded without horizontal overflow at a 390-pixel viewport. |
| Release visibility | All 66 pages retained the visible pilot label and both pending statuses, with expected version/stage/revision metadata. The real unknown-route 404 also retained the notice. |
| Accessibility scans | 14 representative pages; zero reported axe violations. |
| Responsive layouts | 27 route/viewport combinations at 360, 768, and 1440 pixels; no horizontal overflow. |
| Keyboard and print | Review status links worked online and offline. Article sections, skip link, pending-review visibility, and closed-disclosure printing passed. The pilot notice remained visible in both print contexts. |
| Privacy and downloads | No application cookies, local/session storage, third-party page requests, or failed resources. Clipboard, PDFs, Markdown, ZIP extraction, and the integrity manifest passed. |
| Deployment-parser integration | All 15 resource checks passed against real generated files through an in-memory response adapter, including the exact ZIP digest. This is artifact verification, not live-host evidence. |

The saved [browser report](browser-report-0.1.3.json) records the actual observations and browser version. Local execution used Node **24.24.0**, npm **11.21.3**, Playwright **1.66.0**, and Chromium **158.0.8127.0**. The workspace's Playwright CDN download returned HTTP403, so the local run selected the compatible Chromium binary through the supported `CHROMIUM_PATH` option. GitHub CI independently installs Playwright's own Chromium; its results belong to the corresponding workflow run.

The complete verification command passed before the final deployment-check addition; the full regression suite was rerun afterward and passed all 81 tests. That addition changes the workflow/audit only, not the browser-tested site or archive.

### Visual evidence

The desktop homepage, mobile homepage, and extracted offline downloads page were visually inspected for clipping, readable status, and visible next actions. All eight browser captures are saved under [screenshots/v0.1.3](screenshots/v0.1.3/).

- [Desktop homepage](screenshots/v0.1.3/home-hero.png)
- [Mobile homepage](screenshots/v0.1.3/home-mobile.png)
- [Offline downloads](screenshots/v0.1.3/offline-kit-mobile.png)

## Versioned offline snapshot

- [AI-reviewed offline pilot v0.1.3](../releases/bridge-offline-kit-v0.1.3.zip)
- [SHA-256 checksum](../releases/bridge-offline-kit-v0.1.3.zip.sha256)
- **518,868 bytes**, 76 files, including 33 HTML pages.
- SHA-256: `35708d65ac6f45884cec7ecc2cfde56569ec4f0a5405385bdec645d8fe6f6f4a`

Extract the entire archive and open **bridge-offline/index.html**. No installation, account, local server, JavaScript, or internet connection is required to read it. External references still need internet.

This committed snapshot records the local build marker. The Pages build embeds its exact GitHub commit in every page, so its hosted ZIP has its own checksum. Check each download against the checksum shipped beside it. Previous snapshots and their evidence remain unchanged.

## Production verification record

Intended public address: **https://streamentry.github.io/Bridge/**.

The local observations above precede publication. Production evidence is recorded by [Publish Bridge to GitHub Pages](https://github.com/streamentry/Bridge/actions/workflows/pages.yml) and summarized in the [v0.1.3 release pull request](https://github.com/streamentry/Bridge/pulls?q=is%3Apr+%220.1.3%22) after an observed successful deployment. A successful build alone is not that evidence.

The Pages workflow checks out the exact revision, runs the full checks and browser suite against the configured site address, then deploys the same `dist/`. Its deployed-host report records the commit, time, actual HTTPS address, release stage/version, 15 resource results, actual ZIP SHA-256, and expected tested-build SHA-256. It verifies a deep lesson, Bridge's actual HTTP404, stylesheet, images, Markdown, both PDFs, RSS, sitemap files, and robots. The workflow preserves that JSON report as `bridge-deployment-results` for 90 days. The release PR retains the observed commit and workflow links.

To repeat a live check, set `GITHUB_SHA` to the deployed commit and `EXPECTED_OFFLINE_SHA256` to the digest recorded by its build, then run:

```sh
SITE_URL=https://streamentry.github.io/Bridge/ \
DEPLOYMENT_URL=https://streamentry.github.io/Bridge/ \
node scripts/audit-deployment.mjs
```

## Remaining limits

These checks cover the tested software and Chromium behavior. They do not establish complete accessibility conformance, every phone file manager's compatibility, fluent human translation approval, professional approval, intended-model-provider reliability, or community usability. Human review, two real community pilots, and the brief's adoption goals remain pending. Host privacy-policy assessment and external structured-data validation are separate from the automated HTTP checks. No reviewer, workshop, testimonial, or learner result has been invented.
