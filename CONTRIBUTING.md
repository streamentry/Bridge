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
- Keep new unreviewed content marked `draft: true` until maintainer editorial review.
- Do not add user accounts, analytics, tracking scripts, or third-party fonts/CDNs.

## Verification
Run locally (Node `^22.13.0 || >=24.0.0`):
```sh
npm ci
npm run verify
```
All pull requests must pass `Verify Bridge` CI checks (content audit, Astro build, offline ZIP kit, SEO audit, and browser accessibility smoke checks).
