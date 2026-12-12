# Bridge v0.1.2 interface verification

**Recorded: 12 December 2026.** This update makes the interface easier to scan: recognizable icons, short visible labels, fewer repeated descriptions, and native expandable guidance. It changes presentation and navigation. It does not claim observed improvements in learner completion or replace the pending editorial review and two community pilots.

## What changed

- The header, footer, and main destination cards now use consistent **Learn / Tools / Groups** labels and icons. Icons are decorative; visible text provides each action’s meaning.
- Home and hub pages use direct headings, short descriptions, and task-specific cards. Full objectives remain available inside lessons.
- The first exercise uses four numbered actions: **Choose / Write / Check / Save**. Its prompt is unchanged, the fact checklist remains visible, and the illustrative answer opens on request.
- Downloads use **Download / Extract / Open**, six compact resource cards, and optional help disclosures. Phone limitations and pending validation remain visible.
- Articles provide a native **Sections** menu on phones, plus compact **Review details**, learning objectives, and related-page menus. Human-review status, author, and check date remain visible.
- Optional content is exposed by print styles without JavaScript. Essential lesson instructions, prompts, fictional labels, review requirements, and recorded model evidence were preserved.

## Observed checks

| Check | Result |
| --- | --- |
| Astro and TypeScript | 47 files checked; zero errors, warnings, or hints. |
| Existing regression suite | 53 tests passed; zero failures. |
| Static publishing audit | 33 HTML pages and 32 sitemap URLs; links, metadata, assets, feeds, and provenance passed. |
| Website without JavaScript | All 33 HTML pages loaded at a 390-pixel viewport without horizontal overflow. |
| Automated accessibility | 14 representative pages; zero reported axe violations after labelling the two exercise notice panels distinctly. |
| Responsive layouts | 27 route/viewport combinations at 360, 768, and 1440 pixels; no horizontal overflow. |
| Keyboard section navigation | Open, close, reopen, and follow an article-section link without JavaScript; passed on the website and extracted kit. |
| Review visibility | Human-review-pending status remained visible with Review details closed in both contexts. |
| Closed-disclosure printing | The illustrative answer became visible under print media without changing the native open state or enabling JavaScript; returning to screen media restored the closed presentation. Passed in both contexts. |
| Extracted offline ZIP | All 33 saved HTML pages opened through file URLs with JavaScript and networking disabled; zero network requests and zero failed resources. |
| Data and assets | Clipboard copy, no application cookies or local/session storage, PDF bytes, Markdown downloads, saved links, and integrity manifest passed. |
| Source preservation | No changes to the 21 source content entries or recorded model executions. The first exercise prompt remained byte-for-byte identical. |

The browser checks download and extract the generated archive. They use the delivered files, not only an intermediate export directory. The saved [browser report](browser-report-0.1.2.json) records the executed interactions and actual browser version. Local execution used Node **24.24.0**, npm **11.21.3**, Playwright **1.66.0**, and Chromium **158.0.8127.0**. GitHub CI independently runs the committed verification on Node 22 at three hosting paths and with Playwright’s Chromium; remote results belong to the linked pull request/run, not to an inference from local checks.

## Visual inspection

Desktop and mobile captures were inspected for clipping, scan order, labels, and the visibility of next actions. The automated browser report also lists the full capture set.

- [Homepage](screenshots/v0.1.2/home-hero.png)
- [Mobile homepage](screenshots/v0.1.2/home-mobile.png)
- [Tool choices](screenshots/v0.1.2/tools-desktop.png)
- [Mobile first exercise](screenshots/v0.1.2/start-here-mobile.png)
- [Mobile article sections](screenshots/v0.1.2/lesson-sections-mobile.png)
- [Offline downloads on mobile](screenshots/v0.1.2/offline-kit-mobile.png)

## Delivered snapshot

- [Offline kit v0.1.2](../releases/bridge-offline-kit-v0.1.2.zip)
- [Archive checksum](../releases/bridge-offline-kit-v0.1.2.zip.sha256)
- **513,061 bytes**, 76 files, including 33 HTML pages.
- SHA-256: `c827ce1c2f36268e7b6aa6945c4c40c6fafb0d560dc961fc15171cca2df6640b`

Extract every file and open **bridge-offline/index.html**. No local server, model account, or internet connection is needed to read the saved material. External references still need internet. The previous v0.1.1 snapshot and its evidence remain unchanged.

## Limits

These checks establish the observed rendering and navigation behavior in the tested Chromium versions. They do not establish full accessibility conformance, identical behavior in every browser or phone file manager, fluent human approval, or usability with community learners. Printing closed native disclosures relies on browser support for the print rules; if an older browser omits optional material, open the disclosures before printing. PDF/Markdown handouts remain available.

All 21 substantive entries still require human review. The two real pilots, local ownership, public hosting, and deployed-host checks remain pending in [VALIDATION.md](VALIDATION.md). This interface update supplies a more concise candidate for those trials; no pilot outcome has been invented.
