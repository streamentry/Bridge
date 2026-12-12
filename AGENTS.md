# Bridge Agent Guide (`AGENTS.md`)

Read `README.md`, `PROJECT_BRIEF.md`, and `DESIGN.md` before changing content or code.

## Mission
Make practical AI capability portable for communities (organizers, teachers, librarians, clinic/legal-aid volunteers, small businesses) via a zero-login, zero-tracking, phone-friendly, offline-printable static Astro site (`LEARN`, `BUILD`, `CONNECT`).

## Non-Negotiable Standards
1. **Zero-JS to read:** Every lesson, tool blueprint, and playbook page must be completely readable with JavaScript disabled, on a low-end phone, and in print / offline ZIP exports.
2. **Zero budget & no lock-in:** Every exercise must include a free-tier or no-API/paper alternative. Name exact models tested and record `lastVerified` dates.
3. **Privacy by default:** Every tool blueprint must prominently include a **privacy risk level + redaction checklist**. Never add user accounts, analytics/tracking, cookies, hosted user data, or custom LLM backends.
4. **Answer-first GEO/SEO:** First 40–60 words directly answer the core question; use question-shaped headings where helpful, visible Q&A blocks, human bylines, and zero AI-hype or news churn.
5. **Draft vs. published boundary:** Keep unreviewed new lessons/blueprints marked `draft: true` until human editorial review approves removal. Never invent facilitator testimonials, workshop counts, or model verification checks.
6. **Visual-first low-text chrome:** Follow `DESIGN.md` and reuse `src/components/Icon.astro` rather than adding paragraphs to navigation or cards.

## Verification
Before merging any change:
- `npm run verify` (`npm run check && npm test && npm run build`, which runs `audit-content.mjs`, `astro build`, offline packaging, and build-failing `audit-seo.mjs`).
- `npm run test:browser` (Playwright/Axe browser verification in CI).
- Never weaken `scripts/audit-seo.mjs`, `scripts/audit-content.mjs`, or Zod content schemas to make a failing check pass.
