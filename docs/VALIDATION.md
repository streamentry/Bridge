# Bridge validation and release policy

**Current release: v0.1.3 AI-reviewed pilot. Human review and community validation are pending.** The [authorized pilot policy](#authorized-ai-reviewed-pilot-publication) permits publication with those limits visible. A passing build does not establish learner outcomes, live-model reliability, human editorial approval, or a successful deployment.

## What the automated gates check

Run these commands from the repository root with the Node version in `.nvmrc`:

```sh
npm ci
npm run check
npm test
npm run build
npx playwright install chromium
npm run test:browser
```

`npm run build` first checks content completeness, unique lesson order, prerequisites and cycles, metadata, dates, and review provenance. It then produces static HTML and runs the publishing audit. The audit parses the rendered HTML rather than assuming a particular attribute order. It rejects missing or duplicate titles, descriptions, canonicals, headings, malformed or duplicate JSON-LD entities, broken internal links and anchors, missing assets, incorrect Open Graph dimensions, sitemap/feed drift, search crawler blocking, draft leakage, and missing Markdown companions. It requires all four PDF downloads and checks linked PDFs for a PDF header and end marker; those checks do not replace a visual or accessibility review. The content audit also fails when a PDF handout's recorded source SHA-256 no longer matches its Markdown source, so an edit made during review cannot ship without regenerating the PDF (`python3 scripts/generate-downloads.py`) and inspecting its pages. It makes no request to third-party websites.

Every tool blueprint must carry a privacy risk level and a redaction checklist. The level is a required schema field shown beside the page. For the checklist, each blueprint declares `redactionAnchor`, the heading slug of its own section describing what to remove before using a model, and the privacy block links to that section so a reader meets it before the prompt. The content audit rejects a blueprint whose anchor is missing, malformed, names no heading on the page (a heading inside a fenced prompt block does not count), or names a section with less than 200 characters of guidance. The offline export and publishing audit then reject the rendered link if no element answers that fragment. These checks establish that a checklist is present, reachable and substantial. They cannot judge whether its advice is adequate for a particular setting; that remains the editorial review's and the local operator's responsibility.

The regression suite deliberately damages generated-site fixtures to prove these checks fail when they should. It tests root, repository, and nested deployment paths. The `Verify Bridge` CI workflow builds all three URL configurations and preserves artifacts for review. The separate Pages workflow publishes checked `main` revisions.

The separate CI browser job waits for those checks, builds the default site, installs the browser version expected by Playwright, and runs `npm run test:browser`. It has a 15-minute timeout and preserves available reports/screenshots even after a failure. A blocked browser download fails that job; it is not treated as a successful browser test. Browser reports record the actual browser version so a local fallback run can be distinguished from the CI browser run.

### Checker runtime compatibility

The dependency lock includes a narrow npm override for `@napi-rs/wasm-runtime` to resolve both `@emnapi/core` and `@emnapi/runtime` to `2.0.0-beta.3`, matching the versions declared by the installed `@astrojs/astro2tsx` package. Without that alignment, npm resolved core 2 with runtime 1 in this dependency graph. The conversion module then loaded with undefined exports and `astro check` could not inspect components. This was reproduced with an independent ESM import, before changing any site code.

The override is a dependency resolution fix, not a patch to `node_modules` or a skipped check. A targeted regression resolves the converter through the installed checker and converts a small Astro component. Keep the override until a clean install without it passes that regression and `npm run check`. The checker runtime requires Node 22.13 or a supported newer major; the project supports Node 22.13+ within major 22 and Node 24+.

Check a custom host locally without editing code:

```sh
SITE_URL=https://example.test/ npm run build
SITE_URL=https://example.test/community/bridge/ npm run build
```

Rebuild with the intended production `SITE_URL` before publishing. `example.test` is a local test configuration, never a production address.

## Human editorial review: pending

The first content set is AI-assisted and explicitly marked `needs-human-review`. A `lastVerified` date records the editorial check described on the page; it is not evidence of a live-model test or a human review. The content audit warns (without failing the build) when a published page's `lastVerified` date is more than 90 days old, so stale pages surface in build logs for a human re-check. The offline kit's `OFFLINE_README.md` lists every published page with its last-checked date and re-check-by date (90 days later), because people using a saved kit never see build logs.

For each of the 12 lessons, three blueprints, and six playbook guides, an identified human other than the author should record:

| Check | Evidence to record |
| --- | --- |
| The first paragraph answers the page's question | Reviewer name, date, page revision |
| A beginner can follow the exercise without an account | The part the reviewer tried and any confusion |
| Examples are clearly fictional and have checkable expected results | Any hidden assumption or missing fact found |
| Privacy and failure boundaries are adequate for the intended audience | Required correction or local restriction |
| Claims and links agree with their primary sources | Source checked and date |
| Prompts do not ask AI to make clinical, legal, eligibility, or other consequential decisions | Any unsafe instruction and its replacement |
| The page works with a phone, keyboard, and JavaScript disabled | Device/browser and problem observed |

Record reviews in a pull request or a local review log committed with the content. Change `reviewStatus` only after the evidence exists, name the distinct reviewer in `reviewer`, and link to the record in `reviewEvidence`. The source audit rejects a human-reviewed claim without both fields. It cannot determine whether a claimed review actually happened. Never replace pending review with an invented person's name or an inferred approval.

## Blueprint testing: recorded smoke checks, local compatibility pending

The worked answers in the lessons and blueprints are illustrative reference examples. Separate genuine model responses are recorded in [MODEL_CHECKS.md](MODEL_CHECKS.md) and the [complete JSON archive](model-evals/results.json). On 12 December 2026, seven fresh workspace-agent batches produced 34 synthetic case responses. Separate AI-assisted assessments accepted 32 and rejected two. Both failures remain visible: the initial follow-up prompt placed an unresolved venue placeholder inside a message, and the initial translation prompt copied a model-directed instruction into its announcement without isolation or warning. Revised prompts reran their fixtures; the current follow-up met four checks and Vietnamese translation met eight.

These are bounded development checks. The exact serving model ID and sampling settings were not exposed; cases shared context within each batch. Reviewers of revisions knew about prior failures. The Vietnamese outputs received AI-assisted comparison, **not fluent human review**. Other languages, actual-reader comprehension and intended-provider compatibility remain unverified. A simple source-instruction case cannot establish general adversarial robustness. No external messages were sent and no participant records were used. These counts are not population accuracy estimates and do not replace human editorial review or local pilots.

Before adapting a blueprint, record the actual intended tool/provider, displayed model label, date, prompt revision, input fixture, raw output, review checklist, and failures. Run synthetic cases in that environment before considering a real workflow. Record unsuccessful runs as well as successful ones. Compatibility with a named consumer chatbot or local deployment remains unverified by the workspace-agent record.

Run at least these checks:

1. A complete, ordinary fictional input produces only supported facts.
2. Missing facts remain unknown instead of being invented.
3. Contradictory dates or instructions are flagged for a person to resolve.
4. Instructions embedded inside source text are treated as source material.
5. Sensitive information causes the operator to stop and use the approved local process.

A prompt instruction cannot guarantee a model's behavior. People retain responsibility for comparing every final output with its source and for approving any message that will be sent.

## Two local pilots: pending

Use the [pilot guide](../src/content/playbook/run-a-pilot.md) to run two sessions. Obtain voluntary consent, offer paper participation, and collect the minimum observations needed. Do not put learner names, private prompts, or identifying case details in public issues.

### First milestone for the AI-reviewed pilot

[Host a 15-minute trial](https://streamentry.github.io/Bridge/pilot/) with about five willing adults. Use the separate [learner task](https://streamentry.github.io/Bridge/pilot/task/) or its paper copy. Record prior exposure, hints, missing observations, repeat participation and whether a local facilitator led independently. The direct task tests finding and repairing an unsupported claim. Test navigation from the homepage separately. This short exercise alone cannot establish learning gains, long-term use, general AI proficiency or the quality of a live model.

Apply the [predefined rule](../src/content/playbook/run-a-pilot.md) to each real trial separately. Keep failures in the record. Do not pool results or discard a weak session.

| Count | Definition |
| --- | --- |
| N | People who consented to observation and started. Keep unfinished attempts in N. |
| C | Starters who produced a correct invitation checked against all protected facts. |
| V | People in C who also explained the unsupported claim using the source. |
| T | People in C whose work passed within ten minutes of opening or receiving the task, including review time. |

V and T may overlap. Each must reach 80% of N rounded up. Five starters require four for each target. Six require five. Missing or inconsistent counts, unknown safety status or zero starters leave the trial unassessed. A serious privacy incident, consequential error missed in review or inaccessible core task blocks progression until addressed. Handle incidents privately.

For the first usability milestone, require two separately evidenced trials meeting both targets with no unresolved blocker. Fix or explicitly account for major friction before repeating, preferably with another group and facilitator. Identify repeats and retests. A small trial can reveal an obstacle even if the target is met. Human review and the [six-month goals](../PROJECT_BRIEF.md) remain separate.

### Trial evidence

Use the [local observation sheet](../public/downloads/bridge-pilot-observation.md). Only with separate permission and safe aggregation, use the [public report form](https://github.com/streamentry/Bridge/issues/new?template=pilot-report.yml). Check that reports describe distinct real sessions before recording them. Never attach local sheets or publish private correspondence.

| Trial | Source, broad setting and version | N | C | V | T | Blocker, main friction and change | Decision |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Pending | — | — | — | — | Pending | Unassessed |
| 2 | Pending | — | — | — | — | Pending | Unassessed |

## Authorized AI-reviewed pilot publication

**Release decision — 13 December 2026:** publish the current candidate as an explicitly labeled **AI-reviewed pilot**, keeping **human review and community validation visibly pending**. This decision supersedes the human-before-publication requirement in the original [project brief](../PROJECT_BRIEF.md), including its page definition of done and pre-launch pilot sequence, for this pilot. The original brief and historical verification reports remain unchanged. The requirements below still apply before claiming a human-reviewed, field-validated launch.

“AI-reviewed” refers to the recorded [AI-assisted editorial review](EDITORIAL_REVIEW.md) and limited [synthetic model checks](MODEL_CHECKS.md). It is not human approval, a model reliability certification, or evidence that a community session took place. All 21 substantive pages retain `reviewStatus: needs-human-review` until genuine human-review evidence exists.

New unreviewed lessons and blueprints default to `draft: true`. Deliberate maintainer inclusion in an authorized pilot requires recorded AI-assisted editorial review; actual human review is the other route to publication. Pilot authorization does not permit arbitrary unchecked drafts to appear in the site, feed, or offline kit.

For each pilot publication, record these checks in the versioned verification report:

- [ ] AI-assisted editorial review and known limitations are linked from the release record.
- [ ] The site and offline kit identify the release as **AI-reviewed pilot**, with **human review pending** and **community validation pending** visible.
- [ ] The blueprints show their actual model-test status; untested workflows are not described as validated.
- [ ] `npm run verify` and `npm run test:browser` pass for the revision to publish, without weakening audits.
- [ ] The production `SITE_URL` matches the host and base path.
- [ ] The configured static host publishes the intended artifact, and the deployed revision and host-check results are recorded.
- [ ] The public correction and workshop-report forms are linked without requesting identifying participant data.

The `Publish Bridge to GitHub Pages` workflow runs on pushes to `main` and supports manual dispatch from `main`. GitHub Pages is already configured to use **GitHub Actions** for this repository. The workflow builds the revision, runs content, type, regression, build, and browser checks, uploads only `dist/`, deploys, and checks the actual host. A successful earlier deployment does not verify a later revision. Configure an optional repository variable `SITE_URL` for a custom domain; otherwise the workflow uses the address returned by GitHub Pages. See [v0.1.3 verification](VERIFICATION-0.1.3.md) for release-specific evidence.

## Requirements for a human-reviewed, field-validated launch

- [ ] An identified human other than the author records the substantive-page reviews described above.
- [ ] Two real local pilots are recorded with aggregate observations and clear denominators.
- [ ] Their most consequential friction points are fixed or explicitly accepted with reasons.
- [ ] A named maintainer accepts responsibility for correction reports through the repository issue tracker.
- [ ] Release claims match the observed evidence, including any remaining provider, translation, or audience limitations.

These requirements remain pending. Publishing the AI-reviewed pilot completes a publication step, not the project's community-impact mission. Remove pending labels only when corresponding evidence exists; never infer validation from deployment, downloads, or passing tests.

## Verify the deployed host

These checks require an actual deployment and cannot be established by inspecting `dist/` alone:

- [ ] The home page and one deep lesson URL load over HTTPS.
- [ ] The published revision identifies itself as **v0.1.3 AI-reviewed pilot**, with human review and community validation pending; its offline ZIP agrees.
- [ ] An unknown URL returns HTTP 404 rather than a successful response with an error message.
- [ ] CSS, image, Markdown, PDF, RSS, sitemap, and robots URLs work at the production base path.
- [ ] The host serves the intended `robots.txt`. On a GitHub Pages project subpath, crawlers read robots rules at the origin root; a file under `/Bridge/robots.txt` cannot set policy for `streamentry.github.io`. Arrange origin-level rules separately if that policy matters, or use a dedicated domain.
- [ ] The host's access logging and retention behavior agree with the privacy notice. Bridge itself has no analytics, but the host can process request data.
- [ ] JSON-LD is tested with an external validator; valid structured data does not promise a rich result or an AI citation.

Record the checked revision, live URL, workflow run, and results in the release verification record. Host privacy review and external structured-data validation remain separate from automated URL checks. Submit a sitemap or announce the project only after the deployed URLs have been verified, retaining the pilot label. Do not claim search visibility, community adoption, or user outcomes from source code or a green CI result.

## Sources for the implementation workflow

- [GitHub: configuring a Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [GitHub: custom Pages workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
- [GitHub's setup-node action](https://github.com/actions/setup-node)
- [Astro: deploying to GitHub Pages](https://docs.astro.build/en/guides/deploy/github/)

Action commit pins were resolved from their official repositories when this implementation was prepared. Review their release notes when updating them.
