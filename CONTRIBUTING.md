# Contributing to Bridge

Thank you for helping make practical AI skills accessible, private, and offline-ready for communities.

## Ways to Contribute
- **Report a correction or outdated model behavior:** Use the [Correction issue form](.github/ISSUE_TEMPLATE/correction.yml).
- **Share a real-world workshop report (no attendee PII):** Use the [Workshop Report form](.github/ISSUE_TEMPLATE/workshop-report.yml).
- **Improve lessons, translations, or offline kits:** Open a focused PR with a clear scope.

## Editorial & Technical Rules
- Keep every page readable with **zero JavaScript** and printable on paper.
- Include a **free-tier or paper alternative** for every exercise.
- Include a **privacy risk level and redaction checklist** on every tool blueprint.
- Keep new unreviewed content marked `draft: true`. A maintainer may include it in an authorized pilot after recorded AI-assisted editorial review, or publish it after recorded human review. AI review never changes `reviewStatus` to `human-reviewed`.
- Do not add user accounts, analytics, tracking scripts, or third-party fonts/CDNs.

## Pilot Release Status
The current release is an **AI-reviewed pilot**. Human review and community validation remain pending, including in offline copies. The [publication policy](docs/VALIDATION.md#authorized-ai-reviewed-pilot-publication) permits this pilot after technical checks and AI-assisted review; a human-reviewed, field-validated launch still requires actual human reviews and two documented local pilots. Preserve these distinctions in content and release notes.

## Verification
Run locally (Node `^22.23.4 || >=24.0.0`):
```sh
npm ci
npm run verify
npm run audit:deps
```
All pull requests must pass `Verify Bridge` CI checks (content audit, Astro build, offline ZIP kit, SEO audit, shipped dependency advisories, and browser accessibility smoke checks).
