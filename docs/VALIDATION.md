# Bridge v0.1 validation and launch record

Bridge's implementation can be checked automatically. Its usefulness and safety in a local workshop need observation. A passing build does not establish learner outcomes, live-model reliability, human editorial approval, or a successful deployment.

## What the automated gates check

Run these commands from the repository root with the Node version in `.nvmrc`:

```sh
npm ci
npm run check
npm test
npm run build
```

`npm run build` first checks content completeness, unique lesson order, prerequisites and cycles, metadata, dates, and review provenance. It then produces static HTML and runs the publishing audit. The audit parses the rendered HTML rather than assuming a particular attribute order. It rejects missing or duplicate titles, descriptions, canonicals, headings, malformed or duplicate JSON-LD entities, broken internal links and anchors, missing assets, incorrect Open Graph dimensions, sitemap/feed drift, search crawler blocking, draft leakage, and missing Markdown companions. It requires both PDF downloads and checks linked PDFs for a PDF header and end marker; those checks do not replace a visual or accessibility review. It makes no request to third-party websites.

The regression suite deliberately damages generated-site fixtures to prove these checks fail when they should. It tests root, repository, and nested deployment paths. The CI workflow builds all three URL configurations. Generated artifacts are available for review; a CI run does not publish them.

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

## Editorial review: not yet completed

The first content set is AI-assisted and explicitly marked `needs-human-review`. A `lastVerified` date records the editorial check described on the page; it is not evidence of a live-model test or a human review. The content audit warns (without failing the build) when a published page's `lastVerified` date is more than 90 days old, so stale pages surface in build logs for a human re-check.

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

## Two local pilots: not yet completed

Use the [pilot guide](../src/content/playbook/run-a-pilot.md) to run two sessions. Obtain voluntary consent, offer paper participation, and collect the minimum observations needed. Do not put learner names, private prompts, or identifying case details in public issues.

Record aggregate evidence separately for each pilot:

| Pilot | Date and setting | Number opting in | Useful output within 10 minutes | Number able to identify an unsupported claim | Main friction points | Follow-up change |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Pending | Pending | Pending | Pending | Pending | Pending |
| 2 | Pending | Pending | Pending | Pending | Pending | Pending |

Distinguish completion among attendees from completion among people who started, and disclose missing follow-up. Small pilots are usability evidence, not a population estimate. The six-month targets in the project brief remain targets until observed.

## Publication checklist

- [ ] Human reviews are recorded for the substantive pages.
- [ ] Two local pilots are recorded, with the most consequential friction points fixed or explicitly accepted.
- [ ] The blueprints show their actual model-test status; untested workflows are not described as validated.
- [ ] Final checks run against the exact revision to publish.
- [ ] The production `SITE_URL` matches the host and base path.
- [ ] GitHub Pages is enabled with **GitHub Actions** as its source, or an equivalent static host is configured.
- [ ] A named maintainer accepts correction reports through the repository issue tracker.

The `Publish Bridge to GitHub Pages` workflow is manual. Run it from `main` after completing this checklist and select the review confirmation. It builds the current revision, reruns checks, and uploads only `dist/`. Configure an optional repository variable `SITE_URL` if using a custom domain; otherwise it uses the address returned by GitHub Pages.

## Verify the deployed host

These checks require an actual deployment and cannot be established by inspecting `dist/` alone:

- [ ] The home page and one deep lesson URL load over HTTPS.
- [ ] An unknown URL returns HTTP 404 rather than a successful response with an error message.
- [ ] CSS, image, Markdown, PDF, RSS, sitemap, and robots URLs work at the production base path.
- [ ] The host serves the intended `robots.txt`. On a GitHub Pages project subpath, crawlers read robots rules at the origin root; a file under `/Bridge/robots.txt` cannot set policy for `streamentry.github.io`. Arrange origin-level rules separately if that policy matters, or use a dedicated domain.
- [ ] The host's access logging and retention behavior agree with the privacy notice. Bridge itself has no analytics, but the host can process request data.
- [ ] JSON-LD is tested with an external validator; valid structured data does not promise a rich result or an AI citation.

Submit a sitemap or announce the project only after the deployed URLs have been verified. Do not claim search visibility, community adoption, or user outcomes from source code or a green CI result.

## Sources for the implementation workflow

- [GitHub: configuring a Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [GitHub: custom Pages workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
- [GitHub's setup-node action](https://github.com/actions/setup-node)
- [Astro: deploying to GitHub Pages](https://docs.astro.build/en/guides/deploy/github/)

Action commit pins were resolved from their official repositories when this implementation was prepared. Review their release notes when updating them.
