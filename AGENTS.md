# Bridge Agent Guide (`AGENTS.md`)

Read `README.md`, `PROJECT_BRIEF.md`, and `DESIGN.md` before changing content or code.

## Mission
Make practical AI capability portable for communities (organizers, teachers, librarians, clinic/legal-aid volunteers, small businesses) via a zero-login, zero-tracking, phone-friendly, offline-printable static Astro site (`LEARN`, `BUILD`, `CONNECT`).

## Non-Negotiable Standards
1. **Zero-JS to read:** Every lesson, tool blueprint, and playbook page must be completely readable with JavaScript disabled, on a low-end phone, and in print / offline ZIP exports.
2. **Zero budget & no lock-in:** Every exercise must include a free-tier or no-API/paper alternative. Name exact models tested and record `lastVerified` dates.
3. **Privacy by default:** Every tool blueprint must prominently include a **privacy risk level + redaction checklist**. Never add user accounts, analytics/tracking, cookies, hosted user data, or custom LLM backends.
4. **Answer-first GEO/SEO:** First 40–60 words directly answer the core question; use question-shaped headings where helpful, visible Q&A blocks, human bylines, and zero AI-hype or news churn. Follow [`docs/SEO-GEO.md`](docs/SEO-GEO.md).
5. **Draft vs. published boundary:** New unreviewed lessons/blueprints default to `draft: true`. Removal requires recorded human review, or recorded AI-assisted editorial review and deliberate maintainer inclusion in an authorized AI-reviewed pilot. Keep `reviewStatus: needs-human-review` until actual human-review evidence exists. Never invent facilitator testimonials, workshop counts, or model verification checks.
6. **Visual-first low-text chrome:** Follow `DESIGN.md` and reuse `src/components/Icon.astro` rather than adding paragraphs to navigation or cards.

## Current Publication Policy
The 13 December 2026 release decision authorizes **v0.1.3 as an AI-reviewed pilot** after automated checks and recorded AI-assisted review, with **human review and community validation visibly pending** on the site and in offline exports. This supersedes the original brief's human-before-publication requirement for this pilot only. Human reviews and two recorded local pilots remain requirements for a human-reviewed, field-validated launch. Follow [docs/VALIDATION.md](docs/VALIDATION.md); preserve the original brief and historical evidence.

## Verification
Before merging any change:
- `npm run verify` (`npm run check && npm test && npm run build`, which runs `audit-content.mjs`, `astro build`, offline packaging, and build-failing `audit-seo.mjs`).
- `npm run test:browser` (Playwright/Axe browser verification in CI).
- `npm run audit:deps` (`npm audit --omit=dev --audit-level=moderate`). CI runs this as its own job. Never raise the level or add exceptions to make it pass: pin the fixed version in `overrides` and record the assessment in [docs/TOOLCHAIN.md](docs/TOOLCHAIN.md). Development-only advisories are reported but not gated, because no shipped file depends on them.
- Never weaken `scripts/audit-seo.mjs`, `scripts/audit-content.mjs`, or Zod content schemas to make a failing check pass.
