# Bridge v0.1.1 portable-kit verification

**Recorded: 12 December 2026.** This update closes two implementation gaps: a community host can read the complete kit without a development environment or local server, and the separate Vietnamese translation prompt now has recorded synthetic executions. The workshop slides also match the facilitator kit's exercise and agenda. This is a pilot candidate, not a claim of completed human editorial review, community validation, or public deployment.

## Observed checks

| Check | Result |
| --- | --- |
| Astro and TypeScript | 47 files checked; zero errors, warnings, or hints. |
| Regression tests | 53 passed; zero failures. Includes 13 offline-export regressions and two archive checks. |
| Published build audit | 33 HTML pages and 32 sitemap URLs; metadata, links, assets, feeds, and provenance checks passed. |
| Hosting configurations | Domain root, nested community path, and GitHub Pages project path all produced audited websites and offline ZIPs. |
| Website without JavaScript | All 33 HTML pages checked at a 390-pixel viewport. |
| Automated accessibility | 13 representative pages; zero reported axe violations. |
| Responsive checks | 18 route/viewport combinations; no horizontal overflow. |
| Delivered offline archive | 76 files, including all 33 HTML pages, both licenses, handouts, and the complete 34-response model record. |
| Extracted ZIP in a browser | All 33 saved HTML pages opened through `file://` with JavaScript and networking disabled. |
| Offline navigation and assets | Homepage-to-curriculum-to-lesson navigation, prompt reading, local PDF bytes, and manifest integrity passed; no network requests or failed resources. |
| Packaging | Identical inputs produce identical ZIP bytes; file hashes, archive checksum, path safety, and recursive-archive exclusion checked. |
| Workshop alignment | Ten slides follow the kit's repair-notice example, six protected facts, 90-minute agenda, five-minute break, and second practice exercise. |

The browser test downloads and extracts the **actual generated ZIP**. It does not substitute the intermediate export folder. The saved-copy audit checks HTML, CSS, SVG, and Markdown targets, fragments, automatic resources, executable content, and file integrity. The ZIP contains no executable JavaScript and no recursive copy of itself. Original canonical URLs remain source metadata; saved pages use `noindex` and explicitly identify themselves as offline copies.

Local execution used Node **24.24.0**, npm **11.21.3**, Playwright **1.66.0**, and Chromium **158.0.8127.0**, using the browser fallback documented in the [initial verification](VERIFICATION.md). CI runs the committed checks independently on Node 22 with Playwright's browser. Remote run status is tracked by the pull request, not inferred from local success.

## Inspect or use the result

- [Versioned offline pilot ZIP](../releases/bridge-offline-kit-v0.1.1.zip) and [SHA-256 checksum](../releases/bridge-offline-kit-v0.1.1.zip.sha256).
- [Offline instructions](OFFLINE.md): extract the entire archive, then open `bridge-offline/index.html`.
- [Saved browser report](browser-report-0.1.1.json): counts and actual browser version; screenshot paths made relative for the committed copy.
- [Offline downloads page on mobile](screenshots/offline-kit-mobile.png).
- [Model checks](MODEL_CHECKS.md): exact inputs, outputs, assessments, failures, and limitations.

The versioned ZIP is a durable snapshot for inspection and pilot preparation. Normal builds regenerate the website's download; they do not overwrite historical snapshots. An internal SHA-256 manifest detects changed or missing files but does not authenticate a publisher. Some mobile file viewers restrict local HTML navigation; a desktop browser or the PDF/Markdown handouts remain alternatives. Automated scans do not establish complete accessibility conformance, PDF accessibility, or learner comprehension.

## Translation evidence

The first Vietnamese batch produced six responses. Five met the AI-assisted criteria; one copied a model-directed instruction into the announcement without isolating or flagging it. It retained the original registration caveat, so the evidence supports **output contamination**, not a claim that the model executed that instruction.

The revised prompt separates reader-facing translation from review notes, preserves real instructions for readers, and withholds a draft when required facts conflict or a deadline is ambiguous. A fresh runner repeated the six cases and added two cases covering legitimate reader directions and a copied translator note. All eight met the stated checks. The reviewer had seen the earlier failure and was not blinded to it. The ordinary fixture's item-ownership shorthand remains a documented criterion limitation.

Across the full project archive, **34 case responses** were assessed: **32 accepted and two rejected**. Both original failures remain visible. Four distinct workflows now point to unique run IDs and the hashes of the correct prompt blocks. The unchanged English simplification prompt retains its original tested revision; its results cannot be substituted for translation evidence.

These are small, selected development batches with shared context and an unexposed exact model ID/settings. They do not establish general reliability, adversarial robustness, fluent human approval, other-language quality, intended-provider compatibility, or measured community outcomes.

## Remaining mission requirements

All 21 substantive guides remain `needs-human-review`. The two local pilots, named local ownership, production hosting configuration, and deployed-host verification remain pending in [VALIDATION.md](VALIDATION.md). The repository now supplies a portable kit and a consistent session plan for that work. Only actual review and observed learner use can supply the remaining evidence.
