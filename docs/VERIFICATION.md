# Bridge v0.1 technical verification

**Recorded: 12 December 2026.** This record covers the implementation candidate introduced by the commit that contains this file. It records local execution, not a production deployment, a human editorial approval, or observed learner outcomes. Remote CI results belong to the associated pull request and are not inferred here.

## Observed results

| Check | Result |
| --- | --- |
| Clean dependency installation | `npm ci` completed using the committed lockfile. |
| Astro and TypeScript | 47 files checked; zero errors, warnings, or hints. |
| Node regression suite | 38 tests passed; zero failures. |
| Content audit | 12 ordered lessons, three blueprints, six playbook guides; prerequisite, metadata, draft, and review-provenance checks passed. |
| Default static build | 33 HTML pages and 32 sitemap URLs; publishing audit passed. |
| Hosting matrix | Audited builds passed for a domain root, a nested path, and the GitHub Pages project path. |
| Reading without JavaScript | All 33 generated HTML pages checked at a 390-pixel viewport. |
| Automated accessibility | 13 representative pages scanned with axe WCAG 2 A/AA, WCAG 2.1 AA, and best-practice checks; zero reported violations. |
| Responsive layout | 18 route/viewport combinations at widths of 360, 768, and 1440 pixels; no horizontal overflow. |
| Interaction and delivery | Keyboard skip link, actual clipboard write, Markdown/PDF downloads, provenance, and unknown-route HTTP 404 passed. |
| Unexpected browser behavior | No third-party requests, failed resources, runtime errors, cookies, or application browser storage found by the exercised checks. |
| PDF inspection | Both PDFs regenerated from their Markdown sources; all five A4 pages visually inspected and extracted source content compared. |
| Visual review | Desktop homepage, mobile homepage, and lesson layout inspected; heading-order defects and the mobile example-card overlap corrected. |

The three hosting configurations were `https://example.test/`, `https://example.test/community/bridge/`, and `https://streamentry.github.io/Bridge/`. They were local build configurations. No request to either example domain or claim of a live production site is implied. The final browser run used the default GitHub Pages configuration served locally.

## Execution environment and evidence

Local verification used Node **24.24.0**, npm **11.21.3**, Playwright **1.66.0**, and Chromium **158.0.8127.0**. The normal Playwright browser download returned HTTP 403 in this execution environment. A separately installed `@sparticuz/chromium` **158.0.1** package supplied the local browser through `CHROMIUM_PATH` and `CHROMIUM_ARGS`; it is not a project dependency. The browser's `--single-process` argument was omitted so Playwright's separate contexts could work. No browser assertion was disabled.

CI uses Node 22 from `.nvmrc` and installs the Chromium version expected by the locked Playwright package. A local run with the fallback browser is not evidence that the remote CI browser installation succeeded. The checker dependency override and its independently reproduced failure are documented in [TOOLCHAIN.md](TOOLCHAIN.md).

- [Browser report](browser-report.json): saved counts, browser version, and empty failure arrays from the completed run. Screenshot paths were made relative for this committed copy; test results were not changed.
- [Desktop homepage](screenshots/home-hero.png).
- [Full mobile homepage](screenshots/home-mobile.png).
- [Desktop lesson](screenshots/lesson-desktop.png).
- [Browser test](../tests/browser-smoke.mjs), [publishing audit](../scripts/audit-seo.mjs), and [content audit](../scripts/audit-content.mjs): executable definitions of the checks.

These checks address concrete implementation risks. They do not establish complete WCAG conformance, screen-reader usability, PDF accessibility, performance on every device, live-provider compatibility, general model reliability, or usefulness to the intended community.

## Prompt evidence and remaining release gates

Five fresh workspace-agent batches produced **20 synthetic case responses**. A separate AI-assisted assessment accepted 19 and rejected one. The original failure remains in the archive; it caused the follow-up prompt to withhold reminders with unresolved event details. The current checked workflow versions each met their four-case set. The plain-language results cover **English simplification only**; the separate translation prompt and bilingual fidelity remain untested. See [MODEL_CHECKS.md](MODEL_CHECKS.md) for raw prompts, outputs, hashes, acceptance decisions, revisions, and limits.

The [launch checklist](VALIDATION.md) still requires actual human editorial reviews, two local pilots, production hosting configuration, and deployed-host checks. All 21 substantive content entries remain `needs-human-review`. A passing technical check cannot fill any of those fields.
